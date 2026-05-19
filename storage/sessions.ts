import AsyncStorage from '@react-native-async-storage/async-storage';
import type { Session, SessionPhoto } from '@/types/session';
import { createId } from '@/utils/id';
import { deletePhotoFiles } from '@/storage/photos';
import { syncWidgetFromSessions } from '@/storage/widgetBridge';

const STORAGE_KEY = 'frametime.sessions';

export async function loadSessions(): Promise<Session[]> {
  const raw = await AsyncStorage.getItem(STORAGE_KEY);
  if (!raw) return [];
  try {
    const parsed = JSON.parse(raw) as Session[];
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
}

async function saveSessions(sessions: Session[]): Promise<void> {
  await AsyncStorage.setItem(STORAGE_KEY, JSON.stringify(sessions));
  await syncWidgetFromSessions(sessions);
}

export async function getSession(id: string): Promise<Session | null> {
  const sessions = await loadSessions();
  return sessions.find((s) => s.id === id) ?? null;
}

export interface SessionInput {
  title: string;
  photos: SessionPhoto[];
  timeMinutes: number | null;
  recurrence: Session['recurrence'];
}

export async function createSession(input: SessionInput): Promise<Session> {
  const now = new Date().toISOString();
  const session: Session = {
    id: createId(),
    title: input.title.trim() || 'Untitled session',
    photos: input.photos,
    timeMinutes: input.timeMinutes,
    recurrence: input.recurrence,
    createdAt: now,
    updatedAt: now,
  };

  const sessions = await loadSessions();
  sessions.unshift(session);
  await saveSessions(sessions);
  return session;
}

export async function updateSession(id: string, input: SessionInput): Promise<Session | null> {
  const sessions = await loadSessions();
  const index = sessions.findIndex((s) => s.id === id);
  if (index < 0) return null;

  const existing = sessions[index];
  const removed = existing.photos.filter(
    (p) => !input.photos.some((np) => np.id === p.id)
  );
  await Promise.all(removed.map((p) => deletePhotoFiles(p)));

  const updated: Session = {
    ...existing,
    title: input.title.trim() || 'Untitled session',
    photos: input.photos,
    timeMinutes: input.timeMinutes,
    recurrence: input.recurrence,
    updatedAt: new Date().toISOString(),
  };

  sessions[index] = updated;
  await saveSessions(sessions);
  return updated;
}

export async function deleteSession(id: string): Promise<void> {
  const sessions = await loadSessions();
  const session = sessions.find((s) => s.id === id);
  if (session) {
    await Promise.all(session.photos.map((p) => deletePhotoFiles(p)));
  }
  const next = sessions.filter((s) => s.id !== id);
  await saveSessions(next);
}

export async function refreshWidget(): Promise<void> {
  const sessions = await loadSessions();
  await syncWidgetFromSessions(sessions);
}
