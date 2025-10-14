import React, { useState, useEffect } from 'react';
import {
  View,
  Text,
  StyleSheet,
  FlatList,
  ActivityIndicator,
  RefreshControl,
} from 'react-native';
import { useAuth } from '../../contexts/AuthContext';
import { Ionicons } from '@expo/vector-icons';
import { NotificationManager } from '../../lib/notificationManager';
import { format } from 'date-fns';

interface ScheduledAlarm {
  identifier: string;
  content: {
    title: string;
    body: string;
    data: {
      event_id: string;
      event_title: string;
      start_time: string;
    };
  };
  trigger: {
    value: number;
  };
}

export default function AlarmsScreen() {
  const { user } = useAuth();
  const [alarms, setAlarms] = useState<ScheduledAlarm[]>([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);

  useEffect(() => {
    if (user) {
      fetchAlarms();
    }
  }, [user]);

  const fetchAlarms = async () => {
    try {
      const scheduledNotifications = await NotificationManager.getAllScheduledNotifications();
      setAlarms(scheduledNotifications as ScheduledAlarm[]);
    } catch (error) {
      console.error('Error fetching alarms:', error);
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  };

  const onRefresh = () => {
    setRefreshing(true);
    fetchAlarms();
  };

  const renderAlarm = ({ item }: { item: ScheduledAlarm }) => {
    const triggerDate = new Date(item.trigger.value);
    const eventTime = new Date(item.content.data.start_time);

    return (
      <View style={styles.alarmCard}>
        <View style={styles.alarmHeader}>
          <View style={styles.alarmIconContainer}>
            <Ionicons name="alarm" size={28} color="#6366f1" />
          </View>
          <View style={styles.alarmInfo}>
            <Text style={styles.alarmTitle} numberOfLines={2}>
              {item.content.data.event_title}
            </Text>
            <View style={styles.timeContainer}>
              <Ionicons name="time-outline" size={14} color="#94a3b8" />
              <Text style={styles.alarmTime}>
                Alarm: {format(triggerDate, 'MMM dd, h:mm a')}
              </Text>
            </View>
            <View style={styles.timeContainer}>
              <Ionicons name="calendar-outline" size={14} color="#94a3b8" />
              <Text style={styles.eventTime}>
                Event: {format(eventTime, 'MMM dd, h:mm a')}
              </Text>
            </View>
          </View>
        </View>
        <View style={styles.statusBadge}>
          <View style={styles.statusDot} />
          <Text style={styles.statusText}>Scheduled</Text>
        </View>
      </View>
    );
  };

  if (loading) {
    return (
      <View style={styles.centerContainer}>
        <ActivityIndicator size="large" color="#6366f1" />
        <Text style={styles.loadingText}>Loading alarms...</Text>
      </View>
    );
  }

  return (
    <View style={styles.container}>
      <View style={styles.header}>
        <View>
          <Text style={styles.headerTitle}>Scheduled Alarms</Text>
          <Text style={styles.headerSubtitle}>{alarms.length} active alarms</Text>
        </View>
      </View>

      {alarms.length === 0 ? (
        <View style={styles.emptyContainer}>
          <Ionicons name="alarm-outline" size={80} color="#334155" />
          <Text style={styles.emptyText}>No scheduled alarms</Text>
          <Text style={styles.emptySubtext}>
            Enable alarms for your meetings from the Home tab
          </Text>
        </View>
      ) : (
        <FlatList
          data={alarms}
          renderItem={renderAlarm}
          keyExtractor={(item) => item.identifier}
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
  listContainer: {
    paddingHorizontal: 20,
    paddingBottom: 20,
  },
  alarmCard: {
    backgroundColor: '#1e293b',
    borderRadius: 16,
    padding: 16,
    marginBottom: 16,
    borderWidth: 1,
    borderColor: '#334155',
  },
  alarmHeader: {
    flexDirection: 'row',
    marginBottom: 12,
  },
  alarmIconContainer: {
    width: 56,
    height: 56,
    borderRadius: 14,
    backgroundColor: '#312e81',
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: 12,
  },
  alarmInfo: {
    flex: 1,
  },
  alarmTitle: {
    fontSize: 18,
    fontWeight: '600',
    color: '#fff',
    marginBottom: 8,
  },
  timeContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    marginTop: 4,
  },
  alarmTime: {
    fontSize: 14,
    color: '#94a3b8',
    marginLeft: 6,
  },
  eventTime: {
    fontSize: 14,
    color: '#64748b',
    marginLeft: 6,
  },
  statusBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 12,
    paddingVertical: 6,
    backgroundColor: '#312e81',
    borderRadius: 12,
    alignSelf: 'flex-start',
  },
  statusDot: {
    width: 8,
    height: 8,
    borderRadius: 4,
    backgroundColor: '#6366f1',
    marginRight: 6,
  },
  statusText: {
    fontSize: 12,
    color: '#a5b4fc',
    fontWeight: '600',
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