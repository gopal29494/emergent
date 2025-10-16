import React, { useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  ScrollView,
  StatusBar,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { useRouter } from 'expo-router';
import AsyncStorage from '@react-native-async-storage/async-storage';

/**
 * Demo Login Screen - For Web Preview Testing
 * Bypasses Google OAuth for testing purposes
 */
export default function DemoLoginScreen() {
  const router = useRouter();
  const [loading, setLoading] = useState(false);

  const handleDemoLogin = async () => {
    setLoading(true);
    
    // Create demo user
    const demoUser = {
      id: 'demo-user-123',
      google_id: 'demo-google-id',
      email: 'demo@example.com',
      name: 'Demo User',
      access_token: 'demo-access-token',
    };

    try {
      await AsyncStorage.setItem('user', JSON.stringify(demoUser));
      
      // Navigate to home
      setTimeout(() => {
        router.replace('/(tabs)/home');
      }, 500);
    } catch (error) {
      console.error('Demo login error:', error);
      alert('Failed to create demo session');
      setLoading(false);
    }
  };

  return (
    <View style={styles.container}>
      <StatusBar barStyle="light-content" />
      
      <ScrollView 
        contentContainerStyle={styles.scrollContent}
        showsVerticalScrollIndicator={false}
      >
        {/* Header */}
        <View style={styles.header}>
          <View style={styles.iconCircle}>
            <Ionicons name="flask" size={60} color="#6366f1" />
          </View>
          <Text style={styles.title}>Demo Mode</Text>
          <Text style={styles.subtitle}>Test the app without Google OAuth</Text>
        </View>

        {/* Info Box */}
        <View style={styles.infoBox}>
          <Ionicons name="information-circle" size={24} color="#3b82f6" />
          <Text style={styles.infoText}>
            Google OAuth doesn't work in web preview due to browser security restrictions. 
            Use this demo mode to explore the app.
          </Text>
        </View>

        {/* Why This Happens */}
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Why OAuth is Blocked:</Text>
          <View style={styles.reasonItem}>
            <Ionicons name="close-circle" size={20} color="#ef4444" />
            <Text style={styles.reasonText}>
              Google blocks OAuth in iframe/embedded contexts
            </Text>
          </View>
          <View style={styles.reasonItem}>
            <Ionicons name="close-circle" size={20} color="#ef4444" />
            <Text style={styles.reasonText}>
              Web preview runs in restricted environment
            </Text>
          </View>
          <View style={styles.reasonItem}>
            <Ionicons name="close-circle" size={20} color="#ef4444" />
            <Text style={styles.reasonText}>
              ERR_BLOCKED_BY_RESPONSE is a security feature
            </Text>
          </View>
        </View>

        {/* Real OAuth Works On */}
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>✅ OAuth Works On:</Text>
          <View style={styles.workItem}>
            <Ionicons name="phone-portrait" size={20} color="#10b981" />
            <Text style={styles.workText}>
              Mobile devices with Expo Go app
            </Text>
          </View>
          <View style={styles.workItem}>
            <Ionicons name="cube" size={20} color="#10b981" />
            <Text style={styles.workText}>
              Standalone APK/IPA builds
            </Text>
          </View>
          <View style={styles.workItem}>
            <Ionicons name="globe" size={20} color="#10b981" />
            <Text style={styles.workText}>
              Production web apps (not preview)
            </Text>
          </View>
        </View>

        {/* Demo Login Button */}
        <TouchableOpacity
          style={styles.demoButton}
          onPress={handleDemoLogin}
          disabled={loading}
          activeOpacity={0.8}
        >
          <View style={styles.buttonContent}>
            <Ionicons name="play-circle" size={24} color="#fff" />
            <Text style={styles.buttonText}>
              {loading ? 'Loading...' : 'Enter Demo Mode'}
            </Text>
          </View>
        </TouchableOpacity>

        <Text style={styles.note}>
          Note: Demo mode uses mock data for testing the UI
        </Text>

        {/* Test on Mobile */}
        <View style={styles.mobileBox}>
          <Text style={styles.mobileTitle}>📱 For Real OAuth Testing:</Text>
          <Text style={styles.mobileText}>
            1. Download Expo Go on your phone{'\n'}
            2. Scan the QR code from dev server{'\n'}
            3. Click "Continue with Google"{'\n'}
            4. OAuth will work perfectly!
          </Text>
          
          <View style={styles.linkContainer}>
            <Text style={styles.linkText}>iOS: App Store</Text>
            <Text style={styles.linkText}>Android: Play Store</Text>
          </View>
        </View>
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#0f172a',
  },
  scrollContent: {
    padding: 24,
    paddingBottom: 40,
  },
  header: {
    alignItems: 'center',
    marginBottom: 32,
    marginTop: 20,
  },
  iconCircle: {
    width: 120,
    height: 120,
    borderRadius: 60,
    backgroundColor: '#1e293b',
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: 16,
    borderWidth: 3,
    borderColor: '#334155',
  },
  title: {
    fontSize: 32,
    fontWeight: 'bold',
    color: '#fff',
    marginBottom: 8,
  },
  subtitle: {
    fontSize: 16,
    color: '#94a3b8',
    textAlign: 'center',
  },
  infoBox: {
    flexDirection: 'row',
    backgroundColor: '#1e3a8a',
    padding: 16,
    borderRadius: 12,
    marginBottom: 24,
    borderWidth: 1,
    borderColor: '#3b82f6',
  },
  infoText: {
    flex: 1,
    fontSize: 14,
    color: '#93c5fd',
    marginLeft: 12,
    lineHeight: 20,
  },
  section: {
    marginBottom: 24,
  },
  sectionTitle: {
    fontSize: 18,
    fontWeight: 'bold',
    color: '#fff',
    marginBottom: 12,
  },
  reasonItem: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 8,
  },
  reasonText: {
    fontSize: 14,
    color: '#cbd5e1',
    marginLeft: 12,
    flex: 1,
  },
  workItem: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 8,
  },
  workText: {
    fontSize: 14,
    color: '#cbd5e1',
    marginLeft: 12,
    flex: 1,
  },
  demoButton: {
    backgroundColor: '#6366f1',
    borderRadius: 12,
    paddingVertical: 16,
    marginTop: 8,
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
  note: {
    fontSize: 12,
    color: '#64748b',
    textAlign: 'center',
    marginBottom: 24,
    fontStyle: 'italic',
  },
  mobileBox: {
    backgroundColor: '#14532d',
    padding: 20,
    borderRadius: 12,
    borderWidth: 1,
    borderColor: '#166534',
  },
  mobileTitle: {
    fontSize: 18,
    fontWeight: 'bold',
    color: '#86efac',
    marginBottom: 12,
  },
  mobileText: {
    fontSize: 14,
    color: '#bbf7d0',
    lineHeight: 22,
    marginBottom: 16,
  },
  linkContainer: {
    flexDirection: 'row',
    justifyContent: 'space-around',
  },
  linkText: {
    fontSize: 13,
    color: '#4ade80',
    fontWeight: '600',
  },
});
