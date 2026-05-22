import { useState, useEffect, useCallback } from 'react';
import {
  getWorkouts,
  saveWorkout,
  updateWorkout,
  deleteWorkout,
  getProfile,
  saveProfile,
} from '../storage/workoutStorage';

export function useWorkouts() {
  const [workouts, setWorkouts] = useState([]);
  const [loading, setLoading] = useState(true);

  const load = useCallback(async () => {
    setLoading(true);
    const data = await getWorkouts();
    setWorkouts(data);
    setLoading(false);
  }, []);

  useEffect(() => {
    load();
  }, [load]);

  const add = useCallback(async (workout) => {
    const saved = await saveWorkout(workout);
    setWorkouts((prev) => [saved, ...prev]);
    return saved;
  }, []);

  const update = useCallback(async (id, changes) => {
    const updated = await updateWorkout(id, changes);
    setWorkouts((prev) => prev.map((w) => (w.id === id ? updated : w)));
    return updated;
  }, []);

  const remove = useCallback(async (id) => {
    await deleteWorkout(id);
    setWorkouts((prev) => prev.filter((w) => w.id !== id));
  }, []);

  return { workouts, loading, reload: load, add, update, remove };
}

export function useProfile() {
  const [profile, setProfile] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    getProfile().then((p) => {
      setProfile(p);
      setLoading(false);
    });
  }, []);

  const update = useCallback(async (changes) => {
    const updated = { ...profile, ...changes };
    await saveProfile(updated);
    setProfile(updated);
    return updated;
  }, [profile]);

  return { profile, loading, updateProfile: update };
}
