import { Pressable, StyleSheet, Text, View } from 'react-native';
import { Image } from 'expo-image';
import type { SessionPhoto } from '@/types/session';
import { colors, radius, spacing } from '@/constants/theme';

interface PhotoGridProps {
  photos: SessionPhoto[];
  onAdd: () => void;
  onRemove: (id: string) => void;
}

export function PhotoGrid({ photos, onAdd, onRemove }: PhotoGridProps) {
  return (
    <View style={styles.grid}>
      {photos.map((photo) => (
        <View key={photo.id} style={styles.cell}>
          <Image source={{ uri: photo.thumbUri }} style={styles.image} contentFit="cover" />
          <Pressable style={styles.remove} onPress={() => onRemove(photo.id)} hitSlop={8}>
            <Text style={styles.removeText}>×</Text>
          </Pressable>
        </View>
      ))}
      <Pressable style={[styles.cell, styles.addCell]} onPress={onAdd}>
        <Text style={styles.addText}>+</Text>
      </Pressable>
    </View>
  );
}

const styles = StyleSheet.create({
  grid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: spacing.sm,
  },
  cell: {
    width: '30%',
    aspectRatio: 1,
    borderRadius: radius.md,
    overflow: 'hidden',
    backgroundColor: colors.surfaceElevated,
  },
  image: {
    width: '100%',
    height: '100%',
  },
  addCell: {
    borderWidth: StyleSheet.hairlineWidth,
    borderColor: colors.border,
    alignItems: 'center',
    justifyContent: 'center',
  },
  addText: {
    fontSize: 28,
    color: colors.textSecondary,
    fontWeight: '300',
  },
  remove: {
    position: 'absolute',
    top: 6,
    right: 6,
    width: 24,
    height: 24,
    borderRadius: 12,
    backgroundColor: colors.overlay,
    alignItems: 'center',
    justifyContent: 'center',
  },
  removeText: {
    color: '#fff',
    fontSize: 16,
    lineHeight: 18,
    fontWeight: '600',
  },
});
