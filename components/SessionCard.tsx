import { Pressable, StyleSheet, Text, View } from 'react-native';
import { Image } from 'expo-image';
import type { Session } from '@/types/session';
import { colors, radius, spacing, typography } from '@/constants/theme';
import { formatTime } from '@/utils/schedule';

interface SessionCardProps {
  session: Session;
  onPress: () => void;
}

export function SessionCard({ session, onPress }: SessionCardProps) {
  const thumb = session.photos[0]?.thumbUri;
  const timeLabel =
    session.timeMinutes != null
      ? `${formatTime(session.timeMinutes)}${session.recurrence === 'daily' ? ' · Daily' : ''}`
      : 'No schedule';

  return (
    <Pressable onPress={onPress} style={({ pressed }) => [styles.card, pressed && styles.pressed]}>
      <View style={styles.thumbWrap}>
        {thumb ? (
          <Image source={{ uri: thumb }} style={styles.thumb} contentFit="cover" transition={200} />
        ) : (
          <View style={[styles.thumb, styles.thumbEmpty]} />
        )}
      </View>
      <View style={styles.meta}>
        <Text style={styles.title} numberOfLines={1}>
          {session.title}
        </Text>
        <Text style={styles.subtitle} numberOfLines={1}>
          {timeLabel}
        </Text>
        <Text style={styles.count}>
          {session.photos.length} photo{session.photos.length === 1 ? '' : 's'}
        </Text>
      </View>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  card: {
    flexDirection: 'row',
    backgroundColor: colors.surface,
    borderRadius: radius.lg,
    padding: spacing.md,
    marginBottom: spacing.md,
    borderWidth: StyleSheet.hairlineWidth,
    borderColor: colors.border,
  },
  pressed: {
    opacity: 0.92,
  },
  thumbWrap: {
    marginRight: spacing.md,
  },
  thumb: {
    width: 72,
    height: 72,
    borderRadius: radius.md,
    backgroundColor: colors.surfaceElevated,
  },
  thumbEmpty: {
    borderWidth: StyleSheet.hairlineWidth,
    borderColor: colors.border,
  },
  meta: {
    flex: 1,
    justifyContent: 'center',
  },
  title: {
    ...typography.headline,
    color: colors.text,
    marginBottom: 4,
  },
  subtitle: {
    ...typography.caption,
    color: colors.textSecondary,
    marginBottom: 4,
  },
  count: {
    ...typography.caption,
    color: colors.textSecondary,
  },
});
