import type { Session } from '@/types/session';

function minutesToDate(minutes: number, base: Date): Date {
  const d = new Date(base);
  d.setHours(Math.floor(minutes / 60), minutes % 60, 0, 0);
  return d;
}

/** Next occurrence of session time on or after `now`. */
export function getNextOccurrence(session: Session, now = new Date()): Date | null {
  if (session.timeMinutes == null) return null;

  const todayAt = minutesToDate(session.timeMinutes, now);
  if (session.recurrence === 'daily') {
    if (todayAt.getTime() >= now.getTime()) return todayAt;
    const tomorrow = new Date(todayAt);
    tomorrow.setDate(tomorrow.getDate() + 1);
    return tomorrow;
  }

  if (todayAt.getTime() >= now.getTime()) return todayAt;
  return null;
}

/** Session considered "active" within ±30 minutes of scheduled time (daily wraps). */
export function isSessionActive(session: Session, now = new Date()): boolean {
  if (session.timeMinutes == null) return false;

  const windowMs = 30 * 60 * 1000;
  const next = getNextOccurrence(session, now);
  if (!next) {
    if (session.recurrence !== 'daily') return false;
    const yesterday = new Date(now);
    yesterday.setDate(yesterday.getDate() - 1);
    const prev = minutesToDate(session.timeMinutes, yesterday);
    return now.getTime() - prev.getTime() <= windowMs;
  }

  return Math.abs(next.getTime() - now.getTime()) <= windowMs;
}

export function formatTime(minutes: number): string {
  const h = Math.floor(minutes / 60);
  const m = minutes % 60;
  const period = h >= 12 ? 'PM' : 'AM';
  const hour12 = h % 12 === 0 ? 12 : h % 12;
  return `${hour12}:${m.toString().padStart(2, '0')} ${period}`;
}

export function pickActiveSession(sessions: Session[], now = new Date()): Session | null {
  const active = sessions.filter((s) => isSessionActive(s, now));
  if (active.length === 0) {
    const withTime = sessions
      .filter((s) => s.timeMinutes != null)
      .sort((a, b) => {
        const na = getNextOccurrence(a, now)?.getTime() ?? Infinity;
        const nb = getNextOccurrence(b, now)?.getTime() ?? Infinity;
        return na - nb;
      });
    return withTime[0] ?? sessions[0] ?? null;
  }
  return active.sort((a, b) => b.updatedAt.localeCompare(a.updatedAt))[0];
}
