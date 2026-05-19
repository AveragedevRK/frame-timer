import { useEffect, useState } from 'react';
import { Alert } from 'react-native';
import { useLocalSearchParams, useRouter } from 'expo-router';
import { Screen } from '@/components/Screen';
import { TextField } from '@/components/TextField';
import { PhotoGrid } from '@/components/PhotoGrid';
import { TimePickerRow } from '@/components/TimePickerRow';
import { Button } from '@/components/Button';
import { useSessionForm } from '@/hooks/useSessionForm';
import { getSession, updateSession } from '@/storage/sessions';
import type { Session } from '@/types/session';

export default function EditSessionScreen() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const router = useRouter();
  const [loaded, setLoaded] = useState<Session | null>(null);

  useEffect(() => {
    void getSession(id).then((s) => setLoaded(s));
  }, [id]);

  if (!loaded) {
    return <Screen scroll={false} />;
  }

  return <EditSessionForm id={id} session={loaded} onDone={() => router.back()} />;
}

function EditSessionForm({
  id,
  session,
  onDone,
}: {
  id: string;
  session: Session;
  onDone: () => void;
}) {
  const form = useSessionForm({
    title: session.title,
    photos: session.photos,
    timeMinutes: session.timeMinutes,
    recurrence: session.recurrence,
  });

  const save = async () => {
    if (form.photos.length === 0) {
      Alert.alert('Add photos', 'Keep at least one photo in this session.');
      return;
    }
    await updateSession(id, {
      title: form.title,
      photos: form.photos,
      timeMinutes: form.timeMinutes,
      recurrence: form.recurrence,
    });
    onDone();
  };

  return (
    <Screen>
      <TextField label="Title" value={form.title} onChangeText={form.setTitle} />
      <PhotoGrid photos={form.photos} onAdd={() => void form.addPhotos()} onRemove={form.removePhoto} />
      <TimePickerRow
        timeMinutes={form.timeMinutes}
        recurrence={form.recurrence}
        onChangeTime={form.setTimeMinutes}
        onToggleRecurrence={form.toggleRecurrence}
      />
      <Button label="Save changes" onPress={() => void save()} />
    </Screen>
  );
}
