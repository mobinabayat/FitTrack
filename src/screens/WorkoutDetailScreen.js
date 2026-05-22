import React, { useEffect, useState } from 'react';
import {
  View,
  Text,
  ScrollView,
  StyleSheet,
  TouchableOpacity,
  Alert,
} from 'react-native';
import { colors, spacing, radii, typography } from '../theme/theme';
import { useWorkouts } from '../hooks/useWorkouts';

export default function WorkoutDetailScreen({ route, navigation }) {
  const { workoutId } = route.params;
  const { workouts, remove } = useWorkouts();
  const workout = workouts.find((w) => w.id === workoutId);

  useEffect(() => {
    if (!workout) navigation.goBack();
  }, [workout]);

  if (!workout) return null;

  const totalSets = workout.exercises?.reduce((a, ex) => a + (ex.sets?.length || 0), 0) || 0;
  const totalReps = workout.exercises?.reduce(
    (a, ex) => a + (ex.sets || []).reduce((b, s) => b + (Number(s.reps) || 0), 0),
    0
  ) || 0;
  const totalVolume = workout.exercises?.reduce(
    (a, ex) =>
      a + (ex.sets || []).reduce((b, s) => b + (Number(s.reps) || 0) * (Number(s.weight) || 0), 0),
    0
  ) || 0;

  const handleDelete = () => {
    Alert.alert(
      'Delete Workout',
      'Are you sure? This action cannot be undone.',
      [
        { text: 'Cancel', style: 'cancel' },
        {
          text: 'Delete',
          style: 'destructive',
          onPress: async () => {
            await remove(workoutId);
            navigation.goBack();
          },
        },
      ]
    );
  };

  return (
    <ScrollView
      style={styles.container}
      contentContainerStyle={styles.content}
      showsVerticalScrollIndicator={false}
    >
      {/* Header */}
      <View style={styles.header}>
        <View style={styles.badgeRow}>
          {workout.muscleGroup ? (
            <View style={styles.badge}>
              <Text style={styles.badgeText}>{workout.muscleGroup}</Text>
            </View>
          ) : null}
          {workout.duration ? (
            <View style={[styles.badge, styles.badgeGhost]}>
              <Text style={styles.badgeGhostText}>{workout.duration} min</Text>
            </View>
          ) : null}
        </View>
        <Text style={styles.workoutName}>{workout.name}</Text>
        <Text style={styles.workoutDate}>
          {new Date(workout.createdAt).toLocaleDateString('en-US', {
            weekday: 'long',
            year: 'numeric',
            month: 'long',
            day: 'numeric',
          })}
          {' · '}
          {new Date(workout.createdAt).toLocaleTimeString('en-US', {
            hour: '2-digit',
            minute: '2-digit',
          })}
        </Text>
      </View>

      {/* Stats */}
      <View style={styles.statsRow}>
        <View style={styles.statBlock}>
          <Text style={styles.statVal}>{workout.exercises?.length || 0}</Text>
          <Text style={styles.statLbl}>Exercises</Text>
        </View>
        <View style={styles.divider} />
        <View style={styles.statBlock}>
          <Text style={styles.statVal}>{totalSets}</Text>
          <Text style={styles.statLbl}>Sets</Text>
        </View>
        <View style={styles.divider} />
        <View style={styles.statBlock}>
          <Text style={styles.statVal}>{totalReps}</Text>
          <Text style={styles.statLbl}>Reps</Text>
        </View>
        <View style={styles.divider} />
        <View style={styles.statBlock}>
          <Text style={[styles.statVal, { fontSize: typography.sizes.lg }]}>
            {totalVolume >= 1000
              ? `${(totalVolume / 1000).toFixed(1)}k`
              : totalVolume}
          </Text>
          <Text style={styles.statLbl}>Vol kg</Text>
        </View>
      </View>

      {/* Notes */}
      {workout.notes ? (
        <View style={styles.notesCard}>
          <Text style={styles.notesLabel}>NOTES</Text>
          <Text style={styles.notesText}>{workout.notes}</Text>
        </View>
      ) : null}

      {/* Exercises */}
      {(workout.exercises || []).length > 0 && (
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>EXERCISES</Text>
          {workout.exercises.map((ex, i) => (
            <View key={i} style={styles.exerciseCard}>
              <View style={styles.exerciseHeader}>
                <View style={styles.exNumBadge}>
                  <Text style={styles.exNum}>{i + 1}</Text>
                </View>
                <Text style={styles.exName}>{ex.name || 'Exercise'}</Text>
                <Text style={styles.exSetCount}>{ex.sets?.length || 0} sets</Text>
              </View>

              {/* Set table */}
              <View style={styles.setTable}>
                <View style={styles.setTableHeader}>
                  <Text style={[styles.setCol, styles.setColHeader]}>SET</Text>
                  <Text style={[styles.setCol, styles.setColHeader, styles.setColNum]}>WEIGHT</Text>
                  <Text style={[styles.setCol, styles.setColHeader, styles.setColNum]}>REPS</Text>
                  <Text style={[styles.setCol, styles.setColHeader, styles.setColNum]}>VOL</Text>
                </View>
                {(ex.sets || []).map((s, j) => {
                  const vol = (Number(s.weight) || 0) * (Number(s.reps) || 0);
                  return (
                    <View
                      key={j}
                      style={[styles.setTableRow, j % 2 === 0 && styles.setTableRowAlt]}
                    >
                      <Text style={styles.setCol}>{j + 1}</Text>
                      <Text style={[styles.setCol, styles.setColNum]}>
                        {s.weight || '—'}
                        {s.weight ? ' kg' : ''}
                      </Text>
                      <Text style={[styles.setCol, styles.setColNum, { color: colors.accent }]}>
                        {s.reps || '—'}
                      </Text>
                      <Text style={[styles.setCol, styles.setColNum, { color: colors.textSecondary }]}>
                        {vol > 0 ? `${vol} kg` : '—'}
                      </Text>
                    </View>
                  );
                })}
              </View>
            </View>
          ))}
        </View>
      )}

      {/* Delete */}
      <TouchableOpacity style={styles.deleteBtn} onPress={handleDelete}>
        <Text style={styles.deleteBtnText}>Delete Workout</Text>
      </TouchableOpacity>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: colors.bg },
  content: { padding: spacing.base, paddingBottom: spacing.xxxl },

  header: { marginBottom: spacing.base },
  badgeRow: { flexDirection: 'row', gap: spacing.sm, marginBottom: spacing.sm },
  badge: {
    backgroundColor: colors.accentBg,
    borderRadius: radii.full,
    paddingHorizontal: spacing.md,
    paddingVertical: 4,
    borderWidth: 1,
    borderColor: colors.accent + '40',
  },
  badgeText: {
    color: colors.accent,
    fontSize: typography.sizes.xs,
    fontWeight: typography.weights.black,
    textTransform: 'uppercase',
    letterSpacing: 0.8,
  },
  badgeGhost: {
    backgroundColor: 'transparent',
    borderColor: colors.cardBorder,
  },
  badgeGhostText: {
    color: colors.textSecondary,
    fontSize: typography.sizes.xs,
    fontWeight: typography.weights.medium,
  },
  workoutName: {
    color: colors.textPrimary,
    fontSize: typography.sizes.xxl,
    fontWeight: typography.weights.black,
    letterSpacing: -0.8,
    marginBottom: 4,
  },
  workoutDate: {
    color: colors.textSecondary,
    fontSize: typography.sizes.sm,
  },

  statsRow: {
    flexDirection: 'row',
    backgroundColor: colors.card,
    borderRadius: radii.lg,
    borderWidth: 1,
    borderColor: colors.cardBorder,
    padding: spacing.base,
    marginBottom: spacing.base,
    alignItems: 'center',
  },
  statBlock: { flex: 1, alignItems: 'center' },
  statVal: {
    color: colors.textPrimary,
    fontSize: typography.sizes.xl,
    fontWeight: typography.weights.black,
    letterSpacing: -0.5,
  },
  statLbl: {
    color: colors.textSecondary,
    fontSize: 10,
    textTransform: 'uppercase',
    letterSpacing: 0.5,
    marginTop: 2,
    fontWeight: typography.weights.medium,
  },
  divider: {
    width: 1,
    height: 36,
    backgroundColor: colors.cardBorder,
  },

  notesCard: {
    backgroundColor: colors.card,
    borderRadius: radii.lg,
    padding: spacing.base,
    borderWidth: 1,
    borderColor: colors.cardBorder,
    marginBottom: spacing.base,
    borderLeftWidth: 3,
    borderLeftColor: colors.accent,
  },
  notesLabel: {
    color: colors.textSecondary,
    fontSize: 10,
    fontWeight: typography.weights.bold,
    letterSpacing: 1,
    marginBottom: 6,
  },
  notesText: {
    color: colors.textPrimary,
    fontSize: typography.sizes.base,
    lineHeight: 22,
  },

  section: { marginBottom: spacing.xl },
  sectionTitle: {
    color: colors.textSecondary,
    fontSize: typography.sizes.xs,
    fontWeight: typography.weights.bold,
    letterSpacing: 1.2,
    marginBottom: spacing.md,
  },

  exerciseCard: {
    backgroundColor: colors.card,
    borderRadius: radii.lg,
    borderWidth: 1,
    borderColor: colors.cardBorder,
    marginBottom: spacing.md,
    overflow: 'hidden',
  },
  exerciseHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    padding: spacing.md,
    gap: spacing.sm,
    borderBottomWidth: 1,
    borderBottomColor: colors.cardBorder,
  },
  exNumBadge: {
    width: 24,
    height: 24,
    borderRadius: radii.full,
    backgroundColor: colors.accentBg,
    alignItems: 'center',
    justifyContent: 'center',
  },
  exNum: {
    color: colors.accent,
    fontSize: typography.sizes.xs,
    fontWeight: typography.weights.black,
  },
  exName: {
    flex: 1,
    color: colors.textPrimary,
    fontSize: typography.sizes.base,
    fontWeight: typography.weights.bold,
  },
  exSetCount: {
    color: colors.textSecondary,
    fontSize: typography.sizes.sm,
  },

  setTable: { paddingHorizontal: spacing.md, paddingBottom: spacing.sm },
  setTableHeader: {
    flexDirection: 'row',
    paddingVertical: spacing.xs,
    borderBottomWidth: 1,
    borderBottomColor: colors.cardBorder,
  },
  setTableRow: {
    flexDirection: 'row',
    paddingVertical: spacing.xs + 2,
  },
  setTableRowAlt: { backgroundColor: colors.surface + '60' },
  setCol: {
    flex: 1,
    color: colors.textPrimary,
    fontSize: typography.sizes.sm,
    fontFamily: 'Courier New',
    fontWeight: typography.weights.medium,
  },
  setColHeader: {
    color: colors.textMuted,
    fontSize: 10,
    fontFamily: undefined,
    letterSpacing: 0.5,
    fontWeight: typography.weights.bold,
  },
  setColNum: { textAlign: 'right' },

  deleteBtn: {
    alignItems: 'center',
    paddingVertical: spacing.base,
    borderWidth: 1,
    borderColor: colors.red + '40',
    borderRadius: radii.md,
    marginTop: spacing.base,
  },
  deleteBtnText: {
    color: colors.red,
    fontSize: typography.sizes.base,
    fontWeight: typography.weights.bold,
  },
});
