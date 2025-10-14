import React, { useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  ScrollView,
  Alert,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { useRouter } from 'expo-router';

/**
 * Demo/Test Screen
 * Use this to test the app without Google OAuth
 */
export default function DemoScreen() {
  const router = useRouter();
  const [testResults, setTestResults] = useState<string[]>([]);

  const addLog = (message: string) => {
    setTestResults((prev) => [...prev, `${new Date().toLocaleTimeString()}: ${message}`]);
  };

  const testBackendHealth = async () => {
    try {
      addLog('Testing backend health...');
      const response = await fetch('https://nevermiss.preview.emergentagent.com/api/health');
      const data = await response.json();
      addLog(`✅ Backend OK: ${data.status}`);
    } catch (error) {
      addLog(`❌ Backend Error: ${error}`);
    }
  };

  const testBackendAPI = async () => {
    try {
      addLog('Testing backend API...');
      const response = await fetch('https://nevermiss.preview.emergentagent.com/api/');
      const data = await response.json();
      addLog(`✅ API OK: ${data.message}`);
    } catch (error) {
      addLog(`❌ API Error: ${error}`);
    }
  };

  const clearLogs = () => {
    setTestResults([]);
  };

  const goToMainApp = () => {
    router.push('/');
  };

  return (
    <View style={styles.container}>
      <View style={styles.header}>
        <Ionicons name="flask" size={40} color="#6366f1" />
        <Text style={styles.title}>Demo & Testing Mode</Text>
        <Text style={styles.subtitle}>Test the app without OAuth</Text>
      </View>

      <View style={styles.section}>
        <Text style={styles.sectionTitle}>Quick Tests</Text>
        
        <TouchableOpacity style={styles.testButton} onPress={testBackendHealth}>
          <Ionicons name="heart" size={24} color="#6366f1" />
          <Text style={styles.testButtonText}>Test Backend Health</Text>
        </TouchableOpacity>

        <TouchableOpacity style={styles.testButton} onPress={testBackendAPI}>
          <Ionicons name="server" size={24} color="#6366f1" />
          <Text style={styles.testButtonText}>Test Backend API</Text>
        </TouchableOpacity>

        <TouchableOpacity style={styles.testButton} onPress={clearLogs}>
          <Ionicons name="trash" size={24} color="#ef4444" />
          <Text style={[styles.testButtonText, { color: '#ef4444' }]}>Clear Logs</Text>
        </TouchableOpacity>
      </View>

      <View style={styles.logsSection}>
        <Text style={styles.sectionTitle}>Test Results</Text>
        <ScrollView style={styles.logsContainer}>
          {testResults.length === 0 ? (
            <Text style={styles.emptyText}>No tests run yet. Tap a button above to start.</Text>
          ) : (
            testResults.map((log, index) => (
              <Text key={index} style={styles.logText}>
                {log}
              </Text>
            ))
          )}
        </ScrollView>
      </View>

      <TouchableOpacity style={styles.mainAppButton} onPress={goToMainApp}>
        <Ionicons name="arrow-back" size={24} color="#fff" />
        <Text style={styles.mainAppButtonText}>Go to Main App</Text>
      </TouchableOpacity>

      <View style={styles.infoBox}>
        <Text style={styles.infoTitle}>📋 Setup Checklist:</Text>
        <Text style={styles.infoText}>✅ Backend API running</Text>
        <Text style={styles.infoText}>⏳ Supabase tables (check SQL)</Text>
        <Text style={styles.infoText}>⏳ Google OAuth callback URLs</Text>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#0f172a',
    padding: 20,
  },
  header: {
    alignItems: 'center',
    paddingVertical: 32,
  },
  title: {
    fontSize: 28,
    fontWeight: 'bold',
    color: '#fff',
    marginTop: 16,
  },
  subtitle: {
    fontSize: 16,
    color: '#94a3b8',
    marginTop: 8,
  },
  section: {
    marginBottom: 24,
  },
  sectionTitle: {
    fontSize: 20,
    fontWeight: 'bold',
    color: '#fff',
    marginBottom: 16,
  },
  testButton: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#1e293b',
    padding: 16,
    borderRadius: 12,
    marginBottom: 12,
    borderWidth: 1,
    borderColor: '#334155',
  },
  testButtonText: {
    fontSize: 16,
    color: '#fff',
    marginLeft: 12,
    fontWeight: '500',
  },
  logsSection: {
    flex: 1,
    marginBottom: 24,
  },
  logsContainer: {
    backgroundColor: '#1e293b',
    borderRadius: 12,
    padding: 16,
    borderWidth: 1,
    borderColor: '#334155',
  },
  logText: {
    fontSize: 12,
    color: '#cbd5e1',
    fontFamily: 'monospace',
    marginBottom: 8,
  },
  emptyText: {
    fontSize: 14,
    color: '#64748b',
    textAlign: 'center',
    fontStyle: 'italic',
  },
  mainAppButton: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: '#6366f1',
    padding: 16,
    borderRadius: 12,
    marginBottom: 16,
  },
  mainAppButtonText: {
    fontSize: 18,
    fontWeight: '600',
    color: '#fff',
    marginLeft: 12,
  },
  infoBox: {
    backgroundColor: '#312e81',
    padding: 16,
    borderRadius: 12,
    borderWidth: 1,
    borderColor: '#4c1d95',
  },
  infoTitle: {
    fontSize: 16,
    fontWeight: 'bold',
    color: '#e0e7ff',
    marginBottom: 8,
  },
  infoText: {
    fontSize: 14,
    color: '#c7d2fe',
    marginBottom: 4,
  },
});
