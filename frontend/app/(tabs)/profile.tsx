import React, { useEffect, useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  Alert,
  ActivityIndicator,
} from 'react-native';
import { useRouter } from 'expo-router';
import { Ionicons } from '@expo/vector-icons';
import { useAuthStore } from '../../store/authStore';
import api from '../../utils/api';

export default function Profile() {
  const router = useRouter();
  const { user, setUser, logout } = useAuthStore();
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    loadUserData();
  }, []);

  const loadUserData = async () => {
    try {
      const response = await api.get('/auth/me');
      if (response.data) {
        setUser(response.data);
      }
    } catch (error) {
      console.error('Error loading user:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleLogout = async () => {
    console.log('=== LOGOUT CLICKED ===');
    try {
      setLoading(true);
      console.log('Calling logout API...');
      await api.post('/auth/logout');
      console.log('Logout API success');
      logout();
      setUser(null);
      console.log('Navigating to home...');
      router.replace('/');
      console.log('Navigation complete');
    } catch (error) {
      console.error('Logout error:', error);
      // Even if API fails, logout locally
      logout();
      setUser(null);
      router.replace('/');
    } finally {
      setLoading(false);
    }
  };

  const handleEditProfile = () => {
    router.push('/onboarding');
  };

  if (loading) {
    return (
      <View style={styles.container}>
        <View style={styles.header}>
          <Text style={styles.headerTitle}>Perfil</Text>
        </View>
        <View style={styles.loadingContainer}>
          <ActivityIndicator size="large" color="#6366F1" />
        </View>
      </View>
    );
  }

  if (!user) {
    return (
      <View style={styles.container}>
        <View style={styles.header}>
          <Text style={styles.headerTitle}>Perfil</Text>
        </View>
        <View style={styles.emptyState}>
          <Ionicons name="person-outline" size={64} color="#64748B" />
          <Text style={styles.emptyTitle}>Não autenticado</Text>
          <TouchableOpacity
            style={styles.loginButton}
            onPress={() => router.replace('/')}
          >
            <Text style={styles.loginButtonText}>Fazer Login</Text>
          </TouchableOpacity>
        </View>
      </View>
    );
  }

  return (
    <View style={styles.container}>
      <View style={styles.header}>
        <Text style={styles.headerTitle}>Perfil</Text>
        <TouchableOpacity 
          onPress={() => {
            console.log('LOGOUT BUTTON PRESSED!');
            alert('Botão clicado! Fazendo logout...');
            handleLogout();
          }}
          style={styles.logoutButton}
        >
          <Ionicons name="log-out-outline" size={24} color="#fff" />
        </TouchableOpacity>
      </View>

      <ScrollView
        style={styles.scrollView}
        contentContainerStyle={styles.scrollContent}
      >
        {/* User Info */}
        <View style={styles.userCard}>
          {user.picture ? (
            <View style={styles.avatar}>
              <Text style={styles.avatarText}>
                {user.name.charAt(0).toUpperCase()}
              </Text>
            </View>
          ) : (
            <View style={styles.avatar}>
              <Ionicons name="person" size={32} color="#fff" />
            </View>
          )}
          <Text style={styles.userName}>{user.name}</Text>
          <Text style={styles.userEmail}>{user.email}</Text>
          
          {user.profile_completed ? (
            <View style={styles.completeBadge}>
              <Ionicons name="checkmark-circle" size={16} color="#10B981" />
              <Text style={styles.completeBadgeText}>Perfil Completo</Text>
            </View>
          ) : (
            <View style={styles.incompleteBadge}>
              <Ionicons name="alert-circle" size={16} color="#F59E0B" />
              <Text style={styles.incompleteBadgeText}>Perfil Incompleto</Text>
            </View>
          )}
        </View>

        {/* Profile Details */}
        {user.profile && (
          <View style={styles.section}>
            <Text style={styles.sectionTitle}>Informações Profissionais</Text>
            
            {user.profile.age && (
              <View style={styles.infoRow}>
                <Ionicons name="person-outline" size={20} color="#94A3B8" />
                <View style={styles.infoContent}>
                  <Text style={styles.infoLabel}>Idade</Text>
                  <Text style={styles.infoValue}>{user.profile.age} anos</Text>
                </View>
              </View>
            )}

            {user.profile.country && (
              <View style={styles.infoRow}>
                <Ionicons name="globe-outline" size={20} color="#94A3B8" />
                <View style={styles.infoContent}>
                  <Text style={styles.infoLabel}>País</Text>
                  <Text style={styles.infoValue}>{user.profile.country}</Text>
                </View>
              </View>
            )}

            {user.profile.area && (
              <View style={styles.infoRow}>
                <Ionicons name="briefcase-outline" size={20} color="#94A3B8" />
                <View style={styles.infoContent}>
                  <Text style={styles.infoLabel}>Área</Text>
                  <Text style={styles.infoValue}>{user.profile.area}</Text>
                </View>
              </View>
            )}

            {user.profile.experience_years !== undefined && (
              <View style={styles.infoRow}>
                <Ionicons name="time-outline" size={20} color="#94A3B8" />
                <View style={styles.infoContent}>
                  <Text style={styles.infoLabel}>Experiência</Text>
                  <Text style={styles.infoValue}>
                    {user.profile.experience_years} anos
                  </Text>
                </View>
              </View>
            )}

            {user.profile.english_level && (
              <View style={styles.infoRow}>
                <Ionicons name="language-outline" size={20} color="#94A3B8" />
                <View style={styles.infoContent}>
                  <Text style={styles.infoLabel}>Inglês</Text>
                  <Text style={styles.infoValue}>{user.profile.english_level}</Text>
                </View>
              </View>
            )}

            {user.profile.immigration_status && (
              <View style={styles.infoRow}>
                <Ionicons name="airplane-outline" size={20} color="#94A3B8" />
                <View style={styles.infoContent}>
                  <Text style={styles.infoLabel}>Status de Imigração</Text>
                  <Text style={styles.infoValue}>
                    {user.profile.immigration_status}
                  </Text>
                </View>
              </View>
            )}

            {user.profile.availability && (
              <View style={styles.infoRow}>
                <Ionicons name="calendar-outline" size={20} color="#94A3B8" />
                <View style={styles.infoContent}>
                  <Text style={styles.infoLabel}>Disponibilidade</Text>
                  <Text style={styles.infoValue}>{user.profile.availability}</Text>
                </View>
              </View>
            )}

            {user.profile.resume_base64 && (
              <View style={styles.infoRow}>
                <Ionicons name="document-text-outline" size={20} color="#94A3B8" />
                <View style={styles.infoContent}>
                  <Text style={styles.infoLabel}>Currículo</Text>
                  <Text style={styles.infoValue}>✓ Enviado</Text>
                </View>
              </View>
            )}
          </View>
        )}

        {/* Actions */}
        <View style={styles.section}>
          <TouchableOpacity
            style={styles.actionButton}
            onPress={handleEditProfile}
          >
            <Ionicons name="create-outline" size={20} color="#6366F1" />
            <Text style={styles.actionButtonText}>Editar Perfil</Text>
          </TouchableOpacity>
          
          <TouchableOpacity
            style={styles.logoutActionButton}
            onPress={() => {
              console.log('LOGOUT BUTTON PRESSED FROM SCREEN!');
              handleLogout();
            }}
          >
            <Ionicons name="log-out-outline" size={20} color="#EF4444" />
            <Text style={styles.logoutActionButtonText}>Sair da Conta</Text>
          </TouchableOpacity>
        </View>

        {/* App Info */}
        <View style={styles.footer}>
          <Text style={styles.footerText}>🇨🇦 Joply v1.0.0</Text>
          <Text style={styles.footerText}>Seu caminho ao PR começa aqui</Text>
        </View>
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#0F172A',
  },
  loadingContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
  },
  emptyState: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    paddingHorizontal: 48,
  },
  emptyTitle: {
    fontSize: 20,
    fontWeight: '600',
    color: '#fff',
    marginTop: 16,
    marginBottom: 24,
  },
  loginButton: {
    backgroundColor: '#6366F1',
    paddingHorizontal: 24,
    paddingVertical: 12,
    borderRadius: 8,
  },
  loginButtonText: {
    color: '#fff',
    fontSize: 14,
    fontWeight: '600',
  },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingHorizontal: 24,
    paddingTop: 60,
    paddingBottom: 24,
  },
  logoutButton: {
    backgroundColor: '#EF4444',
    padding: 12,
    borderRadius: 12,
  },
  headerTitle: {
    fontSize: 28,
    fontWeight: 'bold',
    color: '#fff',
  },
  scrollView: {
    flex: 1,
  },
  scrollContent: {
    paddingHorizontal: 24,
    paddingBottom: 40,
  },
  userCard: {
    backgroundColor: '#1E293B',
    borderRadius: 16,
    padding: 24,
    alignItems: 'center',
    marginBottom: 24,
    borderWidth: 1,
    borderColor: '#334155',
  },
  avatar: {
    width: 80,
    height: 80,
    borderRadius: 40,
    backgroundColor: '#6366F1',
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 16,
  },
  avatarText: {
    fontSize: 32,
    fontWeight: 'bold',
    color: '#fff',
  },
  userName: {
    fontSize: 24,
    fontWeight: 'bold',
    color: '#fff',
    marginBottom: 4,
  },
  userEmail: {
    fontSize: 14,
    color: '#94A3B8',
    marginBottom: 12,
  },
  completeBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#064E3B',
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 12,
  },
  completeBadgeText: {
    color: '#10B981',
    fontSize: 12,
    fontWeight: '600',
    marginLeft: 4,
  },
  incompleteBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#78350F',
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 12,
  },
  incompleteBadgeText: {
    color: '#F59E0B',
    fontSize: 12,
    fontWeight: '600',
    marginLeft: 4,
  },
  section: {
    marginBottom: 24,
  },
  sectionTitle: {
    fontSize: 18,
    fontWeight: '600',
    color: '#fff',
    marginBottom: 16,
  },
  infoRow: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#1E293B',
    borderRadius: 12,
    padding: 16,
    marginBottom: 8,
    borderWidth: 1,
    borderColor: '#334155',
  },
  infoContent: {
    marginLeft: 12,
    flex: 1,
  },
  infoLabel: {
    fontSize: 12,
    color: '#94A3B8',
    marginBottom: 2,
  },
  infoValue: {
    fontSize: 16,
    color: '#fff',
    fontWeight: '500',
  },
  actionButton: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: '#1E293B',
    borderWidth: 1,
    borderColor: '#6366F1',
    borderRadius: 12,
    padding: 16,
  },
  actionButtonText: {
    fontSize: 16,
    fontWeight: '600',
    color: '#6366F1',
    marginLeft: 8,
  },
  logoutActionButton: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: '#1E293B',
    borderWidth: 1,
    borderColor: '#EF4444',
    borderRadius: 12,
    padding: 16,
    marginTop: 12,
  },
  logoutActionButtonText: {
    fontSize: 16,
    fontWeight: '600',
    color: '#EF4444',
    marginLeft: 8,
  },
  footer: {
    alignItems: 'center',
    paddingTop: 24,
  },
  footerText: {
    fontSize: 12,
    color: '#64748B',
    marginBottom: 4,
  },
  buttonDisabled: {
    opacity: 0.5,
  },
});
