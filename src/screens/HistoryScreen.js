import React, { useState, useCallback } from 'react';
import {
  View,
  Text,
  ScrollView,
  StyleSheet,
  TextInput,
  TouchableOpacity,
} from 'react-native';
import { useFocusEffect } from '@react-navigation/native';
import { colors, spacing, radii, typography, MUSCLE_GROUPS } from '../theme/theme';
import { WorkoutCard, EmptyState } from '../components/UIComponents';
import { useWorkouts } from '../hooks/useWorkouts';

export default function HistoryScreen({ navigation }) {
  const { workouts, reload, remove } = useWorkouts();
  const [search, setSearch] = useState('');
  const [filterGroup, setFilterGroup] = useState('');

  useFocusEffect(
    useCallback(() => {
      reload();
    }, [reload])
  );

  const filtered = workouts.filter((w) => {
    const matchesSearch =
      !search ||
      w.name?.toLowerCase().includes(search.toLowerCase()) ||
      w.muscleGroup?.toLowerCase().includes(search.toLowerCase()) ||
      w.notes?.toLowerCase().includes(search.toLowerCase()) ||
      (w.exercises || []).some((ex) =>
        ex.name?.toLowerCase().includes(search.toLowerCase())
      );
    const matchesGroup = !filterGroup || w.muscleGroup === filterGroup;
    return matchesSearch && matchesGroup;
  });

  // Group by month
  const grouped = {};
  filtered.forEach((w) => {
    const d = new Date(w.createdAt);
    const key = d.toLocaleDateString('en-US', { month: 'long', year: 'numeric' });
    if (!grouped[key]) grouped[key] = [];
    grouped[key].push(w);
  });

  return (
    <View style={styles.container}>
      {/* Search bar */}
      <View style={styles.searchBar}>
        <Text style={styles.searchIcon}>🔍</Text>
        <TextInput
          style={styles.searchInput}
          value={search}
          onChangeText={setSearch}
          placeholder="Search workouts, exercises..."
          placeholderTextColor={colors.textMuted}
          returnKeyType="search"
        />
        {search ? (
          <TouchableOpacity onPress={() => setSearch('')}>
            <Text style={styles.clearSearch}>✕</Text>
          </TouchableOpacity>
        ) : null}
      </View>

      {/* Muscle group filter chips */}
      <ScrollView
        horizontal
        showsHorizontalScrollIndicator={false}
        style={styles.filterRow}
        contentContainerStyle={styles.filterContent}
      >
        <TouchableOpacity
          style={[styles.filterChip, !filterGroup && styles.filterChipActive]}
          onPress={() => setFilterGroup('')}
        >
          <Text style={[styles.filterChipText, !filterGroup && styles.filterChipTextActive]}>
            All
          </Text>
        </TouchableOpacity>
        {MUSCLE_GROUPS.map((mg) => (
          <TouchableOpacity
            key={mg}
            style={[styles.filterChip, filterGroup === mg && styles.filterChipActive]}
            onPress={() => setFilterGroup(filterGroup === mg ? '' : mg)}
          >
            <Text
              style={[
                styles.filterChipText,
                filterGroup === mg && styles.filterChipTextActive,
              ]}
            >
              {mg}
            </Text>
          </TouchableOpacity>
        ))}
      </ScrollView>

      {/* Results count */}
      <View style={styles.resultsBar}>
        <Text style={styles.resultsText}>
          {filtered.length} workout{filtered.length !== 1 ? 's' : ''}
          {search || filterGroup ? ' found' : ' total'}
        </Text>
      </View>

      <ScrollView
        style={styles.list}
        contentContainerStyle={styles.listContent}
        showsVerticalScrollIndicator={false}
      >
        {filtered.length === 0 ? (
          <EmptyState
            icon="🔎"
            title="No results"
            subtitle={
              search
                ? `No workouts match "${search}"`
                : 'No workouts logged yet'
            }
          />
        ) : (
          Object.entries(grouped).map(([month, items]) => (
            <View key={month}>
              <View style={styles.monthHeader}>
                <Text style={styles.monthLabel}>{month}</Text>
                <Text style={styles.monthCount}>{items.length}</Text>
              </View>
              {items.map((w) => (
                <WorkoutCard
                  key={w.id}
                  workout={w}
                  onPress={() =>
                    navigation.navigate('WorkoutDetail', { workoutId: w.id })
                  }
                  onDelete={remove}
                />
              ))}
            </View>
          ))
        )}
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: colors.bg },

  searchBar: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: colors.card,
    marginHorizontal: spacing.base,
    marginTop: spacing.base,
    borderRadius: radii.lg,
    borderWidth: 1,
    borderColor: colors.cardBorder,
    paddingHorizontal: spacing.md,
    gap: spacing.sm,
  },
  searchIcon: { fontSize: 14 },
  searchInput: {
    flex: 1,
    color: colors.textPrimary,
    fontSize: typography.sizes.base,
    paddingVertical: spacing.md,
    fontWeight: typography.weights.medium,
  },
  clearSearch: {
    color: colors.textMuted,
    fontSize: 13,
    fontWeight: typography.weights.bold,
    padding: spacing.xs,
  },

  filterRow: {
    marginTop: spacing.sm,
    maxHeight: 44,
  },
  filterContent: {
    paddingHorizontal: spacing.base,
    gap: spacing.sm,
    alignItems: 'center',
  },
  filterChip: {
    paddingHorizontal: spacing.md,
    paddingVertical: spacing.xs,
    borderRadius: radii.full,
    backgroundColor: colors.surface,
    borderWidth: 1,
    borderColor: colors.cardBorder,
  },
  filterChipActive: {
    backgroundColor: colors.accentBg,
    borderColor: colors.accent,
  },
  filterChipText: {
    color: colors.textSecondary,
    fontSize: typography.sizes.sm,
    fontWeight: typography.weights.medium,
  },
  filterChipTextActive: {
    color: colors.accent,
    fontWeight: typography.weights.bold,
  },

  resultsBar: {
    paddingHorizontal: spacing.base,
    paddingTop: spacing.md,
    paddingBottom: spacing.xs,
  },
  resultsText: {
    color: colors.textMuted,
    fontSize: typography.sizes.sm,
    fontWeight: typography.weights.medium,
    letterSpacing: 0.3,
  },

  list: { flex: 1 },
  listContent: {
    padding: spacing.base,
    paddingBottom: spacing.xxxl,
  },

  monthHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: spacing.sm,
    marginTop: spacing.sm,
    paddingBottom: spacing.xs,
    borderBottomWidth: 1,
    borderBottomColor: colors.cardBorder,
  },
  monthLabel: {
    color: colors.textSecondary,
    fontSize: typography.sizes.sm,
    fontWeight: typography.weights.black,
    textTransform: 'uppercase',
    letterSpacing: 1,
  },
  monthCount: {
    color: colors.textMuted,
    fontSize: typography.sizes.xs,
    fontWeight: typography.weights.medium,
  },
});
