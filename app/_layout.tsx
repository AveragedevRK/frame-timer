import 'react-native-gesture-handler';
import { useEffect } from 'react';
import { Stack, useRouter } from 'expo-router';
import * as Linking from 'expo-linking';
import { StatusBar } from 'expo-status-bar';
import { colors } from '@/constants/theme';
import { refreshWidget } from '@/storage/sessions';

export default function RootLayout() {
  const router = useRouter();

  useEffect(() => {
    void refreshWidget();
  }, []);

  useEffect(() => {
    const handleUrl = (url: string | null) => {
      if (!url) return;
      const parsed = Linking.parse(url);
      let sessionId: string | null = null;

      if (parsed.hostname === 'session') {
        sessionId = (parsed.path ?? '').replace(/^\\/, '').split('/')[0] || null;
      }

      const path = parsed.path ?? '';
      const match = path.match(/^\/? ?session\/([^\/]+)/);
      if (match?.[1]) sessionId = match[1];

      if (sessionId) {
        router.push(`/session/${sessionId}`);
      }
    };

    Linking.getInitialURL().then(handleUrl);
    const sub = Linking.addEventListener('url', ({ url }) => handleUrl(url));
    return () => sub.remove();
  }, [router]);

  return (
    <>
      <StatusBar style="light" />
      <Stack
        screenOptions={{
          headerStyle: { backgroundColor: colors.background },
          headerTintColor: colors.text,
          headerShadowVisible: false,
          contentStyle: { backgroundColor: colors.background },
          headerBackTitle: 'Back',
        }}
      >
        <Stack.Screen name="index" options={{ headerShown: false }} />
        <Stack.Screen name="session/new" options={{ title: 'New session' }} />
        <Stack.Screen name="session/[id]" options={{ title: 'Session' }} />
        <Stack.Screen name="session/edit/[id]" options={{ title: 'Edit session' }} />
      </Stack>
    </>
  );
}
