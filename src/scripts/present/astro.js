// Where the sun and moon are, for the Present theme. Low-precision formulas
// (good to a fraction of a degree, which is far finer than the sky drawn from
// them), after the Astronomy Answers pages by Louis Strous: https://aa.quae.nl

const RAD = Math.PI / 180;
const DAY_MS = 86400000;
const J1970 = 2440588;
const J2000 = 2451545;
const OBLIQUITY = RAD * 23.4397;
const SUN_DISTANCE = 149598000; // km

const daysSinceJ2000 = (date) => date.getTime() / DAY_MS - 0.5 + J1970 - J2000;

function wrapPi(angle) {
  const turn = Math.PI * 2;
  return ((((angle + Math.PI) % turn) + turn) % turn) - Math.PI;
}

function equatorial(lambda, beta) {
  return {
    ra: Math.atan2(
      Math.sin(lambda) * Math.cos(OBLIQUITY) - Math.tan(beta) * Math.sin(OBLIQUITY),
      Math.cos(lambda)
    ),
    dec: Math.asin(
      Math.sin(beta) * Math.cos(OBLIQUITY) + Math.cos(beta) * Math.sin(OBLIQUITY) * Math.sin(lambda)
    ),
  };
}

function sunCoords(d) {
  const anomaly = RAD * (357.5291 + 0.98560028 * d);
  const centre = RAD * (1.9148 * Math.sin(anomaly) + 0.02 * Math.sin(2 * anomaly) + 0.0003 * Math.sin(3 * anomaly));
  return equatorial(anomaly + centre + RAD * 102.9372 + Math.PI, 0);
}

function moonCoords(d) {
  const longitude = RAD * (218.316 + 13.176396 * d);
  const anomaly = RAD * (134.963 + 13.064993 * d);
  const distance = RAD * (93.272 + 13.22935 * d);
  return {
    ...equatorial(longitude + RAD * 6.289 * Math.sin(anomaly), RAD * 5.128 * Math.sin(distance)),
    dist: 385001 - 20905 * Math.cos(anomaly), // km
  };
}

// Hour angle is zero when the body is due south (north, below the equator)
// and at its highest; negative while it is still rising.
function horizontal(d, lat, lon, body) {
  const phi = RAD * lat;
  const hourAngle = wrapPi(RAD * (280.16 + 360.9856235 * d) + RAD * lon - body.ra);
  const altitude = Math.asin(
    Math.sin(phi) * Math.sin(body.dec) + Math.cos(phi) * Math.cos(body.dec) * Math.cos(hourAngle)
  );
  return { elevation: altitude / RAD, hourAngle };
}

/**
 * @returns elevation in degrees, hourAngle in radians, and progress: 0 at
 *   sunrise, 0.5 at solar noon, 1 at sunset, running past either end at night.
 */
export function sunPosition(date, lat, lon) {
  const d = daysSinceJ2000(date);
  const sun = sunCoords(d);
  const { elevation, hourAngle } = horizontal(d, lat, lon, sun);

  // Half the day's length as an hour angle; 0 in polar night, π under a midnight sun.
  const cosH0 = -Math.tan(RAD * lat) * Math.tan(sun.dec);
  const halfDay = Math.acos(Math.max(-1, Math.min(1, cosH0)));
  const progress = halfDay > 0.05 && halfDay < Math.PI - 0.05
    ? (hourAngle + halfDay) / (2 * halfDay)
    : (hourAngle + Math.PI) / (2 * Math.PI);

  return { elevation, hourAngle, progress };
}

/**
 * @returns elevation in degrees, progress across the sky (0 rising, 1 setting),
 *   fraction lit (0 new, 1 full) and whether it is waxing.
 */
export function moonState(date, lat, lon) {
  const d = daysSinceJ2000(date);
  const sun = sunCoords(d);
  const moon = moonCoords(d);
  const { elevation, hourAngle } = horizontal(d, lat, lon, moon);

  const separation = Math.acos(
    Math.sin(sun.dec) * Math.sin(moon.dec) +
    Math.cos(sun.dec) * Math.cos(moon.dec) * Math.cos(sun.ra - moon.ra)
  );
  const incidence = Math.atan2(
    SUN_DISTANCE * Math.sin(separation),
    moon.dist - SUN_DISTANCE * Math.cos(separation)
  );
  const limb = Math.atan2(
    Math.cos(sun.dec) * Math.sin(sun.ra - moon.ra),
    Math.sin(sun.dec) * Math.cos(moon.dec) -
      Math.cos(sun.dec) * Math.sin(moon.dec) * Math.cos(sun.ra - moon.ra)
  );

  return {
    elevation,
    progress: (hourAngle + Math.PI / 2) / Math.PI,
    fraction: (1 + Math.cos(incidence)) / 2,
    waxing: limb < 0,
  };
}
