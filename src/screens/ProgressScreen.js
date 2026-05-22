import React, { useCallback, useEffect, useRef, useState } from 'react';
import {
  View,
  Text,
  ScrollView,
  StyleSheet,
  Animated,
  Dimensions,
  TouchableOpacity,
} from 'react-native';
import { useFocusEffect } from '@react-navigation/native';
import { colors, spacing, radii, typography } from '../theme/theme';
import { useWorkouts } from '../hooks/useWorkouts';
import {
  getLast8WeeksVolume,
  getMuscleGroupStats,
  getTotalVolume,
  getLast7DaysActivity,
} from '../storage/workoutStorage';
import { SectionHeader, EmptyState } from '../components/UIComponents';

const SCREEN_W = Dimensions.get('window').width;
const CHART_H = 160;

// ─── WeeklyBarchart ───────────────────────────────────────────────────────────

function WeeklyBarChart({ data }) {
  const maxVal = Math.max(...data.map((d) => d.count), 1);
  const anims = useRef(data.map(() => new Animated.Value(0))).current;

  useEffect(() => {
    // Reset all
    anims.forEach((a) => a.setValue(0));
    // Staggered entry
    Animated.stagger(
      60,
      data.map((d, i) =>
        Animated.spring(anims[i], {
          toValue: d.count / maxVal,
          useNativeDriver: false,
          friction: 6,
          tension: 80,
        })
      )
    ).start();
  }, [data.map((d) => d.count).join(',')]);

  return (
    <View style={chartStyles.container}>
      {/* Y-axis grid lines */}
      {[0.25, 0.5, 0.75, 1].map((pct) => (
        <View
          key={pct}
          style={[
            chartStyles.gridLine,
            { bottom: pct * CHART_H },
          ]}
        />
      ))}

      {/* Bars */}
      <View style={chartStyles.barsRow}>
        {data.map((d, i) => {
          const barH = anims[i].interpolate({
            inputRange: [0, 1],
            outputRange: [0, CHART_H],
          });
          const isLast = i === data.length - 1;

          return (
            <View key={i} style={chartStyles.barCol}>
              <View style={{ height: CHART_H, justifyContent: 'flex-end' }}>
                {d.count > 0 && (
                  <Animated.View
                    style={[
                      chartStyles.barValue,
                      { opacity: anims[i] },
                    ]}
                  >
                    <Text style={chartStyles.barValueText}>{d.count}</Text>
                  </Animated.View>
                )}
                <Animated.View
                  style={[
                    chartStyles.bar,
                    {
                      height: barH,
                      backgroundColor: isLast ? colors.accent : colors.accent + '70',
                    },
                  ]}
                />
              </View>
              <Text style={[chartStyles.barLabel, isLast && { color: colors.accent }]}>
                {d.label}
              </Text>
            </View>
          );
        })}
      </View>
    </View>
  );
}

const chartStyles = StyleSheet.create({
  container: {
    height: CHART_H + 48,
    position: 'relative',
    paddingBottom: 28,
  },
  gridLine: {
    position: 'absolute',
    left: 0,
    right: 0,
    height: 1,
    backgroundColor: colors.cardBorder,
  },
  barsRow: {
    flexDirection: 'row',
    alignItems: 'flex-end',
    height: CHART_H,
    gap: 6,
    position: 'absolute',
    bottom: 28,
    left: 0,
    right: 0,
  },
  barCol: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'flex-end',
    height: CHART_H + 24,
  },
  bar: {
    width: '70%',
    borderRadius: radii.sm,
    minHeight: 2,
  },
  barLabel: {
    color: colors.textMuted,
    fontSize: 9,
    fontWeight: typography.weights.bold,
    textAlign: 'center',
    marginTop: 4,
    letterSpacing: 0.3,
    position: 'absolute',
    bottom: 0,
  },
  barValue: {
    position: 'absolute',
    top: -18,
    alignSelf: 'center',
  },
  barValueText: {
    color: colors.accent,
    fontSize: 10,
    fontWeight: typography.weights.black,
  },
});

// ─── MuscleGroupChart ─────────────────────────────────────────────────────────

function MuscleGroupChart({ data }) {
  const maxVal = Math.max(...data.map((d) => d.count), 1);
  const total = data.reduce((a, b) => a + b.count, 0);
  const COLORS = [colors.accent, colors.blue, colors.orange, '#FF4A9E', '#9B59B6', '#2ECC71', '#F39C12', '#E74C3C'];

  const anims = useRef(data.map(() => new Animated.Value(0))).current;

  useEffect(() => {
    anims.forEach((a) => a.setValue(0));
    Animated.stagger(
      80,
      data.map((d, i) =>
        Animated.timing(anims[i], {
          toValue: 1,
          duration: 600,
          delay: 0,
          useNativeDriver: false,
        })
      )
    ).start();
  }, [data.map((d) => d.count).join(',')]);

  return (
    <View>
      {data.map((d, i) => {
        const pct = d.count / maxVal;
        const width = anims[i].interpolate({
          inputRange: [0, 1],
          outputRange: ['0%', `${pct * 100}%`],
        });
        const shareLabel = `${Math.round((d.count / total) * 100)}%`;

        return (
          <View key={d.name} style={mgStyles.row}>
            <Text style={mgStyles.label}>{d.name}</Text>
            <View style={mgStyles.track}>
              <Animated.View
                style={[
                  mgStyles.fill,
                  { width, backgroundColor: COLORS[i % COLORS.length] },
                ]}
              />
            </View>
            <Text style={mgStyles.value}>{d.count}</Text>
            <Text style={mgStyles.share}>{shareLabel}</Text>
          </View>
        );
      })}
    </View>
  );
}

const mgStyles = StyleSheet.create({
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: spacing.sm,
    gap: spacing.sm,
  },
  label: {
    color: colors.textSecondary,
    fontSize: typography.sizes.sm,
    fontWeight: typography.weights.medium,
    width: 80,
  },
  track: {
    flex: 1,
    height: 8,
    backgroundColor: colors.surface,
    borderRadius: radii.full,
    overflow: 'hidden',
  },
  fill: {
    height: '100%',
    borderRadius: radii.full,
  },
  value: {
    color: colors.textPrimary,
    fontSize: typography.sizes.sm,
    fontWeight: typography.weights.black,
    width: 24,
    textAlign: 'right',
    fontFamily: 'Courier New',
  },
  share: {
    color: colors.textMuted,
    fontSize: typography.sizes.xs,
    width: 30,
    textAlign: 'right',
    fontFamily: 'Courier New',
  },
});

// ─── Main Screen ──────────────────────────────────────────────────────────────

const RANGE_OPTIONS = ['4W', '8W', 'ALL'];

export default function ProgressScreen() {
  const { workouts, loading, reload } = useWorkouts();
  const [range, setRange] = useState('8W');

  useFocusEffect(
    useCallback(() => {
      reload();
    }, [reload])
  );

  const weeklyData = getLast8WeeksVolume(workouts);
  const muscleStats = getMuscleGroupStats(workouts);
  const { sets, reps, weight } = getTotalVolume(workouts);
  const activity = getLast7DaysActivity(workouts);

  // Streak calc
  let streak = 0;
  const sortedByDate = [...workouts].sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt));
  const seenDays = new Set();
  for (const w of sortedByDate) {
    const ds = new Date(w.createdAt).toDateString();
    seenDays.add(ds);
  }
  let cursor = new Date();
  while (true) {
    if (seenDays.has(cursor.toDateString())) {
      streak++;
      cursor.setDate(cursor.getDate() - 1);
    } else {
      // check yesterday if today not logged
      if (streak === 0) {
        cursor.setDate(cursor.getDate() - 1);
        if (seenDays.has(cursor.toDateString())) {
          streak++;
          cursor.setDate(cursor.getDate() - 1);
          continue;
        }
      }
      break;
    }
  }

  const best = getMuscleGroupStats(workouts)[0];

  if (workouts.length === 0) {
    return (
      <View style={{ flex: 1, backgroundColor: colors.bg }}>
        <EmptyState
          icon="📈"
          title="No data yet"
          subtitle="Log some workouts to see your progress charts here"
        />
      </View>
    );
  }

  return (
    <ScrollView
      style={styles.container}
      contentContainerStyle={styles.content}
      showsVerticalScrollIndicator={false}
    >
      {/* Hero stats */}
      <View style={styles.heroRow}>
        <View style={styles.heroCard}>
          <Text style={styles.heroNum}>{workouts.length}</Text>
          <Text style={styles.heroLabel}>Total Sessions</Text>
        </View>
        <View style={[styles.heroCard, styles.heroCardAccent]}>
          <Text style={[styles.heroNum, { color: colors.accent }]}>{streak}</Text>
          <Text style={styles.heroLabel}>Day Streak 🔥</Text>
        </View>
        <View style={styles.heroCard}>
          <Text style={styles.heroNum}>
            {weight >= 1000 ? `${(weight / 1000).toFixed(0)}k` : weight}
          </Text>
          <Text style={styles.heroLabel}>Total Vol (kg)</Text>
        </View>
      </View>

      {/* Weekly chart */}
      <View style={styles.card}>
        <View style={styles.cardHeaderRow}>
          <SectionHeader title="Weekly Volume" subtitle="Workouts per week" />
        </View>
        <WeeklyBarChart data={weeklyData} />
      </View>

      {/* Muscle breakdown */}
      {muscleStats.length > 0 && (
        <View style={styles.card}>
          <SectionHeader
            title="Muscle Groups"
            subtitle={`${muscleStats.length} groups trained`}
          />
          <MuscleGroupChart data={muscleStats} />
        </View>
      )}

      {/* Totals */}
      <View style={styles.card}>
        <SectionHeader title="All-Time Totals" />
        <View style={styles.totalsGrid}>
          <View style={styles.totalItem}>
            <Text style={styles.totalNum}>{sets.toLocaleString()}</Text>
            <Text style={styles.totalLabel}>Sets</Text>
          </View>
          <View style={styles.totalItem}>
            <Text style={styles.totalNum}>{reps.toLocaleString()}</Text>
            <Text style={styles.totalLabel}>Reps</Text>
          </View>
          <View style={styles.totalItem}>
            <Text style={styles.totalNum}>
              {weight >= 1000 ? `${(weight / 1000).toFixed(1)}k` : weight}
            </Text>
            <Text style={styles.totalLabel}>kg Volume</Text>
          </View>
          <View style={styles.totalItem}>
            <Text style={[styles.totalNum, { color: colors.accent }]}>
              {best?.name || '—'}
            </Text>
            <Text style={styles.totalLabel}>Top Group</Text>
          </View>
        </View>
      </View>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: colors.bg },
  content: { padding: spacing.base, paddingBottom: spacing.xxxl },

  heroRow: {
    flexDirection: 'row',
    gap: spacing.sm,
    marginBottom: spacing.base,
  },
  heroCard: {
    flex: 1,
    backgroundColor: colors.card,
    borderRadius: radii.lg,
    padding: spacing.md,
    alignItems: 'center',
    borderWidth: 1,
    borderColor: colors.cardBorder,
  },
  heroCardAccent: {
    backgroundColor: colors.accentBg,
    borderColor: colors.accent + '50',
  },
  heroNum: {
    color: colors.textPrimary,
    fontSize: typography.sizes.xxl,
    fontWeight: typography.weights.black,
    letterSpacing: -1,
  },
  heroLabel: {
    color: colors.textSecondary,
    fontSize: 10,
    fontWeight: typography.weights.medium,
    textTransform: 'uppercase',
    letterSpacing: 0.5,
    marginTop: 2,
    textAlign: 'center',
  },

  card: {
    backgroundColor: colors.card,
    borderRadius: radii.xl,
    padding: spacing.base,
    borderWidth: 1,
    borderColor: colors.cardBorder,
    marginBottom: spacing.base,
  },
  cardHeaderRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
  },

  rangeSelector: {
    flexDirection: 'row',
    backgroundColor: colors.surface,
    borderRadius: radii.md,
    padding: 2,
    gap: 2,
  },
  rangeBtn: {
    paddingHorizontal: spacing.sm,
    paddingVertical: 4,
    borderRadius: radii.sm,
  },
  rangeBtnActive: {
    backgroundColor: colors.accent,
  },
  rangeBtnText: {
    color: colors.textSecondary,
    fontSize: typography.sizes.xs,
    fontWeight: typography.weights.bold,
  },
  rangeBtnTextActive: {
    color: colors.bg,
  },

  totalsGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: spacing.sm,
    marginTop: spacing.sm,
  },
  totalItem: {
    flex: 1,
    minWidth: '40%',
    backgroundColor: colors.surface,
    borderRadius: radii.md,
    padding: spacing.md,
    borderWidth: 1,
    borderColor: colors.cardBorder,
    alignItems: 'center',
  },
  totalNum: {
    color: colors.textPrimary,
    fontSize: typography.sizes.xl,
    fontWeight: typography.weights.black,
    letterSpacing: -0.5,
    fontFamily: 'Courier New',
  },
  totalLabel: {
    color: colors.textSecondary,
    fontSize: 10,
    textTransform: 'uppercase',
    letterSpacing: 0.5,
    marginTop: 3,
    fontWeight: typography.weights.medium,
  },
});
