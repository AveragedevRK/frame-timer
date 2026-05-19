import { useCallback, useState } from 'react';
import { Alert, StyleSheet, Text, View } from 'react-native';
import { useFocusEffect, useLocalSearchParams, useRouter } from 'expo-router';
import { Image } from 'expo-image';
import { Screen } from '@/components/Screen';
import { Button } from '@/components/Button';
import { colors, spacing, typography } from '@/constants/theme';
import { deleteSession, getSession } from '@/storage/sessions';
import type { Session } from '@/types/session';
import { formatTime, isSessionActive } from '@/utils/schedule';

export default function SessionDetailScreen() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const router = useRouter();
  const [session, setSession] = useState<Session | null>(null);

  useFocusEffect(
    useCallback(() => {
      void getSession(id).then(setSession);
    }, [id])
  );

  const remove = () => {
    Alert.alert('Delete session?', 'This cannot be undone.', [
      { text: 'Cancel', style: 'cancel' },
      {
        text: 'Delete',
        style: 'destructive',
        onPress: async () => {
          await deleteSession(id);
          router.replace('/');
        },
      },
    ]);
  };

  if (!session) {
    return <Screen scroll={false} />;
  }

  const schedule =
    session.timeMinutes != null
      ? `${formatTime(session.timeMinutes)}${session.recurrence === 'daily' ? ' · Daily' : ''}`
      : 'Not scheduled';
  const active = isSessionActive(session);

  return (
    <Screen>
      <Text style={styles.title}>{session.title}</Text>
      <Text style={styles.schedule}>{schedule}</Text>
      {active && <Text style={styles.badge}>Active now</Text>}

      <View style={styles.gallery}>
        {session.photos.map((photo) => (
          <Image
            key={photo.id}
            source={{ uri: photo.localUri }}
            style={styles.photo}
            contentFit="cover"
            transition={250}
          />
        ))}
      </View>

      <Button label="Edit" onPress={() => router.push(`/session/edit/${session.id}`)} />
      <Button label="Delete session" onPress={remove} variant="danger" style={styles.delete} />
    </Screen>
  );
}

const styles = StyleSheet.create({
  title: {
    ...typography.largeTitle,
    color: colors.text,
    marginBottom: spacing.sm,
  },
  schedule: {
    ...typography.body,
    color: colors.textSecondary,
    marginBottom: spacing.sm,
  },
  badge: {
    ...typography.caption,
    color: colors.accent,
    marginBottom: spacing.lg,
  },
  gallery: {
    gap: spacing.sm,
    marginBottom: spacing.xl,
  },
  photo: {
    width: '100%',
    height: 220,
    borderRadius: 16,
    backgroundColor: colors.surface,
  },
  delete: {
    marginTop: spacing.sm,
  },
});
