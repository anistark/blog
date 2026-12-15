// The Present theme: the page wears the sky that is over the reader right now.
// This file keeps the scene current while the theme is on, hands the page its
// colours, and runs the readout in the header. sky.js does the painting.

import { getConditions, onConditions, refreshConditions, pauseLocation, getPreview } from './conditions.js';
import { buildScene } from './scene.js';

const PALETTE_STORE = 'present:palette'; // read by the inline script in page.njk, before first paint
const TICK = 30 * 1000;
const VARS = {
  glass: '--present-glass',
  glassStrong: '--present-glass-strong',
  accent: '--present-accent',
  skyTop: '--present-sky-top',
  skyBottom: '--present-sky-bottom',
};

const svg = (body) => `<svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${body}</svg>`;
const RAIN_CLOUD = '<path d="M4 14.899A7 7 0 1 1 15.71 8h1.79a4.5 4.5 0 0 1 2.5 8.242"/>';
const ICONS = {
  sun: svg('<circle cx="12" cy="12" r="4"/><path d="M12 2v2"/><path d="M12 20v2"/><path d="m4.93 4.93 1.41 1.41"/><path d="m17.66 17.66 1.41 1.41"/><path d="M2 12h2"/><path d="M20 12h2"/><path d="m6.34 17.66-1.41 1.41"/><path d="m19.07 4.93-1.41 1.41"/>'),
  moon: svg('<path d="M20.985 12.486a9 9 0 1 1-9.473-9.472c.405-.022.617.46.402.803a6 6 0 0 0 8.268 8.268c.344-.215.825-.004.803.401"/>'),
  sunrise: svg('<path d="M12 2v8"/><path d="m4.93 10.93 1.41 1.41"/><path d="M2 18h2"/><path d="M20 18h2"/><path d="m19.07 10.93-1.41 1.41"/><path d="M22 22H2"/><path d="m8 6 4-4 4 4"/><path d="M16 18a4 4 0 0 0-8 0"/>'),
  sunset: svg('<path d="M12 10V2"/><path d="m4.93 10.93 1.41 1.41"/><path d="M2 18h2"/><path d="M20 18h2"/><path d="m19.07 10.93-1.41 1.41"/><path d="M22 22H2"/><path d="m16 6-4 4-4-4"/><path d="M16 18a4 4 0 0 0-8 0"/>'),
  cloud: svg('<path d="M17.5 19H9a7 7 0 1 1 6.71-9h1.79a4.5 4.5 0 1 1 0 9Z"/>'),
  cloudSun: svg('<path d="M12 2v2"/><path d="m4.93 4.93 1.41 1.41"/><path d="M20 12h2"/><path d="m19.07 4.93-1.41 1.41"/><path d="M15.947 12.65a4 4 0 0 0-5.925-4.128"/><path d="M13 22H7a5 5 0 1 1 4.9-6H13a3 3 0 0 1 0 6Z"/>'),
  cloudMoon: svg('<path d="M10.188 8.5A6 6 0 0 1 16 4a1 1 0 0 0 6 6 6 6 0 0 1-3 5.197"/><path d="M13 16a3 3 0 1 1 0 6H7a5 5 0 1 1 4.9-6Z"/>'),
  drizzle: svg(`${RAIN_CLOUD}<path d="M8 19v1"/><path d="M8 14v1"/><path d="M16 19v1"/><path d="M16 14v1"/><path d="M12 21v1"/><path d="M12 16v1"/>`),
  rain: svg(`${RAIN_CLOUD}<path d="M16 14v6"/><path d="M8 14v6"/><path d="M12 16v6"/>`),
  snow: svg(`${RAIN_CLOUD}<path d="M8 15h.01"/><path d="M8 19h.01"/><path d="M12 17h.01"/><path d="M12 21h.01"/><path d="M16 15h.01"/><path d="M16 19h.01"/>`),
  storm: svg('<path d="M6 16.326A7 7 0 1 1 15.71 8h1.79a4.5 4.5 0 0 1 .5 8.973"/><path d="m13 12-3 5h4l-3 5"/>'),
  fog: svg(`${RAIN_CLOUD}<path d="M16 17H7"/><path d="M17 21H9"/>`),
  wind: svg('<path d="M12.8 19.6A2 2 0 1 0 14 16H2"/><path d="M17.5 8a2.5 2.5 0 1 1 2 4H2"/><path d="M9.8 4.4A2 2 0 1 1 11 8H2"/>'),
};

let active = false;
let scene = null;
let timer = null;
const sceneListeners = new Set();

const isPresent = () => document.documentElement.getAttribute('data-theme') === 'present';

function now() {
  const offset = getPreview()?.timeOffset || 0;
  return new Date(Date.now() + offset);
}

export function getScene() {
  if (!scene) scene = buildScene(getConditions(), now(), getPreview()?.weather);
  return scene;
}

/** sky.js subscribes here to repaint when the sky has moved on. */
export function onScene(fn) {
  sceneListeners.add(fn);
  return () => sceneListeners.delete(fn);
}

/**
 * Called from the theme switcher's click, so the browser's permission prompt
 * is tied to the reader choosing the theme and never appears unasked. A reader
 * who turned location off in the readout is not asked again from here; the
 * readout's own button is how they turn it back on.
 */
export function requestPresentLocation() {
  const { location, coords } = getConditions();
  const ask = !coords && !['denied', 'unsupported', 'paused'].includes(location);
  return refreshConditions({ ask, force: true });
}

// ------------------------------------------------------------------
//  Keeping the scene and the page's colours current
// ------------------------------------------------------------------
function applyPalette(ui) {
  const style = document.documentElement.style;
  for (const [key, name] of Object.entries(VARS)) style.setProperty(name, ui[key]);
  try {
    localStorage.setItem(PALETTE_STORE, JSON.stringify(Object.fromEntries(
      Object.entries(VARS).map(([key, name]) => [name, ui[key]])
    )));
  } catch {
    // No storage: the next page starts from the stylesheet's fallback colours.
  }
}

function update() {
  if (!active) return;
  scene = buildScene(getConditions(), now(), getPreview()?.weather);
  applyPalette(scene.ui);
  renderReadout();
  sceneListeners.forEach((fn) => fn(scene));
}

function tick() {
  update();
  refreshConditions(); // does nothing until the weather is due again
}

function activate() {
  if (active) return;
  active = true;
  update();
  refreshConditions();
  timer = setInterval(tick, TICK);
}

function deactivate() {
  if (!active) return;
  active = false;
  clearInterval(timer);
  const style = document.documentElement.style;
  Object.values(VARS).forEach((name) => style.removeProperty(name));
  closePanel();
}

// ------------------------------------------------------------------
//  The readout in the header
// ------------------------------------------------------------------
const el = (tag, className, text) => {
  const node = document.createElement(tag);
  if (className) node.className = className;
  if (text != null) node.textContent = text;
  return node;
};

// Fahrenheit and miles where people use them, going by the browser's region.
const region = (navigator.language || '').split('-')[1]?.toUpperCase();
const fahrenheit = ['US', 'BS', 'BZ', 'KY', 'PW', 'LR'].includes(region);
const miles = ['US', 'GB', 'LR', 'MM'].includes(region);
const degrees = (c) => `${Math.round(fahrenheit ? (c * 9) / 5 + 32 : c)}°`;
const speed = (kmh) => (miles ? `${Math.round(kmh * 0.621)} mph` : `${Math.round(kmh)} km/h`);
const compass = (deg) => ['N', 'NE', 'E', 'SE', 'S', 'SW', 'W', 'NW'][Math.round(deg / 45) % 8];
const clock = (date) => date.toLocaleTimeString([], { hour: 'numeric', minute: '2-digit' });

function summary() {
  const { weather } = scene;
  if (!weather) return null;
  return weather.feel ? `${weather.label}, ${weather.feel}` : weather.label;
}

function renderReadout() {
  const chip = document.getElementById('present-chip');
  const panel = document.getElementById('present-panel');
  if (!chip || !panel) return;
  const { weather, phase } = scene;
  const conditions = getConditions();
  const previewing = !!getPreview();

  // the chip
  const icon = el('span', 'present-chip-icon');
  icon.innerHTML = ICONS[scene.icon] || ICONS.sun;
  const label = el('span', 'present-chip-text', weather ? `${phase} · ${summary()}` : phase);
  const figure = el('span', 'present-chip-figure', weather ? degrees(weather.temp) : clock(scene.time));
  chip.replaceChildren(icon, label, figure);
  chip.setAttribute('aria-label', `The sky right now: ${phase}${weather ? `, ${summary()}, ${degrees(weather.temp)}` : ''}. Show details`);

  // the panel
  const rows = el('dl', 'present-rows');
  const row = (term, value) => rows.append(el('dt', null, term), el('dd', null, value));
  row('Local time', clock(scene.time));
  if (weather) {
    row('Temperature', `${degrees(weather.temp)}, feels ${degrees(weather.feels)}`);
    row('Wind', `${speed(weather.wind)} from the ${compass(weather.windDir)}`);
    row('Humidity', `${Math.round(weather.humidity)}%`);
    row('Cloud', `${Math.round(scene.cloud * 100)}%`);
    if (weather.sunrise && weather.sunset) {
      row('Sun', `${clock(new Date(weather.sunrise))} to ${clock(new Date(weather.sunset))}`);
    }
  }
  const moonName = scene.moon.fraction < 0.04 ? 'New' : scene.moon.fraction > 0.96 ? 'Full'
    : `${scene.moon.waxing ? 'Waxing' : 'Waning'} ${scene.moon.fraction < 0.5 ? 'crescent' : 'gibbous'}`;
  row('Moon', `${moonName}, ${Math.round(scene.moon.fraction * 100)}% lit`);

  const note = el('p', 'present-note');
  const actions = el('div', 'present-actions');
  const button = (text, onClick) => {
    const b = el('button', 'present-action', text);
    b.type = 'button';
    b.addEventListener('click', onClick);
    actions.append(b);
  };

  if (previewing) {
    note.textContent = 'Previewing a sky chosen in the address bar, not the real one.';
  } else if (conditions.coords) {
    note.append(
      weather ? 'Your sky, from your location rounded to about a kilometre. Weather by ' : 'Your location is known, but the weather could not be fetched. Data from ',
      Object.assign(el('a', null, 'Open-Meteo'), { href: 'https://open-meteo.com/', target: '_blank', rel: 'noopener noreferrer' }),
      '.'
    );
    button('Stop using my location', () => pauseLocation());
  } else if (conditions.location === 'denied') {
    note.textContent = 'Location is blocked for this site, so this is your clock under a clear sky. Allow it in your browser’s site settings to see your own weather.';
  } else if (conditions.location === 'unsupported' || conditions.location === 'error') {
    note.textContent = 'Your location is not available here, so this is your clock under a clear sky.';
    if (conditions.location === 'error') button('Try again', () => refreshConditions({ ask: true }));
  } else {
    note.textContent = 'Showing your clock under a clear sky. Share your location to see the weather that is actually over you.';
    button('Use my location', () => refreshConditions({ ask: true }));
  }

  const heading = el('p', 'present-heading', weather ? `${phase} · ${summary()}` : phase);
  panel.replaceChildren(heading, rows, note, ...(actions.childElementCount ? [actions] : []));
}

function closePanel() {
  document.getElementById('present-panel')?.classList.remove('open');
  document.getElementById('present-chip')?.setAttribute('aria-expanded', 'false');
}

function wireReadout() {
  const chip = document.getElementById('present-chip');
  const panel = document.getElementById('present-panel');
  if (!chip || !panel) return;

  chip.addEventListener('click', (e) => {
    e.stopPropagation();
    // the theme menu shares this corner; only one of them open at a time
    document.getElementById('theme-dropdown')?.classList.remove('open');
    chip.setAttribute('aria-expanded', panel.classList.toggle('open'));
  });
  document.getElementById('theme-switcher-btn')?.addEventListener('click', closePanel);
  panel.addEventListener('click', (e) => e.stopPropagation());
  document.addEventListener('click', closePanel);
  document.addEventListener('keydown', (e) => { if (e.key === 'Escape') closePanel(); });
}

export function initPresent() {
  wireReadout();
  onConditions(update);

  new MutationObserver(() => (isPresent() ? activate() : deactivate()))
    .observe(document.documentElement, { attributes: true, attributeFilter: ['data-theme'] });

  // a tab left open overnight should not come back showing yesterday evening
  document.addEventListener('visibilitychange', () => {
    if (active && !document.hidden) tick();
  });

  if (isPresent()) activate();
}
