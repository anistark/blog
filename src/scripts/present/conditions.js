// Where the reader is and what the weather is doing there, for the Present
// theme. Location comes from the browser (with permission) and is rounded to
// about a kilometre before it leaves the page; weather comes from Open-Meteo,
// which needs no key. Both are cached in localStorage so that moving from page
// to page costs nothing.

const STORE = 'present:conditions';
const WEATHER_TTL = 15 * 60 * 1000;      // refetch after this
const WEATHER_STALE = 3 * 60 * 60 * 1000; // drop a failed-to-refresh reading after this
const RETRY = 2 * 60 * 1000;             // leave this long between attempts that came to nothing
const API = 'https://api.open-meteo.com/v1/forecast';
const CURRENT_FIELDS = [
  'temperature_2m', 'apparent_temperature', 'relative_humidity_2m', 'weather_code',
  'cloud_cover', 'wind_speed_10m', 'wind_gusts_10m', 'wind_direction_10m', 'visibility',
].join(',');

/**
 * location: 'unknown' (never asked) | 'granted' | 'denied' | 'paused' (the
 * reader turned it off here) | 'unsupported' | 'error'
 */
const EMPTY = { location: 'unknown', coords: null, weather: null, fetchedAt: 0 };

let state = load();
let pending = null;
let lastAttempt = 0;
const listeners = new Set();

function load() {
  try {
    return { ...EMPTY, ...JSON.parse(localStorage.getItem(STORE)) };
  } catch {
    return { ...EMPTY };
  }
}

function commit(next) {
  state = { ...state, ...next };
  try {
    localStorage.setItem(STORE, JSON.stringify(state));
  } catch {
    // Private mode or a full quota: carry on with the in-memory copy.
  }
  listeners.forEach((fn) => fn(state));
}

export function getConditions() {
  return state;
}

export function onConditions(fn) {
  listeners.add(fn);
  return () => listeners.delete(fn);
}

async function permissionState() {
  try {
    return (await navigator.permissions.query({ name: 'geolocation' })).state;
  } catch {
    return 'unknown';
  }
}

const round = (n) => Math.round(n * 100) / 100;

function locate() {
  return new Promise((resolve, reject) => {
    navigator.geolocation.getCurrentPosition(
      (pos) => resolve({ lat: round(pos.coords.latitude), lon: round(pos.coords.longitude) }),
      reject,
      { enableHighAccuracy: false, maximumAge: 30 * 60 * 1000, timeout: 15000 }
    );
  });
}

async function fetchWeather({ lat, lon }) {
  const query = new URLSearchParams({
    latitude: lat,
    longitude: lon,
    current: CURRENT_FIELDS,
    daily: 'sunrise,sunset',
    timeformat: 'unixtime',
    forecast_days: 1,
  });
  const res = await fetch(`${API}?${query}`);
  if (!res.ok) throw new Error(`Open-Meteo answered ${res.status}`);
  const { current, daily } = await res.json();
  return {
    code: current.weather_code,
    temp: current.temperature_2m,
    feels: current.apparent_temperature,
    humidity: current.relative_humidity_2m,
    cloud: current.cloud_cover / 100,
    wind: current.wind_speed_10m,       // km/h
    gusts: current.wind_gusts_10m,      // km/h
    windDir: current.wind_direction_10m, // degrees it blows from
    visibility: current.visibility,     // metres
    sunrise: daily?.sunrise?.[0] * 1000 || null,
    sunset: daily?.sunset?.[0] * 1000 || null,
  };
}

/**
 * Brings location and weather up to date, if they are due: callers can ask as
 * often as they like, and nothing is read or fetched while the stored weather
 * is fresh. The browser's permission prompt is only ever raised when `ask` is
 * set, which callers do from a click; otherwise the location is read silently
 * if it was already granted, and left alone if not.
 */
export function refreshConditions({ ask = false, force = false } = {}) {
  if (pending) return pending;
  pending = update(ask, force).finally(() => { pending = null; });
  return pending;
}

async function update(ask, force) {
  let { location, coords, weather, fetchedAt } = state;
  const before = coords;
  const stale = Date.now() - fetchedAt > WEATHER_TTL;
  const due = ask || force || ((!coords || stale) && Date.now() - lastAttempt > RETRY);
  if (!due) return state;
  lastAttempt = Date.now();

  if (!('geolocation' in navigator)) {
    location = 'unsupported';
    coords = null;
  } else if (location !== 'paused' || ask) {
    const permission = await permissionState();
    if (permission === 'denied') {
      location = 'denied';
      coords = null;
    } else if (ask || permission === 'granted') {
      try {
        coords = await locate();
        location = 'granted';
      } catch (err) {
        if (err.code === 1) { // PERMISSION_DENIED
          location = 'denied';
          coords = null;
        } else if (!coords) {
          location = 'error';
        }
      }
    }
  }

  if (!coords) {
    weather = null;
    fetchedAt = 0;
  } else {
    const moved = !before || before.lat !== coords.lat || before.lon !== coords.lon;
    if (force || moved || stale) {
      try {
        weather = await fetchWeather(coords);
        fetchedAt = Date.now();
      } catch {
        if (moved || Date.now() - fetchedAt > WEATHER_STALE) weather = null;
      }
    }
  }

  commit({ location, coords, weather, fetchedAt });
  return state;
}

/** Forget the stored location and stop reading it until the reader opts back in. */
export function pauseLocation() {
  commit({ location: 'paused', coords: null, weather: null, fetchedAt: 0 });
}

// ------------------------------------------------------------------
// Preview: ?sky=storm,21:30 shows any weather at any hour, without touching
// the stored conditions. Handy for seeing states the real sky is not in.
// ------------------------------------------------------------------
const CALM = { code: 0, temp: 21, feels: 21, humidity: 50, cloud: 0.03, wind: 7, gusts: 12, windDir: 270, visibility: 24000 };
const PREVIEWS = {
  clear: {},
  sunny: {},
  pleasant: { code: 1, cloud: 0.18, temp: 23, feels: 23 },
  'partly-cloudy': { code: 2, cloud: 0.5 },
  cloudy: { code: 2, cloud: 0.65 },
  overcast: { code: 3, cloud: 1 },
  fog: { code: 45, cloud: 0.9, visibility: 250, humidity: 98, wind: 3 },
  drizzle: { code: 53, cloud: 0.95, humidity: 90 },
  rain: { code: 63, cloud: 1, wind: 16, gusts: 28, humidity: 92 },
  'heavy-rain': { code: 65, cloud: 1, wind: 24, gusts: 40, humidity: 95 },
  showers: { code: 81, cloud: 0.8, wind: 18, humidity: 85 },
  storm: { code: 95, cloud: 1, wind: 38, gusts: 62, humidity: 94 },
  hail: { code: 99, cloud: 1, wind: 42, gusts: 70, temp: 12, feels: 9 },
  sleet: { code: 67, cloud: 1, temp: 0.5, feels: -4, wind: 18 },
  snow: { code: 73, cloud: 1, temp: -2, feels: -6, wind: 9 },
  'heavy-snow': { code: 75, cloud: 1, temp: -6, feels: -13, wind: 22 },
  breezy: { code: 1, cloud: 0.25, wind: 24, gusts: 36 },
  windy: { code: 2, cloud: 0.5, wind: 46, gusts: 68 },
  cold: { temp: -4, feels: -9 },
  hot: { temp: 38, feels: 41, humidity: 30 },
};

let preview;

/** @returns {{ weather?: object, timeOffset?: number } | null} */
export function getPreview() {
  if (preview !== undefined) return preview;
  preview = null;
  const param = new URLSearchParams(window.location.search).get('sky');
  if (!param) return preview;

  const found = {};
  for (const token of param.toLowerCase().split(',')) {
    const clock = token.match(/^(\d{1,2}):(\d{2})$/);
    if (clock) {
      const target = new Date();
      target.setHours(+clock[1], +clock[2], 0, 0);
      found.timeOffset = target.getTime() - Date.now();
    } else if (PREVIEWS[token]) {
      found.weather = { ...CALM, ...PREVIEWS[token] };
    }
  }
  if (Object.keys(found).length) preview = found;
  return preview;
}
