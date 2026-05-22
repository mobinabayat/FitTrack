import React, { useRef, useEffect } from 'react';
import {
  View,
  Text,
  TouchableOpacity,
  Animated,
  StyleSheet,
  Pressable,
} from 'react-native';
import { colors, spacing, radii, typography } from '../theme/theme';

// ─── StatCard ─────────────────────────────────────────────────────────────────

export function StatCard({ label, value, unit, accent = false }) {
  return (
    <View style={[styles.statCard, accent && styles.statCardAccent]}>
      <Text style={[styles.statValue, accent && styles.statValueAccent]}>
        {value}
        {unit && <Text style={styles.statUnit}> {unit}</Text>}
      </Text>
      <Text style={styles.statLabel}>{label}</Text>
    </View>
  );
}

// ─── AnimatedBar ──────────────────────────────────────────────────────────────

export function AnimatedBar({ value, maxValue, color, delay = 0, height = 120 }) {
  const anim = useRef(new Animated.Value(0)).current;
  const pct = maxValue > 0 ? value / maxValue : 0;

  useEffect(() => {
    Animated.timing(anim, {
      toValue: pct,
      duration: 700,
      delay,
      useNativeDriver: false,
    }).start();
  }, [value, maxValue]);

  const barHeight = anim.interpolate({
    inputRange: [0, 1],
    outputRange: [0, height],
  });

  return (
    <View style={[styles.barTrack, { height }]}>
      <Animated.View
        style={[
          styles.barFill,
          { height: barHeight, backgroundColor: color || colors.accent },
        ]}
      />
    </View>
  );
}

// ─── WorkoutCard ──────────────────────────────────────────────────────────────

export function WorkoutCard({ workout, onPress, onDelete }) {
  const scaleAnim = useRef(new Animated.Value(1)).current;

  const handlePressIn = () =>
    Animated.spring(scaleAnim, { toValue: 0.97, useNativeDriver: true }).start();
  const handlePressOut = () =>
    Animated.spring(scaleAnim, { toValue: 1, useNativeDriver: true }).start();

  const exerciseCount = workout.exercises?.length || 0;
  const totalSets = workout.exercises?.reduce((acc, ex) => acc + (ex.sets?.length || 0), 0) || 0;

  const dateStr = new Date(workout.createdAt).toLocaleDateString('en-US', {
    weekday: 'short',
    month: 'short',
    day: 'numeric',
  });

  const timeStr = new Date(workout.createdAt).toLocaleTimeString('en-US', {
    hour: '2-digit',
    minute: '2-digit',
  });

  return (
    <Animated.View style={{ transform: [{ scale: scaleAnim }] }}>
      <Pressable
        style={styles.workoutCard}
        onPress={onPress}
        onPressIn={handlePressIn}
        onPressOut={handlePressOut}
      >
        <View style={styles.workoutCardHeader}>
          <View style={styles.muscleGroupBadge}>
            <Text style={styles.muscleGroupText}>{workout.muscleGroup || 'General'}</Text>
          </View>
          <View style={styles.workoutCardMeta}>
            <Text style={styles.workoutCardDate}>{dateStr}</Text>
            <Text style={styles.workoutCardTime}>{timeStr}</Text>
          </View>
        </View>

        <Text style={styles.workoutCardName} numberOfLines={1}>
          {workout.name || 'Workout'}
        </Text>

        {workout.notes ? (
          <Text style={styles.workoutNotes} numberOfLines={2}>
            {workout.notes}
          </Text>
        ) : null}

        <View style={styles.workoutCardFooter}>
          <Text style={styles.workoutStat}>
            <Text style={styles.workoutStatNum}>{exerciseCount}</Text> exercises
          </Text>
          <View style={styles.dot} />
          <Text style={styles.workoutStat}>
            <Text style={styles.workoutStatNum}>{totalSets}</Text> sets
          </Text>
          {workout.duration ? (
            <>
              <View style={styles.dot} />
              <Text style={styles.workoutStat}>
                <Text style={styles.workoutStatNum}>{workout.duration}</Text> min
              </Text>
            </>
          ) : null}
        </View>

        {onDelete && (
          <TouchableOpacity style={styles.deleteBtn} onPress={() => onDelete(workout.id)}>
            <Text style={styles.deleteBtnText}>✕</Text>
          </TouchableOpacity>
        )}
      </Pressable>
    </Animated.View>
  );
}

// ─── SectionHeader ────────────────────────────────────────────────────────────

export function SectionHeader({ title, subtitle }) {
  return (
    <View style={styles.sectionHeader}>
      <Text style={styles.sectionTitle}>{title}</Text>
      {subtitle ? <Text style={styles.sectionSubtitle}>{subtitle}</Text> : null}
    </View>
  );
}

// ─── PrimaryButton ────────────────────────────────────────────────────────────

export function PrimaryButton({ title, onPress, disabled, style }) {
  const scale = useRef(new Animated.Value(1)).current;

  const handlePressIn = () =>
    Animated.spring(scale, { toValue: 0.96, useNativeDriver: true }).start();
  const handlePressOut = () =>
    Animated.spring(scale, { toValue: 1, useNativeDriver: true }).start();

  return (
    <Animated.View style={[{ transform: [{ scale }] }, style]}>
      <Pressable
        style={[styles.primaryBtn, disabled && styles.primaryBtnDisabled]}
        onPress={onPress}
        onPressIn={handlePressIn}
        onPressOut={handlePressOut}
        disabled={disabled}
      >
        <Text style={[styles.primaryBtnText, disabled && styles.primaryBtnTextDisabled]}>
          {title}
        </Text>
      </Pressable>
    </Animated.View>
  );
}

// ─── Chip ─────────────────────────────────────────────────────────────────────

export function Chip({ label, selected, onPress }) {
  return (
    <Pressable
      style={[styles.chip, selected && styles.chipSelected]}
      onPress={onPress}
    >
      <Text style={[styles.chipText, selected && styles.chipTextSelected]}>{label}</Text>
    </Pressable>
  );
}

// ─── EmptyState ───────────────────────────────────────────────────────────────

export function EmptyState({ icon, title, subtitle }) {
  return (
    <View style={styles.emptyState}>
      <Text style={styles.emptyIcon}>{icon}</Text>
      <Text style={styles.emptyTitle}>{title}</Text>
      {subtitle ? <Text style={styles.emptySubtitle}>{subtitle}</Text> : null}
    </View>
  );
}

// ─── Styles ───────────────────────────────────────────────────────────────────

const styles = StyleSheet.create({
  // StatCard
  statCard: {
    flex: 1,
    backgroundColor: colors.card,
    borderRadius: radii.lg,
    padding: spacing.base,
    borderWidth: 1,
    borderColor: colors.cardBorder,
    alignItems: 'center',
    minWidth: 80,
  },
  statCardAccent: {
    backgroundColor: colors.accentBg,
    borderColor: colors.accent,
  },
  statValue: {
    fontSize: typography.sizes.xl,
    fontWeight: typography.weights.black,
    color: colors.textPrimary,
    letterSpacing: -0.5,
  },
  statValueAccent: {
    color: colors.accent,
  },
  statUnit: {
    fontSize: typography.sizes.sm,
    fontWeight: typography.weights.regular,
    color: colors.textSecondary,
  },
  statLabel: {
    marginTop: 2,
    fontSize: typography.sizes.xs,
    color: colors.textSecondary,
    textTransform: 'uppercase',
    letterSpacing: 0.8,
    fontWeight: typography.weights.medium,
  },

  // AnimatedBar
  barTrack: {
    width: '100%',
    backgroundColor: colors.surface,
    borderRadius: radii.sm,
    overflow: 'hidden',
    justifyContent: 'flex-end',
  },
  barFill: {
    width: '100%',
    borderRadius: radii.sm,
  },

  // WorkoutCard
  workoutCard: {
    backgroundColor: colors.card,
    borderRadius: radii.lg,
    padding: spacing.base,
    marginBottom: spacing.md,
    borderWidth: 1,
    borderColor: colors.cardBorder,
    position: 'relative',
  },
  workoutCardHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: spacing.sm,
  },
  muscleGroupBadge: {
    backgroundColor: colors.accentBg,
    borderRadius: radii.full,
    paddingHorizontal: spacing.sm,
    paddingVertical: 3,
    borderWidth: 1,
    borderColor: colors.accent + '40',
  },
  muscleGroupText: {
    color: colors.accent,
    fontSize: typography.sizes.xs,
    fontWeight: typography.weights.bold,
    textTransform: 'uppercase',
    letterSpacing: 0.8,
  },
  workoutCardMeta: {
    alignItems: 'flex-end',
  },
  workoutCardDate: {
    color: colors.textSecondary,
    fontSize: typography.sizes.xs,
    fontWeight: typography.weights.medium,
  },
  workoutCardTime: {
    color: colors.textMuted,
    fontSize: 10,
  },
  workoutCardName: {
    color: colors.textPrimary,
    fontSize: typography.sizes.md,
    fontWeight: typography.weights.bold,
    marginBottom: spacing.xs,
    letterSpacing: -0.2,
  },
  workoutNotes: {
    color: colors.textSecondary,
    fontSize: typography.sizes.sm,
    marginBottom: spacing.sm,
    lineHeight: 18,
  },
  workoutCardFooter: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.sm,
    marginTop: spacing.xs,
  },
  workoutStat: {
    color: colors.textSecondary,
    fontSize: typography.sizes.sm,
  },
  workoutStatNum: {
    color: colors.textPrimary,
    fontWeight: typography.weights.bold,
  },
  dot: {
    width: 3,
    height: 3,
    borderRadius: 2,
    backgroundColor: colors.textMuted,
  },
  deleteBtn: {
    position: 'absolute',
    top: spacing.sm,
    right: spacing.sm,
    width: 28,
    height: 28,
    borderRadius: radii.full,
    backgroundColor: colors.surface,
    alignItems: 'center',
    justifyContent: 'center',
  },
  deleteBtnText: {
    color: colors.textSecondary,
    fontSize: 12,
    fontWeight: typography.weights.bold,
  },

  // SectionHeader
  sectionHeader: {
    marginBottom: spacing.base,
  },
  sectionTitle: {
    fontSize: typography.sizes.lg,
    fontWeight: typography.weights.black,
    color: colors.textPrimary,
    letterSpacing: -0.3,
    textTransform: 'uppercase',
  },
  sectionSubtitle: {
    color: colors.textSecondary,
    fontSize: typography.sizes.sm,
    marginTop: 2,
  },

  // PrimaryButton
  primaryBtn: {
    backgroundColor: colors.accent,
    borderRadius: radii.md,
    paddingVertical: spacing.base,
    alignItems: 'center',
    justifyContent: 'center',
  },
  primaryBtnDisabled: {
    backgroundColor: colors.cardBorder,
  },
  primaryBtnText: {
    color: colors.bg,
    fontSize: typography.sizes.base,
    fontWeight: typography.weights.black,
    letterSpacing: 0.5,
    textTransform: 'uppercase',
  },
  primaryBtnTextDisabled: {
    color: colors.textMuted,
  },

  // Chip
  chip: {
    paddingHorizontal: spacing.md,
    paddingVertical: spacing.xs,
    borderRadius: radii.full,
    backgroundColor: colors.surface,
    borderWidth: 1,
    borderColor: colors.cardBorder,
    marginRight: spacing.sm,
    marginBottom: spacing.sm,
  },
  chipSelected: {
    backgroundColor: colors.accentBg,
    borderColor: colors.accent,
  },
  chipText: {
    color: colors.textSecondary,
    fontSize: typography.sizes.sm,
    fontWeight: typography.weights.medium,
  },
  chipTextSelected: {
    color: colors.accent,
    fontWeight: typography.weights.bold,
  },

  // EmptyState
  emptyState: {
    alignItems: 'center',
    paddingVertical: spacing.xxxl,
    paddingHorizontal: spacing.xxl,
  },
  emptyIcon: {
    fontSize: 48,
    marginBottom: spacing.base,
  },
  emptyTitle: {
    color: colors.textPrimary,
    fontSize: typography.sizes.lg,
    fontWeight: typography.weights.bold,
    textAlign: 'center',
    marginBottom: spacing.sm,
  },
  emptySubtitle: {
    color: colors.textSecondary,
    fontSize: typography.sizes.base,
    textAlign: 'center',
    lineHeight: 22,
  },
});
