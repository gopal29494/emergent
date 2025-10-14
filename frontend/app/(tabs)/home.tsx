import React, { useState, useEffect } from 'react';
import {
  View,
  Text,
  StyleSheet,
  FlatList,
  TouchableOpacity,
  ActivityIndicator,
  RefreshControl,
  Alert,
  Switch,
} from 'react-native';
import { useAuth } from '../../contexts/AuthContext';
import { Ionicons } from '@expo/vector-icons';
import axios from 'axios';
import Constants from 'expo-constants';
import { CalendarEvent, UserPreferences } from '../../lib/types';
import { NotificationManager } from '../../lib/notificationManager';
import { format, parseISO } from 'date-fns';

export default function HomeScreen() {
  const { user, signOut } = useAuth();
  const [events, setEvents] = useState<CalendarEvent[]>([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [preferences, setPreferences] = useState<UserPreferences | null>(null);
  const [alarmsEnabled, setAlarmsEnabled] = useState<{ [key: string]: boolean }>({});

  const backendUrl = Constants.expoConfig?.extra?.EXPO_PUBLIC_BACKEND_URL || process.env.EXPO_PUBLIC_BACKEND_URL;

  useEffect(() => {
    if (user) {
      requestNotificationPermissions();
      fetchData();
      
      // Auto-refresh every 15 minutes
      const interval = setInterval(() => {
        fetchData();
      }, 15 * 60 * 1000);

      return () => clearInterval(interval);
    }
  }, [user]);

  const requestNotificationPermissions = async () => {
    const granted = await NotificationManager.requestPermissions();
    if (!granted) {
      Alert.alert(
        'Permissions Required',
        'Please enable notifications to receive meeting alarms.',
        [{ text: 'OK' }]
      );
    }
  };

  const fetchData = async () => {
    try {
      // Fetch preferences
      const prefsResponse = await axios.get(`${backendUrl}/api/preferences/${user?.id}`);
      setPreferences(prefsResponse.data);

      // Fetch calendar events
      const eventsResponse = await axios.get(`${backendUrl}/api/calendar/events/${user?.google_id}`);
      setEvents(eventsResponse.data.events);

      // Fetch alarm settings
      const alarmsResponse = await axios.get(`${backendUrl}/api/alarms/${user?.id}`);
      const alarmSettings: { [key: string]: boolean } = {};
      alarmsResponse.data.alarms.forEach((alarm: any) => {
        alarmSettings[alarm.event_id] = alarm.enabled;
      });
      setAlarmsEnabled(alarmSettings);

      // Schedule alarms for enabled events
      scheduleAlarms(eventsResponse.data.events, alarmSettings, prefsResponse.data);
    } catch (error) {
      console.error('Error fetching data:', error);
      Alert.alert('Error', 'Failed to fetch calendar events. Please try again.');
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  };

  const scheduleAlarms = async (
    eventsList: CalendarEvent[],
    alarmSettings: { [key: string]: boolean },
    prefs: UserPreferences
  ) => {
    for (const event of eventsList) {
      const isEnabled = alarmSettings[event.event_id] !== false; // Default to true
      if (isEnabled) {
        await NotificationManager.scheduleAlarm(
          event,
          prefs.default_reminder_minutes,
          prefs.alarm_sound_enabled,
          prefs.vibration_enabled
        );
      }
    }
  };

  const toggleAlarm = async (eventId: string, currentValue: boolean) => {
    const newValue = !currentValue;
    setAlarmsEnabled((prev) => ({ ...prev, [eventId]: newValue }));

    try {
      await axios.post(`${backendUrl}/api/alarms/${user?.id}`, {
        event_id: eventId,
        reminder_minutes: preferences?.default_reminder_minutes || 10,
        enabled: newValue,
      });

      if (newValue) {
        const event = events.find((e) => e.event_id === eventId);
        if (event && preferences) {
          await NotificationManager.scheduleAlarm(
            event,
            preferences.default_reminder_minutes,
            preferences.alarm_sound_enabled,
            preferences.vibration_enabled
          );
        }
      }
    } catch (error) {
      console.error('Error toggling alarm:', error);
      setAlarmsEnabled((prev) => ({ ...prev, [eventId]: currentValue })); // Revert on error
    }
  };

  const onRefresh = () => {
    setRefreshing(true);
    fetchData();
  };

  const renderEvent = ({ item }: { item: CalendarEvent }) => {
    const startTime = parseISO(item.start_time);
    const isAlarmEnabled = alarmsEnabled[item.event_id] !== false;

    return (
      <View style={styles.eventCard}>
        <View style={styles.eventHeader}>
          <View style={styles.eventIconContainer}>
            <Ionicons name="calendar-outline" size={24} color="#6366f1" />
          </View>
          <View style={styles.eventInfo}>
            <Text style={styles.eventTitle} numberOfLines={2}>
              {item.title}
            </Text>
            <Text style={styles.eventTime}>
              {format(startTime, 'MMM dd, yyyy • h:mm a')}
            </Text>
            {item.location && (
              <View style={styles.locationContainer}>
                <Ionicons name="location-outline" size={14} color="#64748b" />
                <Text style={styles.eventLocation} numberOfLines={1}>
                  {item.location}
                </Text>
              </View>
            )}
          </View>
        </View>
        <View style={styles.alarmToggleContainer}>
          <Text style={styles.alarmToggleText}>Alarm</Text>
          <Switch
            value={isAlarmEnabled}
            onValueChange={() => toggleAlarm(item.event_id, isAlarmEnabled)}
            trackColor={{ false: '#334155', true: '#818cf8' }}
            thumbColor={isAlarmEnabled ? '#6366f1' : '#94a3b8'}
          />
        </View>
      </View>
    );
  };

  if (loading) {
    return (
      <View style={styles.centerContainer}>
        <ActivityIndicator size="large" color="#6366f1" />
        <Text style={styles.loadingText}>Loading meetings...</Text>
      </View>
    );
  }

  return (
    <View style={styles.container}>
      <View style={styles.header}>
        <View>
          <Text style={styles.headerTitle}>Welcome, {user?.name?.split(' ')[0]}</Text>
          <Text style={styles.headerSubtitle}>{events.length} upcoming meetings</Text>
        </View>
        <TouchableOpacity onPress={onRefresh} style={styles.syncButton}>
          <Ionicons name="sync" size={24} color="#6366f1" />
        </TouchableOpacity>
      </View>

      {events.length === 0 ? (
        <View style={styles.emptyContainer}>
          <Ionicons name="calendar-outline" size={80} color="#334155" />
          <Text style={styles.emptyText}>No upcoming meetings</Text>
          <Text style={styles.emptySubtext}>Your calendar is clear for now</Text>
        </View>
      ) : (
        <FlatList
          data={events}
          renderItem={renderEvent}
          keyExtractor={(item) => item.event_id}
          contentContainerStyle={styles.listContainer}
          refreshControl={
            <RefreshControl
              refreshing={refreshing}
              onRefresh={onRefresh}
              tintColor="#6366f1"
              colors={['#6366f1']}
            />
          }
        />
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#0f172a',
  },
  centerContainer: {
    flex: 1,
    backgroundColor: '#0f172a',
    justifyContent: 'center',
    alignItems: 'center',
  },
  loadingText: {
    marginTop: 16,
    fontSize: 16,
    color: '#94a3b8',
  },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingHorizontal: 20,
    paddingTop: 20,
    paddingBottom: 16,
  },
  headerTitle: {
    fontSize: 24,
    fontWeight: 'bold',
    color: '#fff',
  },
  headerSubtitle: {
    fontSize: 14,
    color: '#94a3b8',
    marginTop: 4,
  },
  syncButton: {
    width: 48,
    height: 48,
    borderRadius: 24,
    backgroundColor: '#1e293b',
    justifyContent: 'center',
    alignItems: 'center',
  },
  listContainer: {
    paddingHorizontal: 20,
    paddingBottom: 20,
  },
  eventCard: {
    backgroundColor: '#1e293b',
    borderRadius: 16,
    padding: 16,
    marginBottom: 16,
    borderWidth: 1,
    borderColor: '#334155',
  },
  eventHeader: {
    flexDirection: 'row',
    marginBottom: 12,
  },
  eventIconContainer: {
    width: 48,
    height: 48,
    borderRadius: 12,
    backgroundColor: '#312e81',
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: 12,
  },
  eventInfo: {
    flex: 1,
  },
  eventTitle: {
    fontSize: 18,
    fontWeight: '600',
    color: '#fff',
    marginBottom: 4,
  },
  eventTime: {
    fontSize: 14,
    color: '#94a3b8',
    marginBottom: 4,
  },
  locationContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    marginTop: 4,
  },
  eventLocation: {
    fontSize: 13,
    color: '#64748b',
    marginLeft: 4,
    flex: 1,
  },
  alarmToggleContainer: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingTop: 12,
    borderTopWidth: 1,
    borderTopColor: '#334155',
  },
  alarmToggleText: {
    fontSize: 16,
    color: '#cbd5e1',
    fontWeight: '500',
  },
  emptyContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    paddingHorizontal: 40,
  },
  emptyText: {
    fontSize: 20,
    fontWeight: '600',
    color: '#fff',
    marginTop: 24,
  },
  emptySubtext: {
    fontSize: 16,
    color: '#64748b',
    marginTop: 8,
    textAlign: 'center',
  },
});
