import React, { useEffect, useRef } from 'react';
import { View, ActivityIndicator, StyleSheet, Text } from 'react-native';
import { useRouter, useLocalSearchParams } from 'expo-router';
import api from '../utils/api';
import { useAuthStore } from '../store/authStore';

export default function AuthCallback() {
  const router = useRouter();
  const params = useLocalSearchParams();
  const { setUser, setIsAuthenticated } = useAuthStore();
  const hasProcessed = useRef(false);

  useEffect(() => {
    if (hasProcessed.current) return;
    hasProcessed.current = true;

    const processAuth = async () => {
      try {
        // Get session_id from URL fragment
        let sessionId = params.session_id as string;
        
        // If not in params, check window.location.hash
        if (!sessionId && typeof window !== 'undefined') {
          const hash = window.location.hash;
          const match = hash.match(/session_id=([^&]+)/);
          if (match) {
            sessionId = match[1];
          }
        }

        if (!sessionId) {
          throw new Error('No session_id found');
        }

        // Exchange session_id for session_token
        const response = await api.post('/auth/session', { session_id: sessionId });
        
        if (response.data.user) {
          setUser(response.data.user);
          setIsAuthenticated(true);
          
          // Navigate based on profile completion
          if (response.data.user.profile_completed) {
            router.replace('/(tabs)/feed');
          } else {
            router.replace('/onboarding');
          }
        }
      } catch (error) {
        console.error('Auth error:', error);
        router.replace('/');
      }
    };

    processAuth();
  }, []);

  return (
    <View style={styles.container}>
      <ActivityIndicator size="large" color="#6366F1" />
      <Text style={styles.text}>Autenticando...</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: '#0F172A',
  },
  text: {
    marginTop: 16,
    color: '#94A3B8',
    fontSize: 16,
  },
});
