# FitTrack 🏋️

Cross-platform mobile app for logging workouts and viewing progress over time. Built with **React Native** and **Expo** — one codebase runs on both iOS and Android.

---

## Tech Stack

| Layer | Choice |
|---|---|
| Framework | React Native + Expo SDK 51 |
| Navigation | React Navigation (Bottom Tabs + Native Stack) |
| Persistence | `@react-native-async-storage/async-storage` |
| Animations | React Native `Animated` API (staggered bar charts) |
| Styling | StyleSheet API with a centralized design system |

---

## Getting Started

### Prerequisites

- Node.js 18+
- Expo CLI: `npm install -g expo-cli`
- Expo Go app on your phone (iOS/Android) **or** an iOS Simulator / Android Emulator

### Install & Run

```bash
cd fittrack
npm install
npx expo start
```

Then:
- **Physical device**: Scan the QR code with **Expo Go**
- **iOS Simulator**: Press `i`
- **Android Emulator**: Press `a`

---

## Project Structure

```
fittrack/
├── App.js                          # Entry point
├── app.json                        # Expo config
├── src/
│   ├── navigation/
│   │   └── AppNavigator.js         # Tab + Stack layout
│   ├── screens/
│   │   ├── HomeScreen.js           # Dashboard + recent workouts
│   │   ├── LogWorkoutScreen.js     # Workout logging form
│   │   ├── WorkoutDetailScreen.js  # Workout detail view
│   │   ├── ProgressScreen.js       # Charts + analytics
│   │   ├── HistoryScreen.js        # Searchable full history
│   │   └── ProfileScreen.js        # Settings + goals
│   ├── components/
│   │   └── UIComponents.js         # Shared component library
│   ├── hooks/
│   │   └── useWorkouts.js          # State management hooks
│   ├── storage/
│   │   └── workoutStorage.js       # AsyncStorage CRUD + analytics
│   └── theme/
│       └── theme.js                # Design tokens (colors, type, spacing)
```

---

## Features

### 🏠 Home Dashboard
- Personalized greeting
- Weekly goal progress tracker
- 7-day activity mini bar chart
- 3-stat summary (sessions, sets, volume)
- Recent workouts feed

### 📝 Log Workout
- Workout name + muscle group selection (8 groups)
- Duration tracking
- Add unlimited exercises with auto-suggestions per muscle group
- Per-exercise set/rep/weight logging
- Notes field
- One-tap save with validation

### 📊 Progress
- Animated weekly volume bar chart (8-week view)
- Muscle group frequency horizontal chart (staggered animation)
- All-time totals grid (sets, reps, volume, top group)
- Day streak counter

### 📋 History
- Full workout log grouped by month
- Real-time search (name, muscle group, exercise, notes)
- Muscle group filter chips
- Swipe-to-delete

### 👤 Profile
- Name + weekly goal editor
- Top 3 muscle groups leaderboard
- Activity overview stats
- Data clear option

---

## Design System

**Aesthetic**: Industrial Dark — electric lime-green (`#C8F135`) on near-black (`#0A0A0A`). Serious athlete tool, not a wellness app.

```js
// theme.js highlights
colors.bg       = '#0A0A0A'   // background
colors.card     = '#1C1C1C'   // card surface
colors.accent   = '#C8F135'   // electric lime
colors.blue     = '#4A9EFF'   // secondary data
```

---

## Architecture Notes

### Offline-First
All data lives in `AsyncStorage` — the app works fully offline. No network calls needed.

### State Management
No Redux or Zustand. A single `useWorkouts` hook wraps AsyncStorage and exposes `add`, `update`, `remove`. Screens call `useFocusEffect` to reload on tab switch.

### Animated Charts
The `Animated.stagger` API drives bar chart reveals: each bar animates in with a 60ms offset, giving a fast cascade effect. All animations use `useNativeDriver: false` since they animate layout values (height/width).

### Touch Targets
All interactive elements are `≥ 44×44pt` per Apple HIG. `Pressable` is used over `TouchableOpacity` for better customization of press states.

---

## Building for Production

```bash
# Install EAS CLI
npm install -g eas-cli

# Configure
eas build:configure

# Build iOS (requires Apple Developer account)
eas build --platform ios

# Build Android
eas build --platform android
```
