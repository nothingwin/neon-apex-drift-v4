// NEON APEX DRIFT v4 — config.js
// Every tunable number for the game lives here: canvas, physics, boost,
// drift, scoring, championship points and the screen list. Nothing else in
// the codebase hardcodes a tuning value; change it here and the whole game
// follows.

export const VIEW_W = 1024;
export const VIEW_H = 640;

export const SCREENS = {
  TITLE: 'title',
  SETUP: 'setup',
  GARAGE: 'garage',
  RACE: 'race',
  PAUSE: 'pause',
  RESULTS: 'results',
  CHAMPION: 'champion',
  HOWTO: 'howto',
};

export const LAPS_DEFAULT = 3;
export const GRID_SIZE = 8;

// Points for P1..P8 in a championship round.
export const POINTS_TABLE = [25, 18, 15, 12, 10, 8, 6, 4];

// ---- car physics (world units are pixels, speeds px/s) -------------------
export const CAR_LENGTH = 36;
export const CAR_WIDTH = 20;
export const CAR_RADIUS = 15; // collision circle

export const PHYS = {
  accel: 300, // px/s^2 at full throttle
  brake: 520,
  reverseTop: 90,
  drag: 0.22, // 1/s proportional drag
  rollDrag: 14, // px/s^2 constant drag
  turnRate: 2.55, // rad/s at full steer and speed
  turnSpeedFactor: 210, // speed at which steering reaches full authority
  driftTurnBonus: 1.38, // extra yaw while drifting
  driftGrip: 0.35, // lateral-velocity retention while drifting (1 = ice)
  normalGrip: 0.12, // lateral-velocity retention per frame-ish (low = grippy)
  offTrackGrip: 0.62,
  offTrackTop: 0.55, // top speed multiplier off the asphalt
  offTrackDrag: 0.9,
  wallBounce: 0.42, // forward speed kept after a wall scrape
  wallScrapeSlow: 0.86,
  collidePush: 130,
  collideSlow: 0.9,
};

// ---- boost & drift --------------------------------------------------------
export const BOOST_MAX = 100;
export const BOOST_DRAIN = 34; // meter per second while boosting
export const BOOST_TOP = 1.3; // top-speed multiplier while boosting
export const BOOST_ACCEL = 340;
export const BOOST_MIN_TO_FIRE = 8;
export const DRIFT_GAIN = 16; // boost meter per second of clean drift
export const DRIFT_SCORE_RATE = 55; // score per second of drift, x combo
export const DRIFT_MIN_SPEED = 250;
export const COMBO_WINDOW = 4.0; // seconds without a scoring event
export const COMBO_MAX = 8;

// ---- scoring ---------------------------------------------------------------
export const SCORE = {
  overtake: 150,
  lapComplete: 200,
  bestLap: 300,
  win: 1000,
  podium: 400,
  pickup: 50,
  cleanLap: 150, // a lap with no wall scrape
  perfectStart: 250,
};

// ---- race rules ------------------------------------------------------------
export const COUNTDOWN_SECONDS = 3;
export const FINISH_FREEZE_SECONDS = 2.5; // let the field settle after P1
export const CHECKPOINTS = [0.25, 0.5, 0.75]; // fractions of lap length
export const RUBBER_BAND_MAX = 0.09; // AI top-speed swing vs player
export const AI_LOOKAHEAD = 260; // px ahead the AI aims at
export const AI_MISTAKE_BASE = 0.012; // per-second wobble chance (rookies more)

// ---- presentation ----------------------------------------------------------
export const CAMERA = {
  zoomMin: 0.82,
  zoomMax: 1.18,
  zoomSpeed: 0.00045, // zoom-out per px/s of player speed
  follow: 0.12, // camera lerp per frame toward the player
  shakeDecay: 6,
};

export const HUD = {
  topBarH: 56,
  minimapW: 168,
  minimapH: 104,
};
