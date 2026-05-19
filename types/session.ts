export type Recurrence = 'none' | 'daily';

export interface SessionPhoto {
  id: string;
  /** Absolute path in app document directory */
  localUri: string;
  /** Smaller file for widget (app documents) */
  thumbUri: string;
}

export interface Session {
  id: string;
  title: string;
  photos: SessionPhoto[];
  /** Minutes from midnight (0–1439), null = no scheduled time */
  timeMinutes: number | null;
  recurrence: Recurrence;
  createdAt: string;
  updatedAt: string;
}

export interface WidgetPayload {
  sessionId: string;
  title: string;
  /** Base64 JPEG strings for widget display */
  imageData: string[];
  nextRefreshAt: string;
  deepLink: string;
}

export const WIDGET_STORAGE_KEY = 'frametime.widgetPayload';

export const APP_GROUP = 'group.com.frametime.app';
