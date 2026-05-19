import { useCallback, useState } from 'react';
import type { SessionPhoto, Recurrence } from '@/types/session';
import { pickPhotosFromGallery } from '@/storage/photos';

export function useSessionForm(initial?: {
  title: string;
  photos: SessionPhoto[];
  timeMinutes: number | null;
  recurrence: Recurrence;
}) {
  const [title, setTitle] = useState(initial?.title ?? '');
  const [photos, setPhotos] = useState<SessionPhoto[]>(initial?.photos ?? []);
  const [timeMinutes, setTimeMinutes] = useState<number | null>(initial?.timeMinutes ?? null);
  const [recurrence, setRecurrence] = useState<Recurrence>(initial?.recurrence ?? 'daily');
  const [busy, setBusy] = useState(false);

  const addPhotos = useCallback(async () => {
    setBusy(true);
    const picked = await pickPhotosFromGallery();
    if (picked.length) {
      setPhotos((prev) => [
        ...prev,
        ...picked.map((p) => ({ id: p.id, localUri: p.localUri, thumbUri: p.thumbUri })),
      ]);
    }
    setBusy(false);
  }, []);

  const removePhoto = useCallback((id: string) => {
    setPhotos((prev) => prev.filter((p) => p.id !== id));
  }, []);

  const toggleRecurrence = useCallback(() => {
    setRecurrence((r) => (r === 'daily' ? 'none' : 'daily'));
  }, []);

  return {
    title,
    setTitle,
    photos,
    timeMinutes,
    setTimeMinutes,
    recurrence,
    toggleRecurrence,
    addPhotos,
    removePhoto,
    busy,
  };
}
