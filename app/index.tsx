import { useCallback, useState } from 'react';
import { StyleSheet, Text, View, RefreshControl } from 'react-native';
import { useFocusEffect, useRouter } from 'expo-router';
import { Screen } from '@/components/Screen';
import { Button } from '@/components/Button';
import { SessionCard } from '@/components/SessionCard';
import { colors, spacing, typography } from '@/constants/theme';
import { loadSessions } from '@/storage/sessions';
import type { Session } from '@/types/session';

export default function HomeScreen() {
  const router = useRouter();
  const [sessions, setSessions] = useState<Session[]>([]);
  const [refreshing, setRefreshing] = useState(false);

  const refresh = useCallback(async () => {
    setRefreshing(true);
    const data = await loadSessions();
    setSessions(data);
    setRefreshing(false);
  }, []);

  useFocusEffect(
    useCallback(() => {
      void refresh();
    }, [refresh])
  );

  return (
    <Screen
      scroll
      refreshControl={<RefreshControl refreshing={refreshing} onRefresh={refresh} tintColor={colors.textSecondary} />}
    >
      <Text style={styles.brand}>FrameTime</Text>
      <Text style={styles.tagline}>Photo sessions on your schedule</Text>

      {sessions.length === 0 ? (
        <View style={styles.empty}>
          <Text style={styles.emptyTitle}>No sessions yet</Text>
          <Text style={styles.emptyBody}>
            Create a session with photos and a time. Your iOS home screen widget will show the active
            session.
          </Text>
        </View>
      ) : (
        <View style={styles.list}>
          {sessions.map((session) => (
            <SessionCard
              key={session.id}
              session={session}
              onPress={() => router.push(`/session/${session.id}`)}
            />
          ))}
        </View>
      )}

      <Button label="New session" onPress={() => router.push('/session/new')} style={styles.cta} />
    </Screen>
  );
}

const styles = StyleSheet.create({
  brand: {
    ...typography.largeTitle,
    color: colors.text,
    marginBottom: spacing.xs,
  },
  tagline: {
    ...typography.body,
    color: colors.textSecondary,
    marginBottom: spacing.xl,
  },
  empty: {
    padding: spacing.lg,
    borderRadius: 20,
    backgroundColor: colors.surface,
    borderWidth: StyleSheet.hairlineWidth,
    borderColor: colors.border,
    marginBottom: spacing.lg,
  },
  emptyTitle: {
    ...typography.headline,
    color: colors.text,
    marginBottom: spacing.sm,
  },
  emptyBody: {
    ...typography.body,
    color: colors.textSecondary,
    lineHeight: 22,
  },
  list: {
    marginBottom: spacing.md,
  },
  cta: {
    marginTop: spacing.sm,
  },
});
