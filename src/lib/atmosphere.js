// Time-of-day atmosphere presets. The scene reads the visitor's real local time
// and picks the matching mood; everything (foliage, threads, layout) stays the
// same — only the sky, sun/moon, light, fog and ambient life change.

export const PRESETS = {
  sunrise: {
    key: 'sunrise',
    label: 'Sunrise',
    night: false,
    bg: '#caa07a',
    exposure: 1.0,
    fog: { color: '#e9b483', density: 0.013 },
    sky: {
      sunPosition: [-40, 5, -30],
      turbidity: 6,
      rayleigh: 3.5,
      mieCoefficient: 0.012,
      mieDirectionalG: 0.9,
    },
    dir: { color: '#ffca87', intensity: 1.1, position: [-30, 8, -20] },
    hemi: { sky: '#ffd2a0', ground: '#243018', intensity: 0.7 },
    ambient: 0.3,
    stars: false,
    moon: null,
    birds: false,
    grassFog: '#caa07a',
    smoke: null,
    clouds: false,
  },
  day: {
    key: 'day',
    label: 'Afternoon',
    night: false,
    bg: '#aecadb',
    exposure: 1.0,
    fog: { color: '#aecadb', density: 0.007 },
    sky: {
      sunPosition: [20, 40, -20],
      turbidity: 2.5,
      rayleigh: 1.0,
      mieCoefficient: 0.004,
      mieDirectionalG: 0.8,
    },
    dir: { color: '#fff7e6', intensity: 1.7, position: [20, 30, -10] },
    hemi: { sky: '#bfe6ff', ground: '#1d3a1e', intensity: 1.0 },
    ambient: 0.4,
    stars: false,
    moon: null,
    birds: true,
    grassFog: '#aecadb',
    smoke: null,
    clouds: false,
  },
  sunset: {
    key: 'sunset',
    label: 'Golden hour',
    night: false,
    bg: '#d8804f',
    exposure: 1.05,
    fog: { color: '#e2864f', density: 0.014 },
    sky: {
      sunPosition: [40, 4, -35],
      turbidity: 9,
      rayleigh: 3,
      mieCoefficient: 0.022,
      mieDirectionalG: 0.93,
    },
    dir: { color: '#ff9446', intensity: 1.25, position: [30, 6, -20] },
    hemi: { sky: '#ffb27a', ground: '#2a2415', intensity: 0.7 },
    ambient: 0.3,
    stars: false,
    moon: null,
    birds: false,
    grassFog: '#d8804f',
    smoke: null,
    clouds: false,
  },
  night: {
    key: 'night',
    label: 'Night',
    night: true,
    bg: '#05070e',
    exposure: 1.1,
    fog: { color: '#0a1320', density: 0.02 },
    sky: null,
    dir: { color: '#9fb6ff', intensity: 0.5, position: [18, 12, -40] },
    hemi: { sky: '#28344f', ground: '#060b08', intensity: 0.4 },
    ambient: 0.16,
    stars: true,
    moon: { position: [11, 16, -55], scale: 2.2, color: '#e6ecff' },
    birds: false,
    grassFog: '#0a1320',
    smoke: { color: '#7f93b0', opacity: 0.6 },
    clouds: true,
  },
}

export const PRESET_KEYS = ['sunrise', 'day', 'sunset', 'night']

// Map a local hour to a preset.
export function presetKeyForHour(hour) {
  if (hour >= 5 && hour < 8) return 'sunrise'
  if (hour >= 8 && hour < 17) return 'day'
  if (hour >= 17 && hour < 20) return 'sunset'
  return 'night'
}

// Resolve the active preset from a selection ('auto' | preset key) and a Date.
export function resolvePreset(selection, date = new Date()) {
  if (selection && selection !== 'auto' && PRESETS[selection]) {
    return PRESETS[selection]
  }
  return PRESETS[presetKeyForHour(date.getHours())]
}
