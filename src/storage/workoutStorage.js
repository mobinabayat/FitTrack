import AsyncStorage from '@react-native-async-storage/async-storage';

const KEYS = {
  WORKOUTS: '@fittrack:workouts',
  PROFILE: '@fittrack:profile',
};

// ─── Helpers ────────────────────────────────────────────────────────────────

function generateId() {
  return `${Date.now()}-${Math.random().toString(36).substr(2, 9)}`;
}

// ─── Workouts ────────────────────────────────────────────────────────────────

export async function getWorkouts() {
  try {
    const raw = await AsyncStorage.getItem(KEYS.WORKOUTS);
    return raw ? JSON.parse(raw) : [];
  } catch (e) {
    console.error('getWorkouts error', e);
    return [];
  }
}

export async function saveWorkout(workout) {
  try {
    const existing = await getWorkouts();
    const withId = { ...workout, id: generateId(), createdAt: new Date().toISOString() };
    const updated = [withId, ...existing];
    await AsyncStorage.setItem(KEYS.WORKOUTS, JSON.stringify(updated));
    return withId;
  } catch (e) {
    console.error('saveWorkout error', e);
    throw e;
  }
}

export async function updateWorkout(id, changes) {
  try {
    const existing = await getWorkouts();
    const updated = existing.map((w) => (w.id === id ? { ...w, ...changes } : w));
    await AsyncStorage.setItem(KEYS.WORKOUTS, JSON.stringify(updated));
    return updated.find((w) => w.id === id);
  } catch (e) {
    console.error('updateWorkout error', e);
    throw e;
  }
}

export async function deleteWorkout(id) {
  try {
    const existing = await getWorkouts();
    const updated = existing.filter((w) => w.id !== id);
    await AsyncStorage.setItem(KEYS.WORKOUTS, JSON.stringify(updated));
  } catch (e) {
    console.error('deleteWorkout error', e);
    throw e;
  }
}

// ─── Profile ─────────────────────────────────────────────────────────────────

export async function getProfile() {
  try {
    const raw = await AsyncStorage.getItem(KEYS.PROFILE);
    return raw
      ? JSON.parse(raw)
      : { name: 'Athlete', weeklyGoal: 4, joinedAt: new Date().toISOString() };
  } catch (e) {
    return { name: 'Athlete', weeklyGoal: 4, joinedAt: new Date().toISOString() };
  }
}

export async function saveProfile(profile) {
  try {
    await AsyncStorage.setItem(KEYS.PROFILE, JSON.stringify(profile));
    return profile;
  } catch (e) {
    console.error('saveProfile error', e);
    throw e;
  }
}

// ─── Analytics helpers ───────────────────────────────────────────────────────

export function getWeeklyVolume(workouts) {
  const now = new Date();
  const startOfWeek = new Date(now);
  startOfWeek.setDate(now.getDate() - now.getDay());
  startOfWeek.setHours(0, 0, 0, 0);

  return workouts.filter((w) => new Date(w.createdAt) >= startOfWeek).length;
}

export function getLast7DaysActivity(workouts) {
  const days = [];
  for (let i = 6; i >= 0; i--) {
    const d = new Date();
    d.setDate(d.getDate() - i);
    const dayStr = d.toDateString();
    const count = workouts.filter((w) => new Date(w.createdAt).toDateString() === dayStr).length;
    days.push({
      label: ['Su', 'Mo', 'Tu', 'We', 'Th', 'Fr', 'Sa'][d.getDay()],
      date: d,
      count,
      isToday: i === 0,
    });
  }
  return days;
}

export function getMuscleGroupStats(workouts) {
  const stats = {};
  workouts.forEach((w) => {
    const mg = w.muscleGroup || 'Other';
    stats[mg] = (stats[mg] || 0) + 1;
  });
  return Object.entries(stats)
    .map(([name, count]) => ({ name, count }))
    .sort((a, b) => b.count - a.count);
}

export function getTotalVolume(workouts) {
  let sets = 0;
  let reps = 0;
  let weight = 0;
  workouts.forEach((w) => {
    (w.exercises || []).forEach((ex) => {
      (ex.sets || []).forEach((s) => {
        sets++;
        reps += Number(s.reps) || 0;
        weight += (Number(s.reps) || 0) * (Number(s.weight) || 0);
      });
    });
  });
  return { sets, reps, weight };
}

export function getLast8WeeksVolume(workouts) {
  const weeks = [];
  for (let i = 7; i >= 0; i--) {
    const start = new Date();
    start.setDate(start.getDate() - start.getDay() - i * 7);
    start.setHours(0, 0, 0, 0);
    const end = new Date(start);
    end.setDate(start.getDate() + 7);
    const count = workouts.filter((w) => {
      const d = new Date(w.createdAt);
      return d >= start && d < end;
    }).length;
    weeks.push({ label: `W${8 - i}`, count, start });
  }
  return weeks;
}
