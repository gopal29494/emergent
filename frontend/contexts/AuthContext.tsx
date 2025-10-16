import React, { createContext, useContext, useState, useEffect, ReactNode } from 'react';
import * as Google from 'expo-auth-session/providers/google';
import * as WebBrowser from 'expo-web-browser';
import AsyncStorage from '@react-native-async-storage/async-storage';
import axios from 'axios';
import Constants from 'expo-constants';
import { User } from '../lib/types';
import { Platform } from 'react-native';
import * as AuthSession from 'expo-auth-session';

// Only complete auth session on native platforms
if (Platform.OS !== 'web') {
  WebBrowser.maybeCompleteAuthSession();
}

interface AuthContextType {
  user: User | null;
  loading: boolean;
  signInWithGoogle: () => Promise<void>;
  signOut: () => Promise<void>;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

export const AuthProvider = ({ children }: { children: ReactNode }) => {
  const [user, setUser] = useState<User | null>(null);
  const [loading, setLoading] = useState(true);

  const backendUrl = Constants.expoConfig?.extra?.EXPO_PUBLIC_BACKEND_URL || process.env.EXPO_PUBLIC_BACKEND_URL;

  // Create proper redirect URI
  const redirectUri = Platform.OS === 'web' 
    ? 'https://nevermiss.preview.emergentagent.com'
    : AuthSession.makeRedirectUri({
        scheme: 'autocalendaralarm',
        path: 'auth'
      });

  const config = {
    androidClientId: process.env.EXPO_PUBLIC_GOOGLE_ANDROID_CLIENT_ID,
    iosClientId: process.env.EXPO_PUBLIC_GOOGLE_IOS_CLIENT_ID,
    webClientId: process.env.EXPO_PUBLIC_GOOGLE_WEB_CLIENT_ID,
    redirectUri: redirectUri,
  };

  const [request, response, promptAsync] = Google.useAuthRequest(config);

  useEffect(() => {
    loadUser();
  }, []);

  useEffect(() => {
    if (response?.type === 'success') {
      const { authentication } = response;
      if (authentication?.accessToken) {
        handleGoogleLogin(authentication.accessToken);
      }
    } else if (response?.type === 'error') {
      console.error('Google OAuth error:', response.error);
      alert('Login failed: ' + (response.error?.message || 'Unknown error'));
    }
  }, [response]);

  const loadUser = async () => {
    try {
      const userData = await AsyncStorage.getItem('user');
      if (userData) {
        setUser(JSON.parse(userData));
      }
    } catch (error) {
      console.error('Error loading user:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleGoogleLogin = async (accessToken: string) => {
    try {
      // Get user info from Google
      const userInfoResponse = await axios.get(
        'https://www.googleapis.com/oauth2/v2/userinfo',
        {
          headers: { Authorization: `Bearer ${accessToken}` },
        }
      );

      const { id, email, name } = userInfoResponse.data;

      // Save to backend
      const loginResponse = await axios.post(`${backendUrl}/api/auth/login`, {
        google_id: id,
        email: email,
        name: name,
        access_token: accessToken,
      });

      const userData: User = {
        id: loginResponse.data.user_id,
        google_id: id,
        email: email,
        name: name,
        access_token: accessToken,
      };

      await AsyncStorage.setItem('user', JSON.stringify(userData));
      setUser(userData);
    } catch (error: any) {
      console.error('Login error:', error);
      const errorMsg = error.response?.data?.detail || error.message || 'Login failed';
      alert('Login failed: ' + errorMsg);
    }
  };

  const signInWithGoogle = async () => {
    try {
      if (Platform.OS === 'web') {
        // For web, show warning
        alert('⚠️ Google OAuth on web has limitations. For best experience, use Expo Go app on your mobile device!\n\nDownload Expo Go and scan the QR code to test on your phone.');
      }
      const result = await promptAsync();
      if (result.type === 'dismiss' || result.type === 'cancel') {
        console.log('User cancelled login');
      }
    } catch (error: any) {
      console.error('Sign in error:', error);
      alert('Sign in failed: ' + (error.message || 'Unknown error'));
    }
  };

  const signOut = async () => {
    try {
      await AsyncStorage.removeItem('user');
      setUser(null);
    } catch (error) {
      console.error('Sign out error:', error);
    }
  };

  return (
    <AuthContext.Provider value={{ user, loading, signInWithGoogle, signOut }}>
      {children}
    </AuthContext.Provider>
  );
};

export const useAuth = () => {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error('useAuth must be used within AuthProvider');
  }
  return context;
};