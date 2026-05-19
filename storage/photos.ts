import * as FileSystem from 'expo-file-system/legacy';
import * as ImagePicker from 'expo-image-picker';
import { createId } from '@/utils/id';

const PHOTOS_DIR = `${FileSystem.documentDirectory}photos/`;
const THUMBS_DIR = `${FileSystem.documentDirectory}thumbs/`;

async function ensureDirs(): Promise<void> {
  await FileSystem.makeDirectoryAsync(PHOTOS_DIR, { intermediates: true }).catch(() => {});
  await FileSystem.makeDirectoryAsync(THUMBS_DIR, { intermediates: true }).catch(() => {});
}

export async function requestPhotoPermission(): Promise<boolean> {
  const { status } = await ImagePicker.requestMediaLibraryPermissionsAsync();
  return status === 'granted';
}

export interface PickedPhoto {
  id: string;
  localUri: string;
  thumbUri: string;
}

export async function pickPhotosFromGallery(): Promise<PickedPhoto[]> {
  const granted = await requestPhotoPermission();
  if (!granted) return [];

  await ensureDirs();

  const result = await ImagePicker.launchImageLibraryAsync({
    mediaTypes: ['images'],
    allowsMultipleSelection: true,
    quality: 0.85,
    selectionLimit: 12,
  });

  if (result.canceled || !result.assets?.length) return [];

  const picked: PickedPhoto[] = [];

  for (const asset of result.assets) {
    const id = createId();
    const localUri = `${PHOTOS_DIR}${id}.jpg`;
    const thumbUri = `${THUMBS_DIR}${id}.jpg`;

    await FileSystem.copyAsync({ from: asset.uri, to: localUri });
    await FileSystem.copyAsync({ from: asset.uri, to: thumbUri });

    picked.push({ id, localUri, thumbUri });
  }

  return picked;
}

export async function deletePhotoFiles(photo: { localUri: string; thumbUri: string }): Promise<void> {
  await FileSystem.deleteAsync(photo.localUri, { idempotent: true }).catch(() => {});
  await FileSystem.deleteAsync(photo.thumbUri, { idempotent: true }).catch(() => {});
}

export async function readThumbBase64(thumbUri: string): Promise<string> {
  return FileSystem.readAsStringAsync(thumbUri, {
    encoding: FileSystem.EncodingType.Base64,
  });
}
