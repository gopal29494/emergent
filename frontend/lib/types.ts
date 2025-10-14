export interface User {
  id: string;
  google_id: string;
  email: string;
  name: string;
  access_token: string;
  refresh_token?: string;
}

export interface CalendarEvent {
  event_id: string;
  title: string;
  description?: string;
  start_time: string;
  end_time: string;
  location?: string;
  summary?: string;
}

export interface UserPreferences {
  user_id: string;
  default_reminder_minutes: number;
  alarm_sound_enabled: boolean;
  vibration_enabled: boolean;
}

export interface AlarmSetting {
  event_id: string;
  reminder_minutes: number;
  enabled: boolean;
}

export interface ScheduledAlarm {
  id: string;
  event_id: string;
  title: string;
  trigger_time: Date;
  enabled: boolean;
}