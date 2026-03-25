import React, { useEffect, useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  ActivityIndicator,
  RefreshControl,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import api from '../../utils/api';

interface Match {
  match: {
    match_id: string;
    compatibility_score: number;
    created_at: string;
  };
  job: {
    job_id: string;
    company_name: string;
    title: string;
    location: string;
    province: string;
    salary: string;
    sponsorship: boolean;
    area: string;
  };
}

export default function Matches() {
  const [matches, setMatches] = useState<Match[]>([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);

  useEffect(() => {
    loadMatches();
  }, []);

  const loadMatches = async () => {
    try {
      const response = await api.get('/matches');
      setMatches(response.data || []);
    } catch (error) {
      console.error('Error loading matches:', error);
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  };

  const onRefresh = () => {
    setRefreshing(true);
    loadMatches();
  };

  if (loading) {
    return (
      <View style={styles.container}>
        <View style={styles.header}>
          <Text style={styles.headerTitle}>Meus Matches</Text>
        </View>
        <View style={styles.loadingContainer}>
          <ActivityIndicator size="large" color="#6366F1" />
        </View>
      </View>
    );
  }

  return (
    <View style={styles.container}>
      <View style={styles.header}>
        <Text style={styles.headerTitle}>Meus Matches</Text>
        <View style={styles.matchCount}>
          <Text style={styles.matchCountText}>{matches.length}</Text>
        </View>
      </View>

      {matches.length === 0 ? (
        <View style={styles.emptyState}>
          <Ionicons name="heart-outline" size={64} color="#64748B" />
          <Text style={styles.emptyTitle}>Nenhum match ainda</Text>
          <Text style={styles.emptyText}>
            Comece a explorar vagas no feed para criar seus matches
          </Text>
        </View>
      ) : (
        <ScrollView
          style={styles.scrollView}
          contentContainerStyle={styles.scrollContent}
          refreshControl={
            <RefreshControl
              refreshing={refreshing}
              onRefresh={onRefresh}
              tintColor="#6366F1"
            />
          }
        >
          {matches.map((match) => (
            <View key={match.match.match_id} style={styles.matchCard}>
              <View style={styles.matchHeader}>
                <View style={styles.companyBadge}>
                  <Text style={styles.companyInitials}>
                    {match.job.company_name.substring(0, 2).toUpperCase()}
                  </Text>
                </View>
                <View style={styles.matchInfo}>
                  <Text style={styles.jobTitle}>{match.job.title}</Text>
                  <Text style={styles.companyName}>{match.job.company_name}</Text>
                </View>
                <View style={styles.compatibilityBadge}>
                  <Text style={styles.compatibilityText}>
                    {match.match.compatibility_score}%
                  </Text>
                </View>
              </View>

              <View style={styles.matchDetails}>
                <View style={styles.detailRow}>
                  <Ionicons name="location" size={16} color="#94A3B8" />
                  <Text style={styles.detailText}>
                    {match.job.location}, {match.job.province}
                  </Text>
                </View>
                <View style={styles.detailRow}>
                  <Ionicons name="cash" size={16} color="#94A3B8" />
                  <Text style={styles.detailText}>{match.job.salary}</Text>
                </View>
                <View style={styles.detailRow}>
                  <Ionicons name="briefcase" size={16} color="#94A3B8" />
                  <Text style={styles.detailText}>{match.job.area}</Text>
                </View>
              </View>

              {match.job.sponsorship && (
                <View style={styles.sponsorshipBadge}>
                  <Ionicons name="checkmark-circle" size={16} color="#10B981" />
                  <Text style={styles.sponsorshipText}>Patrocínio Confirmado</Text>
                </View>
              )}

              <View style={styles.matchFooter}>
                <Text style={styles.matchDate}>
                  Match em {new Date(match.match.created_at).toLocaleDateString('pt-BR')}
                </Text>
              </View>
            </View>
          ))}
        </ScrollView>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#0F172A',
  },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingHorizontal: 24,
    paddingTop: 60,
    paddingBottom: 24,
  },
  headerTitle: {
    fontSize: 28,
    fontWeight: 'bold',
    color: '#fff',
  },
  matchCount: {
    backgroundColor: '#6366F1',
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 12,
  },
  matchCountText: {
    color: '#fff',
    fontSize: 14,
    fontWeight: '600',
  },
  loadingContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
  },
  scrollView: {
    flex: 1,
  },
  scrollContent: {
    paddingHorizontal: 24,
    paddingBottom: 24,
  },
  matchCard: {
    backgroundColor: '#1E293B',
    borderRadius: 16,
    padding: 20,
    marginBottom: 16,
    borderWidth: 1,
    borderColor: '#334155',
  },
  matchHeader: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    marginBottom: 16,
  },
  companyBadge: {
    width: 48,
    height: 48,
    backgroundColor: '#334155',
    borderRadius: 24,
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: 12,
  },
  companyInitials: {
    color: '#fff',
    fontSize: 16,
    fontWeight: 'bold',
  },
  matchInfo: {
    flex: 1,
  },
  jobTitle: {
    fontSize: 18,
    fontWeight: '600',
    color: '#fff',
    marginBottom: 4,
  },
  companyName: {
    fontSize: 14,
    color: '#94A3B8',
  },
  compatibilityBadge: {
    backgroundColor: '#6366F1',
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: 12,
  },
  compatibilityText: {
    color: '#fff',
    fontSize: 12,
    fontWeight: '600',
  },
  matchDetails: {
    marginBottom: 16,
  },
  detailRow: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 8,
  },
  detailText: {
    fontSize: 14,
    color: '#E2E8F0',
    marginLeft: 8,
  },
  sponsorshipBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#064E3B',
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 6,
    alignSelf: 'flex-start',
    marginBottom: 12,
  },
  sponsorshipText: {
    color: '#10B981',
    fontSize: 12,
    fontWeight: '600',
    marginLeft: 4,
  },
  matchFooter: {
    borderTopWidth: 1,
    borderTopColor: '#334155',
    paddingTop: 12,
  },
  matchDate: {
    fontSize: 12,
    color: '#64748B',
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
    marginBottom: 8,
  },
  emptyText: {
    fontSize: 14,
    color: '#94A3B8',
    textAlign: 'center',
  },
});
