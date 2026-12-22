import { View, Text, TouchableOpacity, StyleSheet, ActivityIndicator } from 'react-native';
import { useData } from '../lib/useData';
import { STATUSES, isOverdue, progress } from '../lib/helpers';
import { Screen, TaskCard, ErrorText } from '../components/ui';
import { theme } from '../theme/theme';

export default function DashboardScreen({ navigation }) {
  const { projects, tasks, loading, error } = useData();
  const late = tasks.filter(isOverdue);
  const pct = Math.round(progress(tasks));

  if (loading) {
    return (
      <Screen style={styles.screenCenter}>
        <ActivityIndicator size="large" color={theme.ocean} />
        <Text style={styles.loadingText}>Loading dashboard...</Text>
      </Screen>
    );
  }

  return (
    <Screen style={styles.screen}>
      <View style={styles.container}>
        <ErrorText>{error}</ErrorText>

        {/* Main Summary Hero Card */}
        <TouchableOpacity
          style={styles.heroCard}
          activeOpacity={0.85}
          onPress={() => navigation.navigate('List', { overdue: false, status: '' })}
        >
          <Text style={styles.heroEyebrow}>OVERVIEW</Text>
          <Text style={styles.heroTitle}>
            {projects.length} {projects.length === 1 ? 'Project' : 'Projects'}, {tasks.length} Tasks
          </Text>
        </TouchableOpacity>

        {/* Status Breakdown Row */}
        <View style={styles.statsRow}>
          {STATUSES.map((status) => {
            const count = tasks.filter((t) => t.status === status).length;
            return (
              <TouchableOpacity
                key={status}
                style={styles.statCard}
                activeOpacity={0.8}
                onPress={() => navigation.navigate('List', { overdue: false, status })}
              >
                <Text style={styles.statCount}>{count}</Text>
                <Text style={styles.statLabel} numberOfLines={1}>
                  {status}
                </Text>
              </TouchableOpacity>
            );
          })}
        </View>

        {/* Completion Progress Bar */}
        <View style={styles.progressCard}>
          <View style={styles.progressHeader}>
            <Text style={styles.progressTitle}>Overall Completion</Text>
            <Text style={styles.progressPct}>{pct}%</Text>
          </View>
          <View style={styles.progressTrack}>
            <View style={[styles.progressFill, { width: `${pct}%` }]} />
          </View>
        </View>

        {/* Overdue Tasks Section */}
        {late.length > 0 ? (
          <View style={styles.overdueSection}>
            <View style={styles.overdueHeaderRow}>
              <Text style={styles.overdueTitle}>Overdue Tasks ({late.length})</Text>
              <TouchableOpacity
                onPress={() => navigation.navigate('List', { overdue: true, status: '' })}
              >
                <Text style={styles.seeAllLink}>See all</Text>
              </TouchableOpacity>
            </View>
            {late.map((t) => (
              <TaskCard
                key={t.id}
                task={t}
                onPress={() => navigation.navigate('Details', { type: 'tasks', id: t.id })}
              />
            ))}
          </View>
        ) : (
          <View style={styles.emptyCard}>
            <Text style={styles.emptyTitle}>No Overdue Tasks</Text>
            <Text style={styles.emptySubtitle}>
              All your tasks are up to date.
            </Text>
          </View>
        )}
      </View>
    </Screen>
  );
}

const styles = StyleSheet.create({
  screen: {
    backgroundColor: theme.cream,
    paddingHorizontal: 16,
    paddingVertical: 18,
    alignItems: 'center',
  },
  container: {
    width: '100%',
    maxWidth: 920,
    alignSelf: 'center',
  },
  screenCenter: {
    backgroundColor: theme.cream,
    justifyContent: 'center',
    alignItems: 'center',
    padding: 20,
  },
  loadingText: {
    color: theme.ocean,
    marginTop: 10,
    fontSize: 14,
    fontWeight: '600',
  },
  heroCard: {
    backgroundColor: theme.ocean,
    borderRadius: 14,
    padding: 18,
    marginBottom: 12,
    borderLeftWidth: 4,
    borderLeftColor: theme.marigold,
  },
  heroEyebrow: {
    fontSize: 11,
    fontWeight: '800',
    letterSpacing: 1.2,
    color: theme.marigold,
    marginBottom: 4,
  },
  heroTitle: {
    fontSize: 21,
    fontWeight: '800',
    color: '#FFFFFF',
  },
  heroHint: {
    fontSize: 12,
    color: 'rgba(255,255,255,0.82)',
    marginTop: 5,
    lineHeight: 17,
  },
  statsRow: {
    flexDirection: 'row',
    gap: 10,
    marginBottom: 12,
  },
  statCard: {
    flex: 1,
    backgroundColor: theme.surface,
    borderRadius: 12,
    paddingVertical: 12,
    paddingHorizontal: 8,
    alignItems: 'center',
    borderWidth: 1,
    borderColor: theme.border,
  },
  statCount: {
    fontSize: 20,
    fontWeight: '800',
    color: theme.ocean,
  },
  statLabel: {
    fontSize: 12,
    fontWeight: '600',
    color: theme.muted,
    marginTop: 3,
  },
  progressCard: {
    backgroundColor: theme.surface,
    borderRadius: 12,
    padding: 14,
    borderWidth: 1,
    borderColor: theme.border,
    marginBottom: 12,
  },
  progressHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginBottom: 8,
  },
  progressTitle: {
    fontSize: 13,
    fontWeight: '700',
    color: theme.ocean,
  },
  progressPct: {
    fontSize: 13,
    fontWeight: '800',
    color: theme.ocean,
  },
  progressTrack: {
    height: 9,
    borderRadius: 99,
    backgroundColor: theme.cream,
    overflow: 'hidden',
  },
  progressFill: {
    height: '100%',
    borderRadius: 99,
    backgroundColor: theme.marigold,
  },
  overdueSection: {
    marginTop: 4,
  },
  overdueHeaderRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 8,
  },
  overdueTitle: {
    fontSize: 14,
    fontWeight: '700',
    color: theme.danger,
  },
  seeAllLink: {
    fontSize: 13,
    fontWeight: '700',
    color: theme.ocean,
  },
  emptyCard: {
    backgroundColor: theme.surface,
    borderRadius: 12,
    paddingVertical: 14,
    paddingHorizontal: 16,
    alignItems: 'center',
    borderWidth: 1,
    borderColor: theme.border,
  },
  emptyTitle: {
    fontSize: 14,
    fontWeight: '700',
    color: theme.ocean,
  },
  emptySubtitle: {
    fontSize: 12,
    color: theme.muted,
    marginTop: 3,
  },
});