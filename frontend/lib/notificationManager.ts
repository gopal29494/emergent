import * as Notifications from 'expo-notifications';
import * as Device from 'expo-device';
import { Platform } from 'react-native';
import { CalendarEvent, AlarmSetting } from './types';

// Configure notification handler
Notifications.setNotificationHandler({
  handleNotification: async () => ({
    shouldShowAlert: true,
    shouldPlaySound: true,
    shouldSetBadge: true,
  }),
});

export class NotificationManager {
  static async requestPermissions(): Promise<boolean> {
    if (!Device.isDevice) {
      console.log('Must use physical device for notifications');
      return false;
    }

    const { status: existingStatus } = await Notifications.getPermissionsAsync();
    let finalStatus = existingStatus;

    if (existingStatus !== 'granted') {
      const { status } = await Notifications.requestPermissionsAsync();
      finalStatus = status;
    }

    if (finalStatus !== 'granted') {
      console.log('Failed to get notification permissions');
      return false;
    }

    if (Platform.OS === 'android') {
      await Notifications.setNotificationChannelAsync('alarms', {
        name: 'Meeting Alarms',
        importance: Notifications.AndroidImportance.MAX,
        vibrationPattern: [0, 250, 250, 250],
        lightColor: '#6366f1',
        sound: 'default',
      });
    }

    return true;
  }

  static async scheduleAlarm(
    event: CalendarEvent,
    reminderMinutes: number,
    soundEnabled: boolean,
    vibrationEnabled: boolean
  ): Promise<string | null> {
    try {
      const eventTime = new Date(event.start_time);
      const triggerTime = new Date(eventTime.getTime() - reminderMinutes * 60000);
      const now = new Date();

      // Don't schedule if trigger time has passed
      if (triggerTime <= now) {
        console.log('Trigger time has passed, skipping alarm');
        return null;
      }

      const notificationId = await Notifications.scheduleNotificationAsync({
        content: {
          title: '🔔 Meeting Reminder',
          body: `${event.title} starts in ${reminderMinutes} minutes`,
          data: {
            event_id: event.event_id,
            event_title: event.title,
            start_time: event.start_time,
          },
          sound: soundEnabled ? 'default' : undefined,
          priority: Notifications.AndroidNotificationPriority.MAX,
          vibrate: vibrationEnabled ? [0, 250, 250, 250] : undefined,
        },
        trigger: {
          date: triggerTime,
          channelId: 'alarms',
        },
      });

      console.log(`Scheduled alarm ${notificationId} for ${event.title}`);
      return notificationId;
    } catch (error) {
      console.error('Error scheduling alarm:', error);
      return null;
    }
  }

  static async cancelAlarm(notificationId: string): Promise<void> {
    try {
      await Notifications.cancelScheduledNotificationAsync(notificationId);
      console.log(`Cancelled alarm ${notificationId}`);
    } catch (error) {
      console.error('Error cancelling alarm:', error);
    }
  }

  static async cancelAllAlarms(): Promise<void> {
    try {
      await Notifications.cancelAllScheduledNotificationsAsync();
      console.log('Cancelled all alarms');
    } catch (error) {
      console.error('Error cancelling all alarms:', error);
    }
  }

  static async getAllScheduledNotifications(): Promise<Notifications.NotificationRequest[]> {
    try {
      return await Notifications.getAllScheduledNotificationsAsync();
    } catch (error) {
      console.error('Error getting scheduled notifications:', error);
      return [];
    }
  }
}