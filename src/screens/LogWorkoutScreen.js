import React, { useState, useRef, useCallback } from 'react';
import {
  View,
  Text,
  TextInput,
  ScrollView,
  StyleSheet,
  TouchableOpacity,
  Alert,
  Keyboard,
  KeyboardAvoidingView,
  Platform,
  Animated,
} from 'react-native';
import { colors, spacing, radii, typography, MUSCLE_GROUPS, EXERCISE_TEMPLATES } from '../theme/theme';
import { PrimaryButton, Chip, SectionHeader } from '../components/UIComponents';
import { useWorkouts } from '../hooks/useWorkouts';

// ─── SetRow ───────────────────────────────────────────────────────────────────

function SetRow({ setNum, set, onChange, onRemove }) {
  return (
    <View style={styles.setRow}>
      <View style={styles.setNumBadge}>
        <Text style={styles.setNum}>{setNum}</Text>
      </View>
      <TextInput
        style={styles.setInput}
        value={set.weight}
        onChangeText={(v) => onChange({ ...set, weight: v })}
        placeholder="kg"
        placeholderTextColor={colors.textMuted}
        keyboardType="decimal-pad"
        returnKeyType="next"
      />
      <Text style={styles.setX}>×</Text>
      <TextInput
        style={styles.setInput}
        value={set.reps}
        onChangeText={(v) => onChange({ ...set, reps: v })}
        placeholder="reps"
        placeholderTextColor={colors.textMuted}
        keyboardType="number-pad"
        returnKeyType="done"
      />
      <TouchableOpacity style={styles.setRemove} onPress={onRemove}>
        <Text style={styles.setRemoveText}>−</Text>
      </TouchableOpacity>
    </View>
  );
}

// ─── ExerciseBlock ────────────────────────────────────────────────────────────

function ExerciseBlock({ exercise, index, onChange, onRemove, muscleGroup }) {
  const suggestions = EXERCISE_TEMPLATES[muscleGroup] || [];

  const addSet = () => {
    const sets = [...(exercise.sets || []), { weight: '', reps: '' }];
    onChange({ ...exercise, sets });
  };

  const updateSet = (i, set) => {
    const sets = exercise.sets.map((s, idx) => (idx === i ? set : s));
    onChange({ ...exercise, sets });
  };

  const removeSet = (i) => {
    const sets = exercise.sets.filter((_, idx) => idx !== i);
    onChange({ ...exercise, sets });
  };

  return (
    <View style={styles.exerciseBlock}>
      <View style={styles.exerciseHeader}>
        <Text style={styles.exerciseNum}>#{index + 1}</Text>
        <TextInput
          style={styles.exerciseName}
          value={exercise.name}
          onChangeText={(v) => onChange({ ...exercise, name: v })}
          placeholder="Exercise name"
          placeholderTextColor={colors.textMuted}
          returnKeyType="done"
        />
        <TouchableOpacity style={styles.removeExBtn} onPress={onRemove}>
          <Text style={styles.removeExText}>✕</Text>
        </TouchableOpacity>
      </View>

      {/* Quick-add suggestions */}
      {!exercise.name && suggestions.length > 0 && (
        <ScrollView horizontal showsHorizontalScrollIndicator={false} style={styles.suggestions}>
          {suggestions.map((s) => (
            <Chip
              key={s}
              label={s}
              onPress={() => onChange({ ...exercise, name: s })}
            />
          ))}
        </ScrollView>
      )}

      {/* Set labels */}
      <View style={styles.setLabels}>
        <View style={styles.setNumBadge} />
        <Text style={[styles.setLabel, { flex: 1 }]}>Weight</Text>
        <Text style={styles.setX} />
        <Text style={[styles.setLabel, { flex: 1 }]}>Reps</Text>
        <View style={{ width: 32 }} />
      </View>

      {(exercise.sets || []).map((set, i) => (
        <SetRow
          key={i}
          setNum={i + 1}
          set={set}
          onChange={(s) => updateSet(i, s)}
          onRemove={() => removeSet(i)}
        />
      ))}

      <TouchableOpacity style={styles.addSetBtn} onPress={addSet}>
        <Text style={styles.addSetText}>+ Add Set</Text>
      </TouchableOpacity>
    </View>
  );
}

// ─── Main Screen ──────────────────────────────────────────────────────────────

export default function LogWorkoutScreen({ navigation }) {
  const { add } = useWorkouts();
  const [name, setName] = useState('');
  const [muscleGroup, setMuscleGroup] = useState('');
  const [notes, setNotes] = useState('');
  const [duration, setDuration] = useState('');
  const [exercises, setExercises] = useState([
    { name: '', sets: [{ weight: '', reps: '' }] },
  ]);
  const [saving, setSaving] = useState(false);

  const addExercise = () => {
    setExercises([...exercises, { name: '', sets: [{ weight: '', reps: '' }] }]);
  };

  const updateExercise = (i, ex) => {
    setExercises(exercises.map((e, idx) => (idx === i ? ex : e)));
  };

  const removeExercise = (i) => {
    if (exercises.length === 1) return;
    setExercises(exercises.filter((_, idx) => idx !== i));
  };

  const canSave =
    exercises.some((ex) => ex.name.trim()) || name.trim();

  const handleSave = async () => {
    if (!canSave || saving) return;
    setSaving(true);
    Keyboard.dismiss();
    try {
      const cleanedExercises = exercises
        .filter((ex) => ex.name.trim())
        .map((ex) => ({
          ...ex,
          sets: (ex.sets || []).filter((s) => s.reps || s.weight),
        }));

      await add({
        name: name.trim() || (muscleGroup ? `${muscleGroup} Day` : 'Workout'),
        muscleGroup,
        notes,
        duration: duration ? parseInt(duration) : null,
        exercises: cleanedExercises,
      });

      navigation.goBack();
    } catch (e) {
      Alert.alert('Error', 'Could not save workout. Please try again.');
    } finally {
      setSaving(false);
    }
  };

  return (
    <KeyboardAvoidingView
      style={{ flex: 1, backgroundColor: colors.bg }}
      behavior={Platform.OS === 'ios' ? 'padding' : undefined}
    >
      <ScrollView
        style={styles.container}
        contentContainerStyle={styles.content}
        keyboardShouldPersistTaps="handled"
        showsVerticalScrollIndicator={false}
      >
        {/* Workout name */}
        <View style={styles.field}>
          <Text style={styles.fieldLabel}>WORKOUT NAME</Text>
          <TextInput
            style={styles.nameInput}
            value={name}
            onChangeText={setName}
            placeholder="e.g. Push Day, Leg Day..."
            placeholderTextColor={colors.textMuted}
            returnKeyType="done"
            autoFocus
          />
        </View>

        {/* Muscle group */}
        <View style={styles.field}>
          <Text style={styles.fieldLabel}>MUSCLE GROUP</Text>
          <ScrollView horizontal showsHorizontalScrollIndicator={false}>
            {MUSCLE_GROUPS.map((mg) => (
              <Chip
                key={mg}
                label={mg}
                selected={muscleGroup === mg}
                onPress={() => setMuscleGroup(muscleGroup === mg ? '' : mg)}
              />
            ))}
          </ScrollView>
        </View>

        {/* Duration */}
        <View style={styles.field}>
          <Text style={styles.fieldLabel}>DURATION (OPTIONAL)</Text>
          <View style={styles.durationRow}>
            <TextInput
              style={[styles.nameInput, { flex: 1 }]}
              value={duration}
              onChangeText={setDuration}
              placeholder="minutes"
              placeholderTextColor={colors.textMuted}
              keyboardType="number-pad"
              returnKeyType="done"
            />
            <Text style={styles.durationUnit}>min</Text>
          </View>
        </View>

        {/* Exercises */}
        <View style={styles.field}>
          <SectionHeader title="Exercises" subtitle={`${exercises.length} exercise${exercises.length !== 1 ? 's' : ''}`} />
          {exercises.map((ex, i) => (
            <ExerciseBlock
              key={i}
              exercise={ex}
              index={i}
              muscleGroup={muscleGroup}
              onChange={(e) => updateExercise(i, e)}
              onRemove={() => removeExercise(i)}
            />
          ))}
          <TouchableOpacity style={styles.addExBtn} onPress={addExercise}>
            <Text style={styles.addExText}>+ Add Exercise</Text>
          </TouchableOpacity>
        </View>

        {/* Notes */}
        <View style={styles.field}>
          <Text style={styles.fieldLabel}>NOTES (OPTIONAL)</Text>
          <TextInput
            style={[styles.nameInput, styles.notesInput]}
            value={notes}
            onChangeText={setNotes}
            placeholder="How did it go? PRs, energy, focus..."
            placeholderTextColor={colors.textMuted}
            multiline
            numberOfLines={3}
            returnKeyType="done"
          />
        </View>

        <PrimaryButton
          title={saving ? 'Saving...' : 'Save Workout'}
          onPress={handleSave}
          disabled={!canSave || saving}
          style={{ marginTop: spacing.xl }}
        />
      </ScrollView>
    </KeyboardAvoidingView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: colors.bg,
  },
  content: {
    padding: spacing.base,
    paddingBottom: spacing.xxxl,
  },
  field: {
    marginBottom: spacing.xl,
  },
  fieldLabel: {
    color: colors.textSecondary,
    fontSize: typography.sizes.xs,
    fontWeight: typography.weights.bold,
    letterSpacing: 1.2,
    marginBottom: spacing.sm,
  },
  nameInput: {
    backgroundColor: colors.card,
    borderRadius: radii.md,
    borderWidth: 1,
    borderColor: colors.cardBorder,
    color: colors.textPrimary,
    fontSize: typography.sizes.base,
    padding: spacing.md,
    fontWeight: typography.weights.medium,
  },
  notesInput: {
    height: 88,
    textAlignVertical: 'top',
    paddingTop: spacing.md,
  },
  durationRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.sm,
  },
  durationUnit: {
    color: colors.textSecondary,
    fontSize: typography.sizes.base,
    fontWeight: typography.weights.medium,
  },

  // Exercise block
  exerciseBlock: {
    backgroundColor: colors.card,
    borderRadius: radii.lg,
    padding: spacing.md,
    marginBottom: spacing.md,
    borderWidth: 1,
    borderColor: colors.cardBorder,
  },
  exerciseHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: spacing.sm,
    gap: spacing.sm,
  },
  exerciseNum: {
    color: colors.accent,
    fontSize: typography.sizes.sm,
    fontWeight: typography.weights.black,
    letterSpacing: 0.5,
    width: 28,
  },
  exerciseName: {
    flex: 1,
    color: colors.textPrimary,
    fontSize: typography.sizes.base,
    fontWeight: typography.weights.bold,
    backgroundColor: colors.surface,
    borderRadius: radii.sm,
    paddingHorizontal: spacing.sm,
    paddingVertical: spacing.xs,
    borderWidth: 1,
    borderColor: colors.cardBorder,
  },
  removeExBtn: {
    width: 28,
    height: 28,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: colors.surface,
    borderRadius: radii.full,
  },
  removeExText: {
    color: colors.textSecondary,
    fontSize: 12,
    fontWeight: typography.weights.bold,
  },
  suggestions: {
    marginBottom: spacing.sm,
  },
  setLabels: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 4,
    gap: spacing.sm,
  },
  setLabel: {
    color: colors.textMuted,
    fontSize: typography.sizes.xs,
    fontWeight: typography.weights.medium,
    letterSpacing: 0.5,
  },

  // Set row
  setRow: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: spacing.xs,
    gap: spacing.sm,
  },
  setNumBadge: {
    width: 28,
    height: 28,
    borderRadius: radii.full,
    backgroundColor: colors.surface,
    alignItems: 'center',
    justifyContent: 'center',
  },
  setNum: {
    color: colors.textSecondary,
    fontSize: typography.sizes.xs,
    fontWeight: typography.weights.bold,
  },
  setInput: {
    flex: 1,
    backgroundColor: colors.surface,
    borderRadius: radii.sm,
    borderWidth: 1,
    borderColor: colors.cardBorder,
    color: colors.textPrimary,
    fontSize: typography.sizes.base,
    fontWeight: typography.weights.bold,
    paddingHorizontal: spacing.sm,
    paddingVertical: spacing.xs + 2,
    textAlign: 'center',
    fontFamily: 'Courier New',
  },
  setX: {
    color: colors.textMuted,
    fontSize: typography.sizes.base,
    fontWeight: typography.weights.bold,
    width: 16,
    textAlign: 'center',
  },
  setRemove: {
    width: 28,
    height: 28,
    alignItems: 'center',
    justifyContent: 'center',
  },
  setRemoveText: {
    color: colors.textMuted,
    fontSize: 18,
    fontWeight: typography.weights.bold,
    lineHeight: 22,
  },
  addSetBtn: {
    alignItems: 'center',
    paddingVertical: spacing.sm,
    marginTop: spacing.xs,
    borderWidth: 1,
    borderColor: colors.cardBorder,
    borderRadius: radii.sm,
    borderStyle: 'dashed',
  },
  addSetText: {
    color: colors.accent,
    fontSize: typography.sizes.sm,
    fontWeight: typography.weights.bold,
  },
  addExBtn: {
    alignItems: 'center',
    paddingVertical: spacing.md,
    borderWidth: 1,
    borderColor: colors.accent + '40',
    borderRadius: radii.lg,
    borderStyle: 'dashed',
    backgroundColor: colors.accentBg,
  },
  addExText: {
    color: colors.accent,
    fontSize: typography.sizes.base,
    fontWeight: typography.weights.bold,
  },
});
