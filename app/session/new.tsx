import { Alert } from 'react-native';
import { useRouter } from 'expo-router';
import { Screen } from '@/components/Screen';
import { TextField } from '@/components/TextField';
import { PhotoGrid } from '@/components/PhotoGrid';
import { TimePickerRow } from '@/components/TimePickerRow';
import { Button } from '@/components/Button';
import { useSessionForm } from '@/hooks/useSessionForm';
import { createSession } from '@/storage/sessions';

export default function NewSessionScreen() {
  const router = useRouter();
  const form = useSessionForm();

  const save = async () => {
    if (form.photos.length === 0) {
      Alert.alert('Add photos', 'Pick at least one photo for this session.');
      return;
    }

    const session = await createSession({
      title: form.title,
      photos: form.photos,
      timeMinutes: form.timeMinutes,
      recurrence: form.recurrence,
    });
    router.replace(`/session/${session.id}`);
  };

  return (
    <Screen>
      <TextField label="Title" value={form.title} onChangeText={form.setTitle} placeholder="Morning light" />
      <PhotoGrid photos={form.photos} onAdd={() => void form.addPhotos()} onRemove={form.removePhoto} />
      <TimePickerRow
        timeMinutes={form.timeMinutes}
        recurrence={form.recurrence}
        onChangeTime={form.setTimeMinutes}
        onToggleRecurrence={form.toggleRecurrence}
      />
      <Button label={form.busy ? 'Working…' : 'Save session'} onPress={() => void save()} disabled={form.busy} />
    </Screen>
  );
}
