import React, { useCallback, useRef, useEffect } from 'react';
import {
  View,
  Text,
  ScrollView,
  StyleSheet,
  Animated,
  TouchableOpacity,
  RefreshControl,
} from 'react-native';
import { useFocusEffect } from '@react-navigation/native';
import { colors, spacing, radii, typography } from '../theme/theme';
import { StatCard, WorkoutCard, SectionHeader, EmptyState, AnimatedBar } from '../components/UIComponents';
import { useWorkouts } from '../hooks/useWorkouts';
import { useProfile } from '../hooks/useWorkouts';
import {
  getWeeklyVolume,
  getLast7DaysActivity,
  getTotalVolume,
} from '../storage/workoutStorage';

export default function HomeScreen({ navigation }) {
  const { workouts, loading, reload, remove } = useWorkouts();
  const { profile } = useProfile();

  const headerOpacity = useRef(new Animated.Value(0)).current;
  const headerTranslate = useRef(new Animated.Value(-16)).current;

  useFocusEffect(
    useCallback(() => {
      reload();
    }, [reload])
  );

  useEffect(() => {
    Animated.parallel([
      Animated.timing(headerOpacity, { toValue: 1, duration: 500, useNativeDriver: true }),
      Animated.spring(headerTranslate, { toValue: 0, useNativeDriver: true }),
    ]).start();
  }, []);

  const weeklyCount = getWeeklyVolume(workouts);
  const activity = getLast7DaysActivity(workouts);
  const { sets, weight } = getTotalVolume(workouts);
  const weeklyGoal = profile?.weeklyGoal || 4;
  const weeklyProgress = Math.min(weeklyCount / weeklyGoal, 1);
  const maxActivity = Math.max(...activity.map((d) => d.count), 1);

  const recentWorkouts = workouts.slice(0, 5);

  const greeting = () => {
    const h = new Date().getHours();
    if (h < 12) return 'Morning';
    if (h < 18) return 'Afternoon';
    return 'Evening';
  };

  return (
    <ScrollView
      style={styles.container}
      contentContainerStyle={styles.content}
      showsVerticalScrollIndicator={false}
      refreshControl={
        <RefreshControl
          refreshing={loading}
          onRefresh={reload}
          tintColor={colors.accent}
        />
      }
    >
      {/* Header */}
      <Animated.View
        style={[
          styles.header,
          { opacity: headerOpacity, transform: [{ translateY: headerTranslate }] },
        ]}
      >
        <View>
          <Text style={styles.greeting}>{greeting()},</Text>
          <Text style={styles.name}>{profile?.name || 'Athlete'}</Text>
        </View>
        <TouchableOpacity
          style={styles.addBtn}
          onPress={() => navigation.navigate('LogWorkout')}
        >
          <Text style={styles.addBtnText}>+ LOG</Text>
        </TouchableOpacity>
      </Animated.View>

      {/* Weekly goal ring */}
      <View style={styles.goalCard}>
        <View style={styles.goalLeft}>
          <Text style={styles.goalLabel}>THIS WEEK</Text>
          <Text style={styles.goalCount}>
            {weeklyCount}
            <Text style={styles.goalDivider}> / {weeklyGoal}</Text>
          </Text>
          <Text style={styles.goalSub}>workouts</Text>
          <View style={styles.goalBar}>
            <View style={[styles.goalBarFill, { width: `${weeklyProgress * 100}%` }]} />
          </View>
        </View>
        <View style={styles.activityMini}>
          {activity.map((day, i) => (
            <View key={i} style={styles.activityCol}>
              <AnimatedBar
                value={day.count}
                maxValue={maxActivity}
                color={day.isToday ? colors.accent : colors.accentDim + '80'}
                delay={i * 60}
                height={48}
              />
              <Text style={[styles.activityLabel, day.isToday && { color: colors.accent }]}>
                {day.label}
              </Text>
            </View>
          ))}
        </View>
      </View>

      {/* Stats row */}
      <View style={styles.statsRow}>
        <StatCard label="Total Sessions" value={workouts.length} accent />
        <View style={{ width: spacing.sm }} />
        <StatCard label="Total Sets" value={sets} />
        <View style={{ width: spacing.sm }} />
        <StatCard label="Vol (kg)" value={weight >= 1000 ? `${(weight / 1000).toFixed(1)}k` : weight} />
      </View>

      {/* Recent workouts */}
      <View style={styles.section}>
        <View style={styles.sectionRow}>
          <SectionHeader title="Recent" />
          {workouts.length > 5 && (
            <TouchableOpacity onPress={() => navigation.navigate('History')}>
              <Text style={styles.seeAll}>See all →</Text>
            </TouchableOpacity>
          )}
        </View>

        {recentWorkouts.length === 0 ? (
          <EmptyState
            icon="🏋️"
            title="No workouts yet"
            subtitle="Tap LOG to record your first session"
          />
        ) : (
          recentWorkouts.map((w) => (
            <WorkoutCard
              key={w.id}
              workout={w}
              onPress={() => navigation.navigate('WorkoutDetail', { workoutId: w.id })}
              onDelete={remove}
            />
          ))
        )}
      </View>
    </ScrollView>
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
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: spacing.xl,
    paddingTop: spacing.sm,
  },
  greeting: {
    color: colors.textSecondary,
    fontSize: typography.sizes.base,
    fontWeight: typography.weights.medium,
  },
  name: {
    color: colors.textPrimary,
    fontSize: typography.sizes.xxl,
    fontWeight: typography.weights.black,
    letterSpacing: -1,
  },
  addBtn: {
    backgroundColor: colors.accent,
    paddingHorizontal: spacing.base,
    paddingVertical: spacing.sm,
    borderRadius: radii.md,
  },
  addBtnText: {
    color: colors.bg,
    fontSize: typography.sizes.sm,
    fontWeight: typography.weights.black,
    letterSpacing: 1,
  },

  // Goal card
  goalCard: {
    backgroundColor: colors.card,
    borderRadius: radii.xl,
    padding: spacing.base,
    borderWidth: 1,
    borderColor: colors.cardBorder,
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: spacing.base,
    gap: spacing.base,
  },
  goalLeft: {
    flex: 1,
  },
  goalLabel: {
    color: colors.textSecondary,
    fontSize: typography.sizes.xs,
    fontWeight: typography.weights.bold,
    letterSpacing: 1,
    textTransform: 'uppercase',
    marginBottom: 4,
  },
  goalCount: {
    color: colors.accent,
    fontSize: typography.sizes.display,
    fontWeight: typography.weights.black,
    lineHeight: typography.sizes.display,
    letterSpacing: -2,
  },
  goalDivider: {
    color: colors.textSecondary,
    fontSize: typography.sizes.xl,
    fontWeight: typography.weights.regular,
  },
  goalSub: {
    color: colors.textSecondary,
    fontSize: typography.sizes.sm,
    marginBottom: spacing.sm,
  },
  goalBar: {
    height: 4,
    backgroundColor: colors.surface,
    borderRadius: radii.full,
    overflow: 'hidden',
  },
  goalBarFill: {
    height: '100%',
    backgroundColor: colors.accent,
    borderRadius: radii.full,
  },

  // Activity mini chart
  activityMini: {
    flexDirection: 'row',
    alignItems: 'flex-end',
    gap: 4,
    flex: 1,
    justifyContent: 'flex-end',
  },
  activityCol: {
    alignItems: 'center',
    gap: 4,
    flex: 1,
  },
  activityLabel: {
    color: colors.textMuted,
    fontSize: 9,
    fontWeight: typography.weights.medium,
    letterSpacing: 0.3,
  },

  // Stats
  statsRow: {
    flexDirection: 'row',
    marginBottom: spacing.base,
  },

  // Section
  section: {
    marginTop: spacing.sm,
  },
  sectionRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-end',
    marginBottom: spacing.base,
  },
  seeAll: {
    color: colors.accent,
    fontSize: typography.sizes.sm,
    fontWeight: typography.weights.bold,
  },
});
