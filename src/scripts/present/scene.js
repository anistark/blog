// Turns "where, when and what weather" into a description of the sky: where
// the sun and moon sit, what colour the air is, how much cloud, what is falling
// out of it. sky.js paints it and index.js reports it; neither works anything
// out for itself.

import { sunPosition, moonState } from './astro.js';

// ---------- colour helpers ----------
export const hex = (h) => [1, 3, 5].map((i) => parseInt(h.slice(i, i + 2), 16));
export const mix = (a, b, t) => a.map((v, i) => v + (b[i] - v) * t);
export const scale = (c, k) => c.map((v) => v * k);
export const rgb = (c) => `rgb(${c.map((v) => Math.round(Math.max(0, Math.min(255, v)))).join(',')})`;
export const rgba = (c, a) => `rgba(${c.map((v) => Math.round(Math.max(0, Math.min(255, v)))).join(',')},${Math.max(0, Math.min(1, a)).toFixed(3)})`;
export const clamp = (v, lo = 0, hi = 1) => Math.max(lo, Math.min(hi, v));
export const smooth = (lo, hi, v) => {
  const t = clamp((v - lo) / (hi - lo));
  return t * t * (3 - 2 * t);
};
const luminance = (c) => (0.2126 * c[0] + 0.7152 * c[1] + 0.0722 * c[2]) / 255;

// ---------- the sky by sun elevation: [degrees, zenith, mid-sky, horizon] ----------
const CLEAR_SKY = [
  [-18, '#02040b', '#050917', '#0a1022'],
  [-12, '#050a1c', '#0b1430', '#172244'],
  [-6, '#0d1a3e', '#22306a', '#57487a'],
  [-3, '#182c5c', '#44508e', '#c4705c'],
  [0, '#2a4884', '#7783b0', '#f2955a'],
  [3, '#3763a8', '#8aa5cd', '#f5bd7c'],
  [7, '#3a78cc', '#83b1e2', '#ecd6ac'],
  [14, '#3480d8', '#7ab6ec', '#cde2f2'],
  [30, '#2c78d6', '#6aaeee', '#badbf5'],
  [65, '#256bd0', '#5aa2ec', '#b0d4f5'],
].map(([e, ...c]) => [e, ...c.map(hex)]);

const OVERCAST_SKY = [
  [-18, '#06070b', '#0a0c12', '#11141b'],
  [-6, '#151922', '#1f232d', '#2b2e38'],
  [0, '#3c414c', '#555862', '#77707a'],
  [6, '#66717e', '#84909c', '#a4adb6'],
  [20, '#7a8693', '#98a3ae', '#b9c1c9'],
  [65, '#808c99', '#9eaab5', '#bfc7cf'],
].map(([e, ...c]) => [e, ...c.map(hex)]);

function ramp(table, elevation) {
  if (elevation <= table[0][0]) return table[0].slice(1);
  for (let i = 1; i < table.length; i++) {
    if (elevation <= table[i][0]) {
      const [e0, ...a] = table[i - 1];
      const [e1, ...b] = table[i];
      const t = (elevation - e0) / (e1 - e0);
      return a.map((c, k) => mix(c, b[k], t));
    }
  }
  return table[table.length - 1].slice(1);
}

// ---------- weather: WMO codes as Open-Meteo reports them ----------
// [label, kind, intensity 0..1]
const WMO = {
  0: ['Clear', 'clear', 0],
  1: ['Mostly clear', 'clear', 0],
  2: ['Partly cloudy', 'cloudy', 0],
  3: ['Overcast', 'cloudy', 0],
  45: ['Fog', 'fog', 0.85],
  48: ['Freezing fog', 'fog', 0.9],
  51: ['Light drizzle', 'drizzle', 0.3],
  53: ['Drizzle', 'drizzle', 0.55],
  55: ['Heavy drizzle', 'drizzle', 0.85],
  56: ['Freezing drizzle', 'drizzle', 0.4],
  57: ['Freezing drizzle', 'drizzle', 0.8],
  61: ['Light rain', 'rain', 0.3],
  63: ['Rain', 'rain', 0.6],
  65: ['Heavy rain', 'rain', 1],
  66: ['Freezing rain', 'sleet', 0.45],
  67: ['Freezing rain', 'sleet', 0.85],
  71: ['Light snow', 'snow', 0.3],
  73: ['Snow', 'snow', 0.6],
  75: ['Heavy snow', 'snow', 1],
  77: ['Snow grains', 'snow', 0.25],
  80: ['Light showers', 'rain', 0.4],
  81: ['Showers', 'rain', 0.7],
  82: ['Heavy showers', 'rain', 1],
  85: ['Snow showers', 'snow', 0.5],
  86: ['Heavy snow showers', 'snow', 1],
  95: ['Thunderstorm', 'storm', 0.85],
  96: ['Thunderstorm, hail', 'storm', 0.85],
  99: ['Thunderstorm, heavy hail', 'storm', 1],
};
const DEFAULT_CLOUD = { 0: 0.03, 1: 0.2, 2: 0.5, 3: 0.97 };

// How the air feels, said only when the sky itself is quiet.
function feelOf(w, kind, daylight) {
  if (kind !== 'clear' && kind !== 'cloudy') return null;
  if (w.wind >= 50) return 'very windy';
  if (w.wind >= 30) return 'windy';
  if (w.feels <= -5) return 'freezing';
  if (w.feels <= 5) return 'cold';
  if (w.feels >= 38) return 'scorching';
  if (w.feels >= 32) return 'hot';
  if (w.wind >= 18) return 'breezy';
  if (w.feels <= 12) return 'chilly';
  if (w.feels >= 17 && w.feels <= 27 && w.humidity < 78 && kind === 'clear' && daylight) return 'pleasant';
  if (w.feels >= 27) return 'warm';
  return null;
}

function phaseOf(elevation, hourAngle) {
  const rising = hourAngle < 0;
  const fromNoon = Math.abs(hourAngle);
  if (elevation <= -12) {
    if (fromNoon > Math.PI - 0.22) return 'Midnight';
    if (elevation > -18) return rising ? 'Before dawn' : 'Nightfall';
    return 'Night';
  }
  if (elevation <= -0.83) return rising ? 'Dawn' : 'Dusk';
  if (elevation <= 6) return rising ? 'Sunrise' : 'Sunset';
  if (fromNoon < 0.26) return 'Midday';
  if (elevation < 15) return rising ? 'Early morning' : 'Late afternoon';
  return rising ? 'Morning' : 'Afternoon';
}

function iconOf(kind, cloud, wind, elevation, hourAngle) {
  if (kind === 'storm') return 'storm';
  if (kind === 'snow') return 'snow';
  if (kind === 'rain' || kind === 'sleet') return 'rain';
  if (kind === 'drizzle') return 'drizzle';
  if (kind === 'fog') return 'fog';
  if (cloud > 0.8) return 'cloud';
  if (wind >= 30) return 'wind';
  const night = elevation < -4;
  if (cloud > 0.3) return night ? 'cloudMoon' : 'cloudSun';
  if (night) return 'moon';
  if (elevation < 5) return hourAngle < 0 ? 'sunrise' : 'sunset';
  return 'sun';
}

/**
 * @param conditions from conditions.js (location and stored weather)
 * @param now the moment to draw
 * @param weatherOverride a weather reading to draw instead of the stored one
 */
export function buildScene(conditions, now = new Date(), weatherOverride = null) {
  const located = !!conditions.coords;
  // Without a location the clock still says roughly where the sun is: the
  // timezone gives a longitude, and a mid latitude stands in for the rest.
  const lat = located ? conditions.coords.lat : 28;
  const lon = located ? conditions.coords.lon : -now.getTimezoneOffset() / 4;

  const sun = sunPosition(now, lat, lon);
  const moon = moonState(now, lat, lon);
  const e = sun.elevation;

  const w = weatherOverride || conditions.weather;
  const [label, kind, intensity] = (w && WMO[w.code]) || ['Clear', 'clear', 0];
  const daylight = smooth(-7, 9, e);

  // ----- what the weather does to the sky -----
  const cloud = w ? clamp(Math.max(w.cloud ?? DEFAULT_CLOUD[w.code] ?? 0, kind === 'cloudy' || kind === 'clear' ? 0 : 0.85)) : 0.04;
  const grey = smooth(0.3, 0.95, cloud);
  const falling = kind === 'drizzle' || kind === 'rain' || kind === 'sleet' || kind === 'snow' || kind === 'storm';
  const thunder = kind === 'storm';
  const hail = w ? (w.code === 99 ? 1 : w.code === 96 ? 0.5 : 0) : 0;
  let fog = kind === 'fog' ? intensity : 0;
  if (w && w.visibility != null && kind !== 'fog') fog = Math.max(fog, 0.45 * (1 - smooth(800, 6000, w.visibility)));
  const windSpeed = w ? w.wind : 6;
  // Screen direction: looking toward the noon sun, so east is on the left in
  // the northern hemisphere and on the right in the southern.
  const eastward = w ? -Math.sin((w.windDir * Math.PI) / 180) : 1;
  const windDir = (lat >= 0 ? -1 : 1) * (Math.abs(eastward) < 0.2 ? Math.sign(eastward || 1) * 0.2 : eastward);
  const cold = w ? smooth(3, -12, w.feels) : 0;
  const heat = w ? smooth(31, 42, w.feels) : 0;

  const precip = {
    type: !falling ? 'none' : kind === 'storm' ? 'rain' : kind,
    intensity: falling ? intensity : 0,
  };

  // ----- colours -----
  const clear = ramp(CLEAR_SKY, e);
  const overcast = ramp(OVERCAST_SKY, e);
  const gloom = precip.type === 'snow' ? 1 - 0.1 * intensity : 1 - 0.4 * precip.intensity - (thunder ? 0.2 : 0);
  let [zenith, mid, horizon] = clear.map((c, i) => scale(mix(c, overcast[i], grey), falling ? gloom : 1));
  if (heat) {
    horizon = mix(horizon, [255, 214, 160], 0.18 * heat * daylight);
  }
  if (fog) {
    const mist = mix(scale([208, 213, 219], 0.08 + 0.92 * daylight), horizon, 0.35);
    zenith = mix(zenith, mist, fog * 0.75);
    mid = mix(mid, mist, fog * 0.85);
    horizon = mix(horizon, mist, fog * 0.9);
  }

  // Light falling on clouds and land: 0 in the dark, 1 under a high clear sun.
  const light = clamp(daylight * (1 - 0.3 * grey) * (falling ? gloom : 1) + 0.05 * moon.fraction * smooth(-4, 6, moon.elevation) * (1 - grey));
  const warmth = Math.exp(-Math.pow((e - 1.5) / 5.5, 2)) * (1 - grey * 0.85); // peaks as the sun crosses the horizon
  const sunColour = mix(mix(hex('#ff6a3a'), hex('#ffb35e'), smooth(-1, 5, e)), hex('#fff7e0'), smooth(4, 22, e));

  const cloudLit = mix(mix(hex('#262c3e'), hex('#ffffff'), light), mix(hex('#ffb27a'), hex('#ff9a8a'), 0.3), warmth * 0.55);
  const cloudShade = scale(mix(mix(hex('#0b0e17'), hex('#95a1b4'), light), mix(horizon, hex('#6a5a7c'), 0.5), warmth * 0.45), falling ? 0.5 + 0.5 * gloom : 1);

  const snowy = precip.type === 'snow' || (w && w.code === 48);
  let ground = mix(hex('#06090c'), mix(hex('#2c4a35'), hex('#4a5648'), grey * 0.6), light);
  if (snowy) ground = mix(ground, scale(hex('#e4ebf2'), 0.12 + 0.88 * light), 0.78);
  ground = mix(ground, hex('#5a3f2e'), warmth * 0.25);

  // ----- the page's own colours, to sit on that sky -----
  const skyLum = luminance(mix(mid, horizon, 0.4));
  const glassBase = mix(mix(mid, horizon, 0.3), hex('#070b16'), 0.8);
  const glassAlpha = 0.26 + 0.24 * smooth(0.05, 0.6, skyLum);
  const accent = mix(
    mix(mix(hex('#b9c8ff'), hex('#a9d6ff'), daylight), hex('#ffd296'), clamp(warmth * 1.2)),
    hex('#bcd6e8'),
    grey * 0.6
  );

  const feel = w ? feelOf(w, kind, daylight > 0.5) : null;
  const dayLabel = w && w.code === 0 && e > 6 ? 'Sunny' : label;

  return {
    time: now,
    located,
    lat,
    sun,
    moon,
    phase: phaseOf(e, sun.hourAngle),
    weather: w ? { ...w, label: dayLabel, feel, kind } : null,
    icon: iconOf(kind, cloud, windSpeed, e, sun.hourAngle),
    cloud,
    grey,
    precip,
    thunder,
    hail,
    fog,
    wind: { speed: windSpeed, level: clamp(windSpeed / 55), dir: windDir },
    cold,
    heat,
    snowy,
    light,
    daylight,
    warmth,
    starlight: smooth(-3, -13, e) * (1 - grey * 0.96) * (1 - fog) * (1 - 0.35 * moon.fraction * smooth(-2, 8, moon.elevation)),
    colours: { zenith, mid, horizon, sun: sunColour, cloudLit, cloudShade, ground },
    ui: {
      glass: rgba(glassBase, glassAlpha),
      glassStrong: rgba(glassBase, glassAlpha + 0.22),
      accent: rgb(accent),
      skyTop: rgb(zenith),
      skyBottom: rgb(horizon),
    },
  };
}
