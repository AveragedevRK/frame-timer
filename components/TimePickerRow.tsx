import { Pressable, StyleSheet, Text, View } from 'react-native';
import { colors, radius, spacing, typography } from '@/constants/theme';
import { formatTime } from '@/utils/schedule';

interface TimePickerRowProps {
  timeMinutes: number | null;
  recurrence: 'none' | 'daily';
  onChangeTime: (minutes: number | null) => void;
  onToggleRecurrence: () => void;
}

const PRESETS = [8 * 60, 12 * 60, 18 * 60, 21 * 60];

export function TimePickerRow({
  timeMinutes,
  recurrence,
  onChangeTime,
  onToggleRecurrence,
}: TimePickerRowProps) {
  return (
    <View style={styles.wrap}>
      <Text style={styles.label}>Schedule</Text>
      <View style={styles.row}>
        <Pressable
          style={[styles.chip, timeMinutes == null && styles.chipActive]}
          onPress={() => onChangeTime(null)}
        >
          <Text style={styles.chipText}>None</Text>
        </Pressable>
        {PRESETS.map((m) => (
          <Pressable
            key={m}
            style={[styles.chip, timeMinutes === m && styles.chipActive]}
            onPress={() => onChangeTime(m)}
          >
            <Text style={styles.chipText}>{formatTime(m)}</Text>
          </Pressable>
        ))}
      </View>
      {timeMinutes != null && (
        <Pressable style={styles.recurrence} onPress={onToggleRecurrence}>
          <Text style={styles.recurrenceText}>
            {recurrence === 'daily' ? 'Repeats daily' : 'One-time today'}
          </Text>
          <Text style={styles.recurrenceHint}>Tap to toggle</Text>
        </Pressable>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  wrap: {
    marginVertical: spacing.md,
  },
  label: {
    ...typography.caption,
    color: colors.textSecondary,
    marginBottom: spacing.sm,
    textTransform: 'uppercase',
    letterSpacing: 0.8,
  },
  row: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: spacing.sm,
  },
  chip: {
    paddingHorizontal: 14,
    paddingVertical: 10,
    borderRadius: radius.sm,
    backgroundColor: colors.surfaceElevated,
    borderWidth: StyleSheet.hairlineWidth,
    borderColor: colors.border,
  },
  chipActive: {
    borderColor: colors.accent,
    backgroundColor: 'rgba(10,132,255,0.15)',
  },
  chipText: {
    ...typography.caption,
    color: colors.text,
  },
  recurrence: {
    marginTop: spacing.md,
    padding: spacing.md,
    borderRadius: radius.md,
    backgroundColor: colors.surface,
    borderWidth: StyleSheet.hairlineWidth,
    borderColor: colors.border,
  },
  recurrenceText: {
    ...typography.body,
    color: colors.text,
  },
  recurrenceHint: {
    ...typography.caption,
    color: colors.textSecondary,
    marginTop: 4,
  },
});
