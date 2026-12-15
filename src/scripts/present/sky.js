// Paints the Present theme's sky onto the ambience canvas, from the scene that
// scene.js works out. The slow things (sky, stars, sun, moon, land) are painted
// into offscreen canvases whenever the scene changes; only what moves (clouds,
// whatever is falling, lightning, fog) is redrawn each frame.

import { mix, scale, rgb, rgba, clamp, smooth } from './scene.js';

const HORIZON = 0.8; // of the viewport height
const TAU = Math.PI * 2;

// Seeded, so the same stars, hills and clouds come back on every page.
function seeded(seed) {
  let a = seed >>> 0;
  return () => {
    a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

function offscreen(w, h) {
  const c = document.createElement('canvas');
  c.width = Math.max(1, Math.ceil(w));
  c.height = Math.max(1, Math.ceil(h));
  return c;
}

export function createPresentRenderer({ ctx, getSize, getScene, onScene }) {
  const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  let width = 0, height = 0, horizonY = 0;
  let scene = null;
  let sky = null, land = null;
  let stars = [], twinklers = [], clouds = [], cloudCount = 0;
  let drops = [], flakes = [], stones = [], fogBanks = [], gusts = [], birds = [];
  let flakeSprite = null, fogSprite = null;
  let bolt = null, nextBoltAt = 0, nextBirdsAt = 0;
  let lastTs = 0;
  let unsubscribe = null;

  // ------------------------------------------------------------------
  //  Sky: gradient, twilight glow, stars, moon, sun
  // ------------------------------------------------------------------
  function sunPoint() {
    const p = scene.lat >= 0 ? scene.sun.progress : 1 - scene.sun.progress;
    return {
      x: width * (0.08 + 0.84 * clamp(p, -0.15, 1.15)),
      y: horizonY - Math.sin((scene.sun.elevation * Math.PI) / 180) * horizonY * 0.9,
    };
  }

  function moonPoint() {
    const p = scene.lat >= 0 ? scene.moon.progress : 1 - scene.moon.progress;
    return {
      x: width * (0.1 + 0.8 * clamp(p, -0.1, 1.1)),
      y: horizonY - Math.sin((scene.moon.elevation * Math.PI) / 180) * horizonY * 0.88,
    };
  }

  function makeStars() {
    const rand = seeded(20261215);
    const count = Math.round(Math.min(900, (width * height) / 2600));
    stars = [];
    twinklers = [];
    for (let i = 0; i < count; i++) {
      const mag = Math.pow(rand(), 3.2); // most stars are faint
      const tint = rand();
      const star = {
        x: rand() * width,
        y: rand() * horizonY,
        r: 0.35 + mag * 1.25,
        a: 0.25 + mag * 0.75,
        colour: tint < 0.2 ? [255, 226, 196] : tint < 0.45 ? [198, 214, 255] : [255, 255, 255],
        speed: 0.6 + rand() * 1.8,
        offset: rand() * TAU,
      };
      (mag > 0.42 ? twinklers : stars).push(star);
    }
  }

  function paintMoon(c, x, y) {
    const { moon, colours, daylight, grey, fog } = scene;
    const r = Math.max(13, Math.min(width, height) * 0.026);
    const veil = (1 - grey * 0.9) * (1 - fog * 0.8);
    const presence = (0.32 + 0.68 * (1 - daylight)) * veil;
    if (presence < 0.03) return;

    // glow, strongest around a full moon in a dark sky
    const glowR = r * (5 + 7 * moon.fraction);
    const glow = c.createRadialGradient(x, y, r * 0.6, x, y, glowR);
    glow.addColorStop(0, rgba([214, 224, 255], 0.3 * moon.fraction * (1 - daylight) * veil));
    glow.addColorStop(0.35, rgba([190, 205, 255], 0.09 * moon.fraction * (1 - daylight) * veil));
    glow.addColorStop(1, 'rgba(190,205,255,0)');
    c.fillStyle = glow;
    c.beginPath(); c.arc(x, y, glowR, 0, TAU); c.fill();

    c.save();
    c.translate(x, y);
    c.globalAlpha = presence;
    c.beginPath(); c.arc(0, 0, r, 0, TAU); c.clip();

    // the unlit part: earthshine at night, sky-coloured by day
    c.fillStyle = rgb(mix(colours.mid, [24, 28, 42], 1 - daylight));
    c.globalAlpha = presence * (daylight > 0.5 ? 0 : 0.9);
    c.fillRect(-r, -r, r * 2, r * 2);
    c.globalAlpha = presence;

    // the lit part: a half disc on the sunward side plus or minus the terminator's ellipse
    const litRight = scene.lat >= 0 ? moon.waxing : !moon.waxing;
    const k = Math.abs(1 - 2 * moon.fraction); // terminator's half-width, as a share of r
    c.save();
    if (!litRight) c.scale(-1, 1);
    c.beginPath();
    c.arc(0, 0, r, -Math.PI / 2, Math.PI / 2, false);
    c.ellipse(0, 0, r * k, r, 0, Math.PI / 2, -Math.PI / 2, moon.fraction < 0.5);
    c.closePath();
    const face = c.createRadialGradient(r * 0.3, -r * 0.3, 0, 0, 0, r * 1.1);
    face.addColorStop(0, '#fbf9f0');
    face.addColorStop(1, '#d9d6c9');
    c.fillStyle = face;
    c.fill();
    c.restore();

    // maria
    c.globalAlpha = presence * 0.16;
    c.fillStyle = '#5e6472';
    for (const [mx, my, mr] of [[-0.32, -0.22, 0.3], [0.18, -0.38, 0.2], [0.3, 0.12, 0.24], [-0.12, 0.4, 0.2], [-0.5, 0.22, 0.13]]) {
      c.beginPath(); c.arc(mx * r, my * r, mr * r, 0, TAU); c.fill();
    }
    c.restore();
  }

  function paintSun(c, x, y) {
    const { sun, colours, grey, fog, warmth } = scene;
    if (sun.elevation < -1.5) return;
    const veil = (1 - grey * 0.86) * (1 - fog * 0.7);
    const r = Math.max(15, Math.min(width, height) * 0.03);
    const low = 1 + warmth * 0.9;

    // wide scatter, then a tight bloom, then the disc
    const scatterR = Math.max(width, height) * (0.38 + 0.2 * warmth);
    const scatter = c.createRadialGradient(x, y, 0, x, y, scatterR);
    scatter.addColorStop(0, rgba(colours.sun, 0.42 * veil + 0.1));
    scatter.addColorStop(0.18, rgba(colours.sun, 0.17 * veil + 0.04));
    scatter.addColorStop(0.5, rgba(colours.sun, 0.05 * veil));
    scatter.addColorStop(1, rgba(colours.sun, 0));
    c.fillStyle = scatter;
    c.fillRect(0, 0, width, horizonY + 40);

    const bloomR = r * 4.2 * low;
    const bloom = c.createRadialGradient(x, y, r * 0.5, x, y, bloomR);
    bloom.addColorStop(0, rgba(mix(colours.sun, [255, 255, 255], 0.5), 0.85 * veil));
    bloom.addColorStop(0.3, rgba(colours.sun, 0.35 * veil));
    bloom.addColorStop(1, rgba(colours.sun, 0));
    c.fillStyle = bloom;
    c.beginPath(); c.arc(x, y, bloomR, 0, TAU); c.fill();

    if (veil > 0.2) {
      c.fillStyle = rgba(mix(colours.sun, [255, 255, 255], 0.75 - 0.5 * warmth), smooth(0.2, 0.6, veil));
      c.beginPath(); c.arc(x, y, r, 0, TAU); c.fill();
    }
  }

  function paintSky() {
    sky = offscreen(width, height);
    const c = sky.getContext('2d');
    const { colours, sun, grey, fog, warmth, starlight } = scene;
    const sp = sunPoint();

    // away from the sun the horizon keeps the cooler colour of the air above it
    const farHorizon = mix(colours.horizon, colours.mid, 0.6 * warmth);
    const air = c.createLinearGradient(0, 0, 0, horizonY);
    air.addColorStop(0, rgb(colours.zenith));
    air.addColorStop(0.55, rgb(colours.mid));
    air.addColorStop(1, rgb(farHorizon));
    c.fillStyle = air;
    c.fillRect(0, 0, width, height);

    // the glow of a sun near the horizon, flattened along it
    const glow = smooth(-14, -3, sun.elevation) * (1 - smooth(8, 20, sun.elevation)) * (1 - grey * 0.9) * (1 - fog);
    if (glow > 0.01) {
      c.save();
      c.translate(sp.x, horizonY);
      c.scale(1, 0.42);
      const reach = width * 0.85;
      const band = c.createRadialGradient(0, 0, 0, 0, 0, reach);
      band.addColorStop(0, rgba(mix(colours.horizon, colours.sun, 0.5), 0.95 * glow));
      band.addColorStop(0.3, rgba(colours.horizon, 0.6 * glow));
      band.addColorStop(0.65, rgba(mix(colours.horizon, [214, 120, 150], 0.5), 0.2 * glow));
      band.addColorStop(1, rgba(colours.horizon, 0));
      c.fillStyle = band;
      c.beginPath(); c.arc(0, 0, reach, 0, TAU); c.fill();
      c.restore();
    }

    if (starlight > 0.01) {
      for (const s of stars) {
        // stars drown in the thicker air near the horizon
        const fade = 1 - smooth(horizonY * 0.55, horizonY, s.y) * 0.85;
        c.fillStyle = rgba(s.colour, s.a * starlight * fade);
        c.beginPath(); c.arc(s.x, s.y, s.r, 0, TAU); c.fill();
      }
    }

    if (scene.moon.elevation > -1.5) {
      const mp = moonPoint();
      paintMoon(c, mp.x, mp.y);
    }
    paintSun(c, sp.x, sp.y);
  }

  // ------------------------------------------------------------------
  //  Land: three ridges fading into the air, a few trees and lit windows
  // ------------------------------------------------------------------
  function paintLand() {
    land = offscreen(width, height);
    const c = land.getContext('2d');
    const rand = seeded(815);
    const { colours, fog, light, cold, warmth } = scene;
    const haze = mix(colours.horizon, colours.mid, 0.25);

    const ridges = [
      { base: horizonY - height * 0.012, amp: height * 0.034, depth: 0.36, freq: 1 },
      { base: horizonY + height * 0.04, amp: height * 0.03, depth: 0.68, freq: 1.7 },
      { base: horizonY + height * 0.095, amp: height * 0.024, depth: 0.95, freq: 2.6 },
    ];

    ridges.forEach((ridge, index) => {
      const p = [rand() * TAU, rand() * TAU, rand() * TAU];
      const f = (ridge.freq * TAU) / Math.max(width, 900);
      const at = (x) => ridge.base - ridge.amp * (
        0.55 * Math.sin(x * f * 0.9 + p[0]) + 0.3 * Math.sin(x * f * 2.3 + p[1]) + 0.15 * Math.sin(x * f * 5.1 + p[2])
      );
      const tone = mix(haze, colours.ground, ridge.depth * (1 - fog * 0.6));

      // conifers along the nearest ridge
      if (index === 2) {
        c.fillStyle = rgb(scale(tone, 0.82));
        for (let x = rand() * 30; x < width; x += 7 + rand() * 46) {
          if (rand() < 0.3) { x += 60 + rand() * 140; continue; }
          const h = 9 + rand() * 20, w = h * 0.36, y = at(x) + 3;
          c.beginPath();
          c.moveTo(x - w, y); c.lineTo(x, y - h); c.lineTo(x + w, y);
          c.closePath(); c.fill();
        }
      }

      c.beginPath();
      c.moveTo(0, height);
      for (let x = 0; x <= width + 8; x += 8) c.lineTo(x, at(x));
      c.lineTo(width, height);
      c.closePath();
      const body = c.createLinearGradient(0, ridge.base - ridge.amp, 0, height);
      body.addColorStop(0, rgb(tone));
      body.addColorStop(1, rgb(mix(tone, scale(colours.ground, 0.7), 0.6)));
      c.fillStyle = body;
      c.fill();

      // a rim of low sunlight on the crest
      if (warmth > 0.15 && index < 2) {
        c.strokeStyle = rgba(colours.sun, 0.16 * warmth);
        c.lineWidth = 1.5;
        c.beginPath();
        for (let x = 0; x <= width + 8; x += 8) c.lineTo(x, at(x));
        c.stroke();
      }

      // windows, once it is dark enough to want a lamp
      if (index > 0 && light < 0.3) {
        const lamps = 2 + Math.floor(rand() * 4);
        for (let i = 0; i < lamps; i++) {
          const x = rand() * width, y = at(x) + 6 + rand() * 14;
          const a = (1 - light / 0.3) * (0.5 + rand() * 0.5) * (1 - fog * 0.6);
          const halo = c.createRadialGradient(x, y, 0, x, y, 9);
          halo.addColorStop(0, rgba([255, 196, 120], 0.55 * a));
          halo.addColorStop(1, 'rgba(255,196,120,0)');
          c.fillStyle = halo;
          c.beginPath(); c.arc(x, y, 9, 0, TAU); c.fill();
          c.fillStyle = rgba([255, 226, 170], a);
          c.fillRect(x - 1, y - 1, 2, 2);
        }
      }

      // air between this ridge and the next
      if (index < 2) {
        const veil = c.createLinearGradient(0, ridge.base - ridge.amp, 0, ridge.base + height * 0.08);
        veil.addColorStop(0, rgba(haze, 0));
        veil.addColorStop(1, rgba(haze, 0.22 + fog * 0.5));
        c.fillStyle = veil;
        c.fillRect(0, ridge.base - ridge.amp, width, height * 0.1 + ridge.amp);
      }
    });

    // frost creeping in from the corners when it is bitterly cold
    if (cold > 0.05) {
      const reach = Math.max(width, height) * 0.55;
      for (const [x, y] of [[0, 0], [width, 0], [0, height], [width, height]]) {
        const rime = c.createRadialGradient(x, y, 0, x, y, reach);
        rime.addColorStop(0, rgba([214, 236, 255], 0.2 * cold));
        rime.addColorStop(0.5, rgba([214, 236, 255], 0.05 * cold));
        rime.addColorStop(1, 'rgba(214,236,255,0)');
        c.fillStyle = rime;
        c.fillRect(0, 0, width, height);
      }
    }
  }

  // ------------------------------------------------------------------
  //  Clouds
  // ------------------------------------------------------------------
  function makeClouds() {
    const rand = seeded(4242);
    clouds = [];
    for (let i = 0; i < 26; i++) {
      const depth = rand(); // 0 far and low on the horizon, 1 near and overhead
      const puffs = [];
      const n = 9 + Math.floor(rand() * 9);
      for (let k = 0; k < n; k++) {
        const t = n === 1 ? 0.5 : k / (n - 1);
        const crown = Math.pow(Math.sin(Math.PI * t), 0.6);
        const r = 0.17 + 0.25 * crown * (0.65 + rand() * 0.35);
        puffs.push({
          x: 0.14 + 0.72 * t + (rand() - 0.5) * 0.05,
          y: 0.7 - r * 0.72 - crown * 0.1 * rand(),
          r,
        });
      }
      clouds.push({
        u: rand() * 1.4 - 0.2,
        v: 0.06 + (1 - depth) * 0.5 + (rand() - 0.5) * 0.1,
        size: (0.42 + depth * 0.85) * (260 + rand() * 300),
        depth,
        puffs,
        sprite: null,
      });
    }
  }

  function paintCloud(cloud) {
    // under a grey sky the clouds spread and run together into a deck
    const span = clamp(width / 1440, 0.62, 1.35) * (1 + scene.grey * 0.9);
    const w = cloud.size * span, h = w * 0.44;
    const sprite = offscreen(w, h);
    const c = sprite.getContext('2d');

    for (const p of cloud.puffs) {
      const x = p.x * w, y = p.y * h, r = p.r * h;
      const g = c.createRadialGradient(x, y, r * 0.12, x, y, r);
      g.addColorStop(0, 'rgba(255,255,255,0.95)');
      g.addColorStop(0.55, 'rgba(255,255,255,0.6)');
      g.addColorStop(1, 'rgba(255,255,255,0)');
      c.fillStyle = g;
      c.beginPath(); c.arc(x, y, r, 0, TAU); c.fill();
    }

    // lit from above, shaded underneath
    const { colours, grey } = scene;
    c.globalCompositeOperation = 'source-in';
    const shade = c.createLinearGradient(0, h * 0.08, 0, h * 0.78);
    shade.addColorStop(0, rgb(mix(colours.cloudLit, colours.cloudShade, grey * 0.45)));
    shade.addColorStop(1, rgb(colours.cloudShade));
    c.fillStyle = shade;
    c.fillRect(0, 0, w, h);

    // soften the base into a flat underside
    c.globalCompositeOperation = 'destination-out';
    const base = c.createLinearGradient(0, h * 0.58, 0, h * 0.9);
    base.addColorStop(0, 'rgba(0,0,0,0)');
    base.addColorStop(0.6, 'rgba(0,0,0,0.75)');
    base.addColorStop(1, 'rgba(0,0,0,1)');
    c.fillStyle = base;
    c.fillRect(0, h * 0.58, w, h * 0.42);

    cloud.sprite = sprite;
  }

  function paintClouds() {
    const { cloud } = scene;
    cloudCount = cloud < 0.06 ? 0 : Math.round(2 + cloud * (clouds.length - 2));
    // far clouds first, so nearer ones pass in front
    clouds.slice(0, cloudCount).forEach(paintCloud);
  }

  function drawClouds(dt) {
    const { wind, grey, fog } = scene;
    const speed = (3 + wind.speed * 0.85) * wind.dir;
    const veil = (1 - grey * 0.22) * (1 - fog * 0.85);
    const order = clouds.slice(0, cloudCount).sort((a, b) => a.depth - b.depth);
    for (const cl of order) {
      if (!cl.sprite) continue;
      cl.u += (speed * (0.35 + cl.depth * 0.65) * dt) / width;
      const margin = cl.sprite.width / width;
      if (cl.u > 1.2) cl.u = -margin - 0.05;
      if (cl.u < -margin - 0.2) cl.u = 1.15;
      ctx.globalAlpha = (0.5 + cl.depth * 0.4) * veil;
      ctx.drawImage(cl.sprite, cl.u * width, cl.v * horizonY - cl.sprite.height * 0.5);
    }
    ctx.globalAlpha = 1;
  }

  // ------------------------------------------------------------------
  //  Things that fall
  // ------------------------------------------------------------------
  const area = () => clamp((width * height) / (1440 * 900), 0.35, 2);

  function makePrecipitation() {
    const { precip, hail } = scene;
    const calm = reduceMotion ? 0.4 : 1;
    const wet = precip.type === 'rain' || precip.type === 'drizzle' || precip.type === 'sleet';
    const drizzle = precip.type === 'drizzle';

    const dropCount = !wet ? 0 : Math.round((drizzle ? 140 + 240 * precip.intensity : 130 + 520 * precip.intensity) * area() * calm);
    drops = Array.from({ length: dropCount }, () => {
      const depth = Math.random();
      return {
        x: Math.random() * (width + 400) - 200,
        y: Math.random() * height,
        depth,
        len: drizzle ? 4 + depth * 6 : 9 + depth * 20 + precip.intensity * 8,
        vy: drizzle ? 320 + depth * 260 : 760 + depth * 640 + precip.intensity * 260,
      };
    });

    const snowing = precip.type === 'snow' || precip.type === 'sleet';
    const flakeCount = !snowing ? 0 : Math.round((90 + 330 * precip.intensity) * (precip.type === 'sleet' ? 0.4 : 1) * area() * calm);
    flakes = Array.from({ length: flakeCount }, () => {
      const depth = Math.random();
      return {
        x: Math.random() * (width + 300) - 150,
        y: Math.random() * height,
        depth,
        r: 1 + depth * depth * 3.4,
        vy: 26 + depth * 78,
        sway: 8 + Math.random() * 22,
        phase: Math.random() * TAU,
        rate: 0.6 + Math.random() * 1.2,
      };
    });

    stones = Array.from({ length: hail ? Math.round((24 + 60 * hail) * area() * calm) : 0 }, () => ({
      x: Math.random() * (width + 200) - 100,
      y: Math.random() * height,
      r: 1.2 + Math.random() * 1.8,
      vy: 900 + Math.random() * 500,
    }));

    if (!flakeSprite) {
      flakeSprite = offscreen(24, 24);
      const c = flakeSprite.getContext('2d');
      const g = c.createRadialGradient(12, 12, 0, 12, 12, 12);
      g.addColorStop(0, 'rgba(255,255,255,1)');
      g.addColorStop(0.45, 'rgba(255,255,255,0.75)');
      g.addColorStop(1, 'rgba(255,255,255,0)');
      c.fillStyle = g;
      c.fillRect(0, 0, 24, 24);
    }
  }

  function drawRain(dt) {
    if (!drops.length) return;
    const { wind, light } = scene;
    const slant = wind.dir * (0.06 + wind.level * 0.55); // sideways travel per unit of fall
    const tone = mix([150, 170, 205], [226, 236, 246], light);
    ctx.lineCap = 'round';
    // three passes, far to near, so each can have its own weight
    for (let band = 0; band < 3; band++) {
      ctx.beginPath();
      for (const d of drops) {
        if (Math.min(2, Math.floor(d.depth * 3)) !== band) continue;
        d.y += d.vy * dt;
        d.x += d.vy * slant * dt;
        if (d.y - d.len > height) {
          d.y = -Math.random() * 60;
          d.x = Math.random() * (width + 400) - 200;
        }
        ctx.moveTo(d.x, d.y);
        ctx.lineTo(d.x - d.len * slant, d.y - d.len);
      }
      ctx.strokeStyle = rgba(tone, 0.14 + band * 0.11);
      ctx.lineWidth = 0.7 + band * 0.45;
      ctx.stroke();
    }
  }

  function drawSnow(dt, seconds) {
    if (!flakes.length) return;
    const { wind, light } = scene;
    const drift = wind.dir * (6 + wind.speed * 3.2);
    ctx.globalAlpha = 0.55 + 0.4 * light;
    for (const f of flakes) {
      f.y += f.vy * dt;
      f.x += (drift * (0.4 + f.depth * 0.6) + Math.sin(seconds * f.rate + f.phase) * f.sway) * dt;
      if (f.y > height + 8) { f.y = -8; f.x = Math.random() * (width + 300) - 150; }
      if (f.x > width + 160) f.x = -150;
      if (f.x < -160) f.x = width + 150;
      const d = f.r * 2.6;
      ctx.drawImage(flakeSprite, f.x - d / 2, f.y - d / 2, d, d);
    }
    ctx.globalAlpha = 1;
  }

  function drawHail(dt) {
    if (!stones.length) return;
    const slant = scene.wind.dir * (0.05 + scene.wind.level * 0.3);
    ctx.fillStyle = rgba(mix([190, 205, 225], [255, 255, 255], scene.light), 0.85);
    ctx.beginPath();
    for (const s of stones) {
      s.y += s.vy * dt;
      s.x += s.vy * slant * dt;
      if (s.y > height + 6) { s.y = -6; s.x = Math.random() * (width + 200) - 100; }
      ctx.moveTo(s.x + s.r, s.y);
      ctx.arc(s.x, s.y, s.r, 0, TAU);
    }
    ctx.fill();
  }

  // ------------------------------------------------------------------
  //  Lightning
  // ------------------------------------------------------------------
  function strike(ts) {
    const points = [];
    let x = width * (0.12 + Math.random() * 0.76);
    let y = horizonY * (0.04 + Math.random() * 0.2);
    const branches = [];
    points.push([x, y]);
    while (y < horizonY * 0.97) {
      y += 10 + Math.random() * 28;
      x += (Math.random() - 0.5) * 44;
      points.push([x, y]);
      if (branches.length < 3 && Math.random() < 0.13) {
        const limb = [[x, y]];
        let bx = x, by = y;
        const lean = Math.random() < 0.5 ? -1 : 1;
        for (let i = 0; i < 3 + Math.random() * 5; i++) {
          by += 8 + Math.random() * 20;
          bx += lean * (6 + Math.random() * 24);
          limb.push([bx, by]);
        }
        branches.push(limb);
      }
    }
    bolt = { points, branches, born: ts };
  }

  function drawLightning(ts) {
    if (!scene.thunder || reduceMotion) return;
    if (ts > nextBoltAt) {
      if (nextBoltAt) strike(ts);
      nextBoltAt = ts + 4500 + Math.random() * 11000;
    }
    if (!bolt) return;
    const t = (ts - bolt.born) / 1000;
    if (t > 0.75) { bolt = null; return; }
    // a strike and a fainter return stroke, never fast enough to strobe
    const flash = Math.exp(-t * 9) + (t > 0.17 ? 0.55 * Math.exp(-(t - 0.17) * 11) : 0);

    ctx.save();
    ctx.lineJoin = 'round';
    ctx.lineCap = 'round';
    ctx.shadowColor = 'rgba(190,210,255,0.9)';
    ctx.shadowBlur = 18;
    ctx.strokeStyle = rgba([240, 245, 255], Math.min(1, flash));
    const trace = (line, w) => {
      ctx.lineWidth = w;
      ctx.beginPath();
      line.forEach(([x, y], i) => (i ? ctx.lineTo(x, y) : ctx.moveTo(x, y)));
      ctx.stroke();
    };
    trace(bolt.points, 2.2);
    bolt.branches.forEach((limb) => trace(limb, 1.1));
    ctx.restore();

    ctx.fillStyle = rgba([205, 218, 255], 0.2 * Math.min(1, flash));
    ctx.fillRect(0, 0, width, height);
  }

  // ------------------------------------------------------------------
  //  Fog, gusts, birds
  // ------------------------------------------------------------------
  function makeFog() {
    if (scene.fog < 0.05) { fogBanks = []; return; }

    // one soft, flattened puff in the colour of the air, stretched to make each bank
    const { colours, daylight } = scene;
    const tone = mix(colours.horizon, scale([226, 230, 236], 0.12 + 0.88 * daylight), 0.55);
    fogSprite = offscreen(256, 96);
    const c = fogSprite.getContext('2d');
    c.translate(128, 48);
    c.scale(1, 0.375);
    const g = c.createRadialGradient(0, 0, 0, 0, 0, 128);
    g.addColorStop(0, rgba(tone, 0.9));
    g.addColorStop(0.5, rgba(tone, 0.4));
    g.addColorStop(1, rgba(tone, 0));
    c.fillStyle = g;
    c.beginPath(); c.arc(0, 0, 128, 0, TAU); c.fill();

    if (fogBanks.length) return;
    for (let i = 0; i < 9; i++) {
      fogBanks.push({
        u: Math.random() * 1.6 - 0.3,
        v: 0.3 + Math.random() * 0.7,
        w: 0.5 + Math.random() * 0.7,
        speed: (4 + Math.random() * 9) * (Math.random() < 0.5 ? -1 : 1),
        a: 0.3 + Math.random() * 0.4,
      });
    }
  }

  function drawFog(dt) {
    const { fog, colours, daylight } = scene;
    if (fog < 0.05 || !fogSprite) return;
    const tone = mix(colours.horizon, scale([222, 226, 232], 0.1 + 0.9 * daylight), 0.5);
    ctx.fillStyle = rgba(tone, fog * 0.32);
    ctx.fillRect(0, 0, width, height);

    for (const b of fogBanks) {
      b.u += (b.speed * dt) / width;
      if (b.u > 1.3) b.u = -b.w - 0.1;
      if (b.u < -b.w - 0.3) b.u = 1.2;
      const w = b.w * width, h = w * 0.34;
      ctx.globalAlpha = b.a * fog;
      ctx.drawImage(fogSprite, b.u * width, b.v * height - h / 2, w, h);
    }
    ctx.globalAlpha = 1;
  }

  function drawGusts(dt) {
    const { wind, light } = scene;
    if (wind.level < 0.3 || reduceMotion) { gusts = []; return; }
    if (gusts.length < 2 + wind.level * 7 && Math.random() < 0.02 + wind.level * 0.06) {
      const dir = Math.sign(wind.dir) || 1;
      gusts.push({
        x: dir > 0 ? -220 : width + 220,
        y: Math.random() * height * 0.9,
        len: 90 + Math.random() * 170,
        v: dir * (520 + wind.speed * 14 + Math.random() * 260),
        bend: (Math.random() - 0.5) * 26,
        a: 0.05 + Math.random() * 0.09,
      });
    }
    ctx.lineCap = 'round';
    ctx.lineWidth = 1.1;
    const tone = mix([170, 185, 215], [255, 255, 255], light);
    for (let i = gusts.length - 1; i >= 0; i--) {
      const g = gusts[i];
      g.x += g.v * dt;
      if (g.x < -500 || g.x > width + 500) { gusts.splice(i, 1); continue; }
      const tail = g.x - Math.sign(g.v) * g.len;
      const fade = ctx.createLinearGradient(g.x, 0, tail, 0);
      fade.addColorStop(0, rgba(tone, g.a));
      fade.addColorStop(1, rgba(tone, 0));
      ctx.strokeStyle = fade;
      ctx.beginPath();
      ctx.moveTo(g.x, g.y);
      ctx.quadraticCurveTo((g.x + tail) / 2, g.y + g.bend, tail, g.y);
      ctx.stroke();
    }
  }

  function drawBirds(ts, dt) {
    const { light, precip, fog, wind } = scene;
    const fair = light > 0.3 && precip.type === 'none' && fog < 0.3 && wind.speed < 34;
    if (fair && ts > nextBirdsAt && !birds.length && !reduceMotion) {
      if (nextBirdsAt) {
        const fromLeft = Math.random() < 0.5;
        const y = horizonY * (0.12 + Math.random() * 0.45);
        const v = (fromLeft ? 1 : -1) * (36 + Math.random() * 34);
        const flock = 2 + Math.floor(Math.random() * 6);
        for (let i = 0; i < flock; i++) {
          birds.push({
            x: (fromLeft ? -40 : width + 40) - Math.sign(v) * i * (14 + Math.random() * 14),
            y: y + (i % 2 ? 1 : -1) * Math.ceil(i / 2) * (7 + Math.random() * 5),
            v,
            span: 4.5 + Math.random() * 3.5,
            flap: 5 + Math.random() * 3,
            phase: Math.random() * TAU,
          });
        }
      }
      nextBirdsAt = ts + 18000 + Math.random() * 30000;
    }
    if (!birds.length) return;
    ctx.strokeStyle = rgba(mix([10, 12, 18], [34, 40, 52], light), 0.6);
    ctx.lineWidth = 1.2;
    ctx.lineCap = 'round';
    ctx.beginPath();
    for (let i = birds.length - 1; i >= 0; i--) {
      const b = birds[i];
      b.x += b.v * dt;
      if (b.x < -160 || b.x > width + 160) { birds.splice(i, 1); continue; }
      const wing = Math.sin((ts / 1000) * b.flap + b.phase) * b.span * 0.5;
      ctx.moveTo(b.x - b.span, b.y + wing);
      ctx.quadraticCurveTo(b.x - b.span * 0.5, b.y + wing - 2.5, b.x, b.y);
      ctx.quadraticCurveTo(b.x + b.span * 0.5, b.y + wing - 2.5, b.x + b.span, b.y + wing);
    }
    ctx.stroke();
  }

  function drawTwinkle(seconds) {
    const { starlight } = scene;
    if (starlight < 0.02) return;
    for (const s of twinklers) {
      const fade = 1 - smooth(horizonY * 0.55, horizonY, s.y) * 0.85;
      const pulse = reduceMotion ? 0.85 : 0.62 + 0.38 * Math.sin(seconds * s.speed + s.offset);
      const a = s.a * starlight * fade * pulse;
      const halo = ctx.createRadialGradient(s.x, s.y, 0, s.x, s.y, s.r * 4);
      halo.addColorStop(0, rgba(s.colour, a * 0.5));
      halo.addColorStop(1, rgba(s.colour, 0));
      ctx.fillStyle = halo;
      ctx.beginPath(); ctx.arc(s.x, s.y, s.r * 4, 0, TAU); ctx.fill();
      ctx.fillStyle = rgba(s.colour, a);
      ctx.beginPath(); ctx.arc(s.x, s.y, s.r, 0, TAU); ctx.fill();
    }
  }

  // ------------------------------------------------------------------
  //  Wiring
  // ------------------------------------------------------------------
  // What decides how much is falling; repopulate only when it changes, so a
  // routine refresh of the sky does not make the rain jump.
  let fallingKey = '';

  function repaint() {
    scene = getScene();
    paintSky();
    paintLand();
    paintClouds();
    const key = [scene.precip.type, scene.precip.intensity, scene.hail, width, height].join();
    if (key !== fallingKey) {
      fallingKey = key;
      makePrecipitation();
    }
    makeFog();
  }

  return {
    init() {
      const size = getSize();
      const resized = size.width !== width || size.height !== height;
      width = size.width;
      height = size.height;
      horizonY = height * HORIZON;
      if (resized || !stars.length) makeStars();
      if (!clouds.length) makeClouds();
      repaint();
      if (!unsubscribe) unsubscribe = onScene(repaint);
    },

    dispose() {
      if (unsubscribe) unsubscribe();
      unsubscribe = null;
      sky = land = null;
      clouds.forEach((cl) => { cl.sprite = null; });
      drops = []; flakes = []; stones = []; fogBanks = []; gusts = []; birds = [];
      fallingKey = '';
      bolt = null;
      lastTs = 0;
    },

    draw(_time, ts) {
      if (!sky) return;
      const dt = lastTs ? Math.min(0.05, (ts - lastTs) / 1000) : 0;
      lastTs = ts;
      const seconds = ts / 1000;

      ctx.drawImage(sky, 0, 0);
      drawTwinkle(seconds);
      drawClouds(dt);
      drawBirds(ts, dt);
      drawLightning(ts);
      ctx.drawImage(land, 0, 0);
      drawFog(dt);
      drawRain(dt);
      drawSnow(dt, seconds);
      drawHail(dt);
      drawGusts(dt);
    },
  };
}
