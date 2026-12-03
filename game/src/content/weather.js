// NEON APEX DRIFT v4 — content/weather.js
// Weather themes: what falls from the sky, how thick the air looks, and
// what the renderer tints. Each circuit names one theme; the weather sim
// spawns the particles and the renderers read the same table so fog, rain,
// embers, sand and snow all behave the same way in race and in screenshots.

export const WEATHER = {
  clear: {
    label: 'CLEAR', icon: '☾',
    fall: null, fallCount: 0,
    fogAlpha: 0, tint: null,
    desc: 'Clear night air. Full grip, full visibility.',
    grip: 1.0,
  },
  rain: {
    label: 'RAIN', icon: '☂',
    fall: 'rain', fallCount: 130,
    fogAlpha: 0.06, tint: '#3fa9ff',
    desc: 'Rain-slick asphalt. Grip down, spray up, braking points move.',
    grip: 0.94,
  },
  embers: {
    label: 'EMBERS', icon: '✦',
    fall: 'ember', fallCount: 70,
    fogAlpha: 0.08, tint: '#ff7a2a',
    desc: 'Burning ash drifts off the volcano. The air itself glows.',
    grip: 1.0,
  },
  fog: {
    label: 'FOG', icon: '≈',
    fall: 'fog', fallCount: 26,
    fogAlpha: 0.22, tint: '#7fe8d4',
    desc: 'Thick dock fog. Rivals appear out of nowhere — so do corners.',
    grip: 0.98,
  },
  sand: {
    label: 'SAND STORM', icon: '≋',
    fall: 'sand', fallCount: 90,
    fogAlpha: 0.12, tint: '#ffb347',
    desc: 'Sand scours the racing line. Visibility drops, grip follows.',
    grip: 0.96,
  },
  snow: {
    label: 'SNOW', icon: '❄',
    fall: 'snow', fallCount: 110,
    fogAlpha: 0.1, tint: '#8affd8',
    desc: 'Snow over black ice. The fastest circuit is also the coldest.',
    grip: 0.93,
  },
  drizzle: {
    label: 'DRIZZLE', icon: '·',
    fall: 'drizzle', fallCount: 90,
    fogAlpha: 0.09, tint: '#ff2a6d',
    desc: 'Fine harbour drizzle over neon-wet asphalt. Grip is decent, spray is constant, reflections lie about the braking points.',
    grip: 0.96,
  },
  gale: {
    label: 'MOUNTAIN GALE', icon: '»',
    fall: 'gale', fallCount: 80,
    fogAlpha: 0.07, tint: '#b967ff',
    desc: 'A crosswind hammers the ridge. Leaves and grit streak sideways; the car gets shoved mid-corner on the exposed sections.',
    grip: 0.95,
  },
};

export function weatherById(id) {
  return WEATHER[id] || WEATHER.clear;
}
