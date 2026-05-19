import { Platform } from 'react-native';
import type { Session, WidgetPayload } from '@/types/session';
import { APP_GROUP, WIDGET_STORAGE_KEY } from '@/types/session';
import { pickActiveSession, getNextOccurrence } from '@/utils/schedule';
import { readThumbBase64 } from '@/storage/photos';

type ExtensionStorageClass = typeof import('@bacons/apple-targets').ExtensionStorage;

function getExtensionStorage(): ExtensionStorageClass | null {
  if (Platform.OS !== 'ios') return null;
  try {
    // eslint-disable-next-line @typescript-eslint/no-require-imports
    const mod = require('@bacons/apple-targets') as typeof import('@bacons/apple-targets');
    return mod.ExtensionStorage;
  } catch {
    return null;
  }
}

export async function syncWidgetFromSessions(sessions: Session[]): Promise<void> {
  if (Platform.OS !== 'ios') return;

  const Ext = getExtensionStorage();
  if (!Ext) return;

  const active = pickActiveSession(sessions);
  if (!active || active.photos.length === 0) {
    const storage = new Ext(APP_GROUP);
    storage.set(WIDGET_STORAGE_KEY, undefined);
    Ext.reloadWidget('FrameTimeWidget');
    return;
  }

  const imageData: string[] = [];
  for (const photo of active.photos.slice(0, 4)) {
    try {
      const b64 = await readThumbBase64(photo.thumbUri);
      imageData.push(b64);
    } catch {
      /* skip broken thumb */
    }
  }

  const now = new Date();
  const next = getNextOccurrence(active, now);
  const nextRefreshAt = (next ?? new Date(now.getTime() + 60 * 60 * 1000)).toISOString();

  const payload: WidgetPayload = {
    sessionId: active.id,
    title: active.title,
    imageData,
    nextRefreshAt,
    deepLink: `photosessions://session/${active.id}`,
  };

  const storage = new Ext(APP_GROUP);
  storage.set(WIDGET_STORAGE_KEY, JSON.stringify(payload));
  Ext.reloadWidget('FrameTimeWidget');
}
