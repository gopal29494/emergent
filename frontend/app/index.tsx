import React, { useEffect } from 'react';
import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  StatusBar,
  ActivityIndicator,
  Platform,
} from 'react-native';
import { useRouter } from 'expo-router';
import { useAuth } from '@/contexts/AuthContext';
import { Ionicons } from '@expo/vector-icons';

export default function WelcomeScreen() {
  const { user, loading, signInWithGoogle } = useAuth();
  const router = useRouter();

  useEffect(() => {
    if (user && !loading) {
      router.replace('/(tabs)/home');
    }
  }, [user, loading]);

  if (loading) {
    return (
      <View style={styles.container}>
        <ActivityIndicator size="large" color="#6366f1" />
      </View>
    );
  }

  return (
    <View style={styles.container}>
      <StatusBar barStyle="light-content" />
      
      <View style={styles.content}>
        {/* App Icon/Logo */}
        <View style={styles.iconContainer}>
          <View style={styles.iconCircle}>
            <Ionicons name="alarm" size={80} color="#6366f1" />
          </View>
        </View>

        {/* App Title */}
        <Text style={styles.title}>Auto Calendar Alarm</Text>
        <Text style={styles.tagline}>Never miss a meeting again</Text>

        {/* Features List */}
        <View style={styles.featuresContainer}>
          <View style={styles.featureItem}>
            <Ionicons name="calendar" size={24} color="#6366f1" />
            <Text style={styles.featureText}>Sync with Google Calendar</Text>
          </View>
          <View style={styles.featureItem}>
            <Ionicons name="notifications" size={24} color="#6366f1" />
            <Text style={styles.featureText}>Smart meeting reminders</Text>
          </View>
          <View style={styles.featureItem}>
            <Ionicons name="settings" size={24} color="#6366f1" />
            <Text style={styles.featureText}>Customizable alarm times</Text>
          </View>
        </View>

        {/* Web OAuth Warning */}
        {Platform.OS === 'web' && (
          <View style={styles.warningBox}>
            <Ionicons name="warning" size={20} color="#f59e0b" />
            <Text style={styles.warningText}>
              Google OAuth is blocked in web preview. Use Demo Mode or test on mobile device.
            </Text>
          </View>
        )}

        {/* Demo Mode Button (Web Only) */}
        {Platform.OS === 'web' && (
          <TouchableOpacity
            style={styles.demoButton}
            onPress={() => router.push('/demo-login')}
            activeOpacity={0.8}
          >
            <View style={styles.buttonContent}>
              <Ionicons name="flask" size={24} color="#fff" />
              <Text style={styles.buttonText}>Try Demo Mode</Text>
            </View>
          </TouchableOpacity>
        )}

        {/* Continue Button */}
        <TouchableOpacity
          style={styles.button}
          onPress={signInWithGoogle}
          activeOpacity={0.8}
        >
          <View style={styles.buttonContent}>
            <Ionicons name="logo-google" size={24} color="#fff" />
            <Text style={styles.buttonText}>Continue with Google</Text>
          </View>
        </TouchableOpacity>

        <Text style={styles.disclaimer}>
          By continuing, you agree to sync your calendar events
        </Text>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#0f172a',
    justifyContent: 'center',
    alignItems: 'center',
  },
  content: {
    flex: 1,
    width: '100%',
    maxWidth: 400,
    justifyContent: 'center',
    alignItems: 'center',
    paddingHorizontal: 24,
  },
  iconContainer: {
    marginBottom: 32,
  },
  iconCircle: {
    width: 160,
    height: 160,
    borderRadius: 80,
    backgroundColor: '#1e293b',
    justifyContent: 'center',
    alignItems: 'center',
    borderWidth: 4,
    borderColor: '#334155',
  },
  title: {
    fontSize: 32,
    fontWeight: 'bold',
    color: '#fff',
    marginBottom: 8,
    textAlign: 'center',
  },
  tagline: {
    fontSize: 18,
    color: '#94a3b8',
    marginBottom: 48,
    textAlign: 'center',
  },
  featuresContainer: {
    width: '100%',
    marginBottom: 32,
  },
  featureItem: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: 12,
  },
  featureText: {
    fontSize: 16,
    color: '#cbd5e1',
    marginLeft: 16,
  },
  warningBox: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#422006',
    padding: 12,
    borderRadius: 8,
    marginBottom: 24,
    borderWidth: 1,
    borderColor: '#78350f',
  },
  warningText: {
    fontSize: 13,
    color: '#fbbf24',
    marginLeft: 8,
    flex: 1,
  },
  demoButton: {
    width: '100%',
    backgroundColor: '#8b5cf6',
    borderRadius: 12,
    paddingVertical: 16,
    marginBottom: 12,
    shadowColor: '#8b5cf6',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.3,
    shadowRadius: 8,
    elevation: 8,
  },
  button: {
    width: '100%',
    backgroundColor: '#6366f1',
    borderRadius: 12,
    paddingVertical: 16,
    marginBottom: 16,
    shadowColor: '#6366f1',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.3,
    shadowRadius: 8,
    elevation: 8,
  },
  buttonContent: {
    flexDirection: 'row',
    justifyContent: 'center',
    alignItems: 'center',
  },
  buttonText: {
    color: '#fff',
    fontSize: 18,
    fontWeight: '600',
    marginLeft: 12,
  },
  disclaimer: {
    fontSize: 12,
    color: '#64748b',
    textAlign: 'center',
    paddingHorizontal: 32,
  },
});