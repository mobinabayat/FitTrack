import React, { useState, useEffect } from 'react';
import {
  View,
  Text,
  ScrollView,
  StyleSheet,
  TextInput,
  TouchableOpacity,
  Alert,
  Switch,
} from 'react-native';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { colors, spacing, radii, typography } from '../theme/theme';
import { PrimaryButton } from '../components/UIComponents';
import { useProfile } from '../hooks/useWorkouts';
import { useWorkouts } from '../hooks/useWorkouts';
import { getWeeklyVolume, getMuscleGroupStats } from '../storage/workoutStorage';

export default function ProfileScreen() {
  const { profile, loading, updateProfile } = useProfile();
  const { workouts } = useWorkouts();
  const [name, setName] = useState('');
  const [weeklyGoal, setWeeklyGoal] = useState('4');
  const [editing, setEditing] = useState(false);
  const [saved, setSaved] = useState(false);

  useEffect(() => {
    if (profile) {
      setName(profile.name || '');
      setWeeklyGoal(String(profile.weeklyGoal || 4));
    }
  }, [profile]);

  const handleSave = async () => {
    await updateProfile({
      name: name.trim() || 'Athlete',
      weeklyGoal: parseInt(weeklyGoal) || 4,
    });
    setEditing(false);
    setSaved(true);
    setTimeout(() => setSaved(false), 2000);
  };

  const handleClearData = () => {
    Alert.alert(
      'Clear All Data',
      'This will permanently delete all your workout history. This cannot be undone.',
      [
        { text: 'Cancel', style: 'cancel' },
        {
          text: 'Delete Everything',
          style: 'destructive',
          onPress: async () => {
            await AsyncStorage.clear();
            Alert.alert('Data cleared', 'All your data has been deleted.');
          },
        },
      ]
    );
  };

  const weeklyCount = getWeeklyVolume(workouts);
  const weeklyGoalNum = parseInt(weeklyGoal) || 4;
  const completionRate =
    workouts.length > 0
      ? Math.round(
          (workouts.filter((_, i) => i < 100).length / Math.max(workouts.length, 1)) * 100
        )
      : 0;

  const topGroups = getMuscleGroupStats(workouts).slice(0, 3);

  const joinedDate = profile?.joinedAt
    ? new Date(profile.joinedAt).toLocaleDateString('en-US', {
        month: 'long',
        day: 'numeric',
        year: 'numeric',
      })
    : 'Today';

  return (
    <ScrollView
      style={styles.container}
      contentContainerStyle={styles.content}
      showsVerticalScrollIndicator={false}
    >
      {/* Avatar + name */}
      <View style={styles.profileHero}>
        <View style={styles.avatar}>
          <Text style={styles.avatarText}>
            {(profile?.name || 'A').charAt(0).toUpperCase()}
          </Text>
        </View>
        {!editing ? (
          <View style={styles.profileInfo}>
            <Text style={styles.profileName}>{profile?.name || 'Athlete'}</Text>
            <Text style={styles.profileSince}>Training since {joinedDate}</Text>
            <TouchableOpacity style={styles.editBtn} onPress={() => setEditing(true)}>
              <Text style={styles.editBtnText}>Edit Profile</Text>
            </TouchableOpacity>
          </View>
        ) : (
          <View style={styles.profileInfo}>
            <TextInput
              style={styles.nameInput}
              value={name}
              onChangeText={setName}
              placeholder="Your name"
              placeholderTextColor={colors.textMuted}
              autoFocus
            />
          </View>
        )}
      </View>

      {/* Weekly goal */}
      <View style={styles.card}>
        <Text style={styles.cardLabel}>WEEKLY GOAL</Text>
        <View style={styles.goalRow}>
          {[3, 4, 5, 6, 7].map((n) => (
            <TouchableOpacity
              key={n}
              style={[
                styles.goalOption,
                parseInt(weeklyGoal) === n && styles.goalOptionActive,
              ]}
              onPress={() => setWeeklyGoal(String(n))}
            >
              <Text
                style={[
                  styles.goalOptionText,
                  parseInt(weeklyGoal) === n && styles.goalOptionTextActive,
                ]}
              >
                {n}×
              </Text>
            </TouchableOpacity>
          ))}
        </View>
        <Text style={styles.goalSubtext}>
          {weeklyCount}/{weeklyGoalNum} sessions this week
          {weeklyCount >= weeklyGoalNum ? ' ✓ Goal met!' : ''}
        </Text>
        {editing || weeklyGoal !== String(profile?.weeklyGoal || 4) || name !== (profile?.name || '') ? (
          <PrimaryButton
            title={saved ? '✓ Saved!' : 'Save Changes'}
            onPress={handleSave}
            style={{ marginTop: spacing.md }}
          />
        ) : null}
      </View>

      {/* Top muscle groups */}
      {topGroups.length > 0 && (
        <View style={styles.card}>
          <Text style={styles.cardLabel}>YOUR TOP MUSCLE GROUPS</Text>
          {topGroups.map((mg, i) => (
            <View key={mg.name} style={styles.topGroupRow}>
              <Text style={styles.topGroupRank}>#{i + 1}</Text>
              <Text style={styles.topGroupName}>{mg.name}</Text>
              <Text style={styles.topGroupCount}>{mg.count} sessions</Text>
            </View>
          ))}
        </View>
      )}

      {/* Stats overview */}
      <View style={styles.card}>
        <Text style={styles.cardLabel}>OVERVIEW</Text>
        <View style={styles.overviewGrid}>
          <View style={styles.overviewItem}>
            <Text style={styles.overviewVal}>{workouts.length}</Text>
            <Text style={styles.overviewLabel}>Total Workouts</Text>
          </View>
          <View style={styles.overviewItem}>
            <Text style={styles.overviewVal}>{weeklyGoalNum}×</Text>
            <Text style={styles.overviewLabel}>Weekly Goal</Text>
          </View>
          <View style={styles.overviewItem}>
            <Text style={styles.overviewVal}>
              {workouts.length > 0
                ? Math.ceil(
                    (new Date() - new Date(workouts[workouts.length - 1]?.createdAt)) /
                      (1000 * 60 * 60 * 24 * 7)
                  )
                : 0}
            </Text>
            <Text style={styles.overviewLabel}>Weeks Active</Text>
          </View>
          <View style={styles.overviewItem}>
            <Text style={[styles.overviewVal, { color: colors.accent }]}>
              {weeklyCount >= weeklyGoalNum && workouts.length > 0 ? '🔥' : '—'}
            </Text>
            <Text style={styles.overviewLabel}>On Track</Text>
          </View>
        </View>
      </View>

      {/* Danger zone */}
      <View style={[styles.card, styles.dangerCard]}>
        <Text style={[styles.cardLabel, { color: colors.red + 'AA' }]}>DANGER ZONE</Text>
        <TouchableOpacity style={styles.dangerBtn} onPress={handleClearData}>
          <Text style={styles.dangerBtnText}>Clear All Workout Data</Text>
        </TouchableOpacity>
        <Text style={styles.dangerNote}>This action cannot be undone.</Text>
      </View>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: colors.bg },
  content: { padding: spacing.base, paddingBottom: spacing.xxxl },

  profileHero: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.base,
    marginBottom: spacing.xl,
    paddingTop: spacing.sm,
  },
  avatar: {
    width: 72,
    height: 72,
    borderRadius: radii.full,
    backgroundColor: colors.accentBg,
    borderWidth: 2,
    borderColor: colors.accent,
    alignItems: 'center',
    justifyContent: 'center',
  },
  avatarText: {
    color: colors.accent,
    fontSize: typography.sizes.xxl,
    fontWeight: typography.weights.black,
  },
  profileInfo: { flex: 1 },
  profileName: {
    color: colors.textPrimary,
    fontSize: typography.sizes.xxl,
    fontWeight: typography.weights.black,
    letterSpacing: -0.5,
  },
  profileSince: {
    color: colors.textSecondary,
    fontSize: typography.sizes.sm,
    marginBottom: spacing.sm,
  },
  editBtn: {
    alignSelf: 'flex-start',
    borderWidth: 1,
    borderColor: colors.cardBorder,
    borderRadius: radii.full,
    paddingHorizontal: spacing.md,
    paddingVertical: 4,
  },
  editBtnText: {
    color: colors.textSecondary,
    fontSize: typography.sizes.sm,
    fontWeight: typography.weights.medium,
  },
  nameInput: {
    backgroundColor: colors.card,
    borderRadius: radii.md,
    borderWidth: 1,
    borderColor: colors.accent,
    color: colors.textPrimary,
    fontSize: typography.sizes.lg,
    fontWeight: typography.weights.bold,
    paddingHorizontal: spacing.md,
    paddingVertical: spacing.sm,
  },

  card: {
    backgroundColor: colors.card,
    borderRadius: radii.xl,
    padding: spacing.base,
    borderWidth: 1,
    borderColor: colors.cardBorder,
    marginBottom: spacing.base,
  },
  cardLabel: {
    color: colors.textSecondary,
    fontSize: typography.sizes.xs,
    fontWeight: typography.weights.black,
    letterSpacing: 1.2,
    marginBottom: spacing.md,
  },

  goalRow: {
    flexDirection: 'row',
    gap: spacing.sm,
    marginBottom: spacing.sm,
  },
  goalOption: {
    flex: 1,
    paddingVertical: spacing.sm,
    borderRadius: radii.md,
    backgroundColor: colors.surface,
    borderWidth: 1,
    borderColor: colors.cardBorder,
    alignItems: 'center',
  },
  goalOptionActive: {
    backgroundColor: colors.accentBg,
    borderColor: colors.accent,
  },
  goalOptionText: {
    color: colors.textSecondary,
    fontSize: typography.sizes.base,
    fontWeight: typography.weights.black,
  },
  goalOptionTextActive: {
    color: colors.accent,
  },
  goalSubtext: {
    color: colors.textSecondary,
    fontSize: typography.sizes.sm,
  },

  topGroupRow: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: spacing.sm,
    borderBottomWidth: 1,
    borderBottomColor: colors.cardBorder,
    gap: spacing.sm,
  },
  topGroupRank: {
    color: colors.accent,
    fontSize: typography.sizes.sm,
    fontWeight: typography.weights.black,
    width: 28,
  },
  topGroupName: {
    flex: 1,
    color: colors.textPrimary,
    fontSize: typography.sizes.base,
    fontWeight: typography.weights.bold,
  },
  topGroupCount: {
    color: colors.textSecondary,
    fontSize: typography.sizes.sm,
  },

  overviewGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: spacing.sm,
  },
  overviewItem: {
    flex: 1,
    minWidth: '40%',
    backgroundColor: colors.surface,
    borderRadius: radii.md,
    padding: spacing.md,
    alignItems: 'center',
    borderWidth: 1,
    borderColor: colors.cardBorder,
  },
  overviewVal: {
    color: colors.textPrimary,
    fontSize: typography.sizes.xl,
    fontWeight: typography.weights.black,
    letterSpacing: -0.5,
    fontFamily: 'Courier New',
  },
  overviewLabel: {
    color: colors.textSecondary,
    fontSize: 10,
    textTransform: 'uppercase',
    letterSpacing: 0.4,
    marginTop: 2,
    fontWeight: typography.weights.medium,
    textAlign: 'center',
  },

  dangerCard: {
    borderColor: colors.red + '30',
  },
  dangerBtn: {
    paddingVertical: spacing.md,
    borderWidth: 1,
    borderColor: colors.red + '40',
    borderRadius: radii.md,
    alignItems: 'center',
    marginBottom: spacing.sm,
  },
  dangerBtnText: {
    color: colors.red,
    fontSize: typography.sizes.base,
    fontWeight: typography.weights.bold,
  },
  dangerNote: {
    color: colors.textMuted,
    fontSize: typography.sizes.xs,
    textAlign: 'center',
  },
});
