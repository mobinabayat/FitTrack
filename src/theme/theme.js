// FitTrack Design System
// Aesthetic: Industrial Dark — serious athlete gear, not wellness app

export const colors = {
  // Backgrounds
  bg: '#0A0A0A',
  surface: '#141414',
  card: '#1C1C1C',
  cardBorder: '#2A2A2A',

  // Accent — electric lime-green
  accent: '#C8F135',
  accentDim: '#9BBF1A',
  accentBg: 'rgba(200, 241, 53, 0.08)',
  accentBgStrong: 'rgba(200, 241, 53, 0.15)',

  // Text
  textPrimary: '#F0F0F0',
  textSecondary: '#888888',
  textMuted: '#4A4A4A',

  // Status
  red: '#FF4444',
  orange: '#FF8C42',
  blue: '#4A9EFF',

  // Chart bars (muscle groups)
  chartColors: ['#C8F135', '#4A9EFF', '#FF8C42', '#FF4A9E', '#9B59B6', '#2ECC71'],
};

export const typography = {
  // Display: Bebas Neue feel — tall, condensed, industrial
  // Body: Courier-style for data, clean sans for labels
  displayFont: 'System',
  monoFont: 'Courier New',

  sizes: {
    xs: 11,
    sm: 13,
    base: 15,
    md: 17,
    lg: 20,
    xl: 26,
    xxl: 34,
    display: 48,
  },

  weights: {
    regular: '400',
    medium: '500',
    semibold: '600',
    bold: '700',
    black: '900',
  },
};

export const spacing = {
  xs: 4,
  sm: 8,
  md: 12,
  base: 16,
  lg: 20,
  xl: 24,
  xxl: 32,
  xxxl: 48,
};

export const radii = {
  sm: 4,
  md: 8,
  lg: 12,
  xl: 16,
  full: 999,
};

export const shadows = {
  accent: {
    shadowColor: '#C8F135',
    shadowOffset: { width: 0, height: 0 },
    shadowOpacity: 0.3,
    shadowRadius: 12,
    elevation: 8,
  },
  card: {
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.4,
    shadowRadius: 8,
    elevation: 4,
  },
};

export const MUSCLE_GROUPS = [
  'Chest', 'Back', 'Shoulders', 'Arms', 'Core', 'Legs', 'Glutes', 'Cardio',
];

export const EXERCISE_TEMPLATES = {
  Chest: ['Bench Press', 'Incline Press', 'Cable Fly', 'Push-ups', 'Dips'],
  Back: ['Deadlift', 'Pull-ups', 'Barbell Row', 'Lat Pulldown', 'Face Pulls'],
  Shoulders: ['Overhead Press', 'Lateral Raises', 'Front Raises', 'Rear Delt Fly'],
  Arms: ['Barbell Curl', 'Tricep Pushdown', 'Hammer Curl', 'Skull Crushers'],
  Core: ['Plank', 'Crunches', 'Leg Raises', 'Russian Twists', 'Ab Wheel'],
  Legs: ['Squat', 'Leg Press', 'Lunges', 'Leg Curl', 'Calf Raises'],
  Glutes: ['Hip Thrust', 'Romanian Deadlift', 'Glute Bridge', 'Kickbacks'],
  Cardio: ['Running', 'Cycling', 'Rowing', 'Jump Rope', 'HIIT'],
};
