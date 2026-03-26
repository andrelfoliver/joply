import React, { useEffect, useState, useRef } from 'react';
import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  ActivityIndicator,
  Animated,
  PanResponder,
  Dimensions,
  ScrollView,
  ImageBackground,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { LinearGradient } from 'expo-linear-gradient';
import { useAuthStore } from '../../store/authStore';
import api from '../../utils/api';

const { width: SCREEN_WIDTH } = Dimensions.get('window');
const SWIPE_THRESHOLD = 120;

interface Job {
  job_id: string;
  company_name: string;
  title: string;
  location: string;
  province: string;
  salary: string;
  description: string;
  sponsorship: boolean;
  noc_code?: string;
  clb_required?: string;
  stream_type?: string;
  area: string;
}

interface JobWithScore {
  job: Job;
  compatibility_score: number;
}

// Map areas to professional images
const getJobImage = (area: string) => {
  const imageMap: { [key: string]: string } = {
    'Saúde': 'https://images.pexels.com/photos/5722166/pexels-photo-5722166.jpeg?auto=compress&cs=tinysrgb&w=800',
    'Construção': 'https://images.pexels.com/photos/8159/pexels-photo.jpg?auto=compress&cs=tinysrgb&w=800',
    'TI / Dados': 'https://images.unsplash.com/photo-1551434678-e076c223a692?w=800&q=80',
    'Educação (ECE)': 'https://images.pexels.com/photos/3727513/pexels-photo-3727513.jpeg?auto=compress&cs=tinysrgb&w=800',
    'Hospitalidade': 'https://images.pexels.com/photos/3727513/pexels-photo-3727513.jpeg?auto=compress&cs=tinysrgb&w=800',
    'Engenharia': 'https://images.pexels.com/photos/8159/pexels-photo.jpg?auto=compress&cs=tinysrgb&w=800',
  };
  return imageMap[area] || 'https://images.pexels.com/photos/3727513/pexels-photo-3727513.jpeg?auto=compress&cs=tinysrgb&w=800';
};

export default function Feed() {
  const { user } = useAuthStore();
  const [jobs, setJobs] = useState<JobWithScore[]>([]);
  const [currentIndex, setCurrentIndex] = useState(0);
  const [loading, setLoading] = useState(true);
  const [filters, setFilters] = useState({
    sponsorship: true,
  });
  const [showFilters, setShowFilters] = useState(false);

  const position = useRef(new Animated.ValueXY()).current;
  const rotate = position.x.interpolate({
    inputRange: [-SCREEN_WIDTH / 2, 0, SCREEN_WIDTH / 2],
    outputRange: ['-10deg', '0deg', '10deg'],
    extrapolate: 'clamp',
  });

  const likeOpacity = position.x.interpolate({
    inputRange: [0, SWIPE_THRESHOLD],
    outputRange: [0, 1],
    extrapolate: 'clamp',
  });

  const nopeOpacity = position.x.interpolate({
    inputRange: [-SWIPE_THRESHOLD, 0],
    outputRange: [1, 0],
    extrapolate: 'clamp',
  });

  useEffect(() => {
    loadJobs();
  }, [filters]);

  const loadJobs = async () => {
    try {
      setLoading(true);
      const params: any = {};
      if (filters.sponsorship !== null) params.sponsorship = filters.sponsorship;

      const response = await api.get('/jobs/feed/next', { params });
      setJobs(response.data || []);
      setCurrentIndex(0);
    } catch (error) {
      console.error('Error loading jobs:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleSwipe = async (direction: 'interested' | 'passed') => {
    if (currentIndex >= jobs.length) return;

    const currentJob = jobs[currentIndex];

    try {
      await api.post('/matches', {
        job_id: currentJob.job.job_id,
        status: direction,
      });

      setCurrentIndex(currentIndex + 1);
      position.setValue({ x: 0, y: 0 });

      if (currentIndex >= jobs.length - 2) {
        loadJobs();
      }
    } catch (error) {
      console.error('Error creating match:', error);
    }
  };

  const panResponder = useRef(
    PanResponder.create({
      onStartShouldSetPanResponder: () => true,
      onPanResponderMove: (_, gesture) => {
        position.setValue({ x: gesture.dx, y: gesture.dy });
      },
      onPanResponderRelease: (_, gesture) => {
        if (gesture.dx > SWIPE_THRESHOLD) {
          Animated.spring(position, {
            toValue: { x: SCREEN_WIDTH + 100, y: gesture.dy },
            useNativeDriver: false,
          }).start(() => handleSwipe('interested'));
        } else if (gesture.dx < -SWIPE_THRESHOLD) {
          Animated.spring(position, {
            toValue: { x: -SCREEN_WIDTH - 100, y: gesture.dy },
            useNativeDriver: false,
          }).start(() => handleSwipe('passed'));
        } else {
          Animated.spring(position, {
            toValue: { x: 0, y: 0 },
            friction: 4,
            useNativeDriver: false,
          }).start();
        }
      },
    })
  ).current;

  if (loading && currentIndex === 0) {
    return (
      <View style={styles.container}>
        <ActivityIndicator size=\"large\" color=\"#6366F1\" />
      </View>
    );
  }

  const currentJob = jobs[currentIndex];

  if (!currentJob) {
    return (
      <View style={styles.container}>
        <View style={styles.header}>
          <Text style={styles.headerTitle}>🇨🇦 Joply</Text>
          <TouchableOpacity onPress={() => setShowFilters(!showFilters)}>
            <Ionicons name=\"options\" size={24} color=\"#fff\" />
          </TouchableOpacity>
        </View>
        <View style={styles.emptyState}>
          <Ionicons name=\"briefcase-outline\" size={64} color=\"#64748B\" />
          <Text style={styles.emptyTitle}>Sem vagas disponíveis</Text>
          <Text style={styles.emptyText}>Ajuste seus filtros ou volte mais tarde</Text>
          <TouchableOpacity style={styles.reloadButton} onPress={loadJobs}>
            <Text style={styles.reloadButtonText}>Recarregar</Text>
          </TouchableOpacity>
        </View>
      </View>
    );
  }

  return (
    <View style={styles.container}>
      <View style={styles.header}>
        <Text style={styles.headerTitle}>🇨🇦 Joply</Text>
        <View style={styles.headerRight}>
          <Text style={styles.jobCount}>{jobs.length - currentIndex} vagas</Text>
          <TouchableOpacity onPress={() => setShowFilters(!showFilters)}>
            <Ionicons name=\"options\" size={24} color=\"#fff\" />
          </TouchableOpacity>
        </View>
      </View>

      {showFilters && (
        <View style={styles.filtersPanel}>
          <TouchableOpacity
            style={[styles.filterChip, filters.sponsorship && styles.filterChipActive]}
            onPress={() => setFilters({ sponsorship: !filters.sponsorship })}
          >
            <Ionicons name=\"shield-checkmark\" size={16} color={filters.sponsorship ? \"#fff\" : \"#94A3B8\"} />
            <Text style={[styles.filterChipText, filters.sponsorship && styles.filterChipTextActive]}>
              Sponsorship
            </Text>
          </TouchableOpacity>
        </View>
      )}

      <View style={styles.cardContainer}>
        <Animated.View
          {...panResponder.panHandlers}
          style={[
            styles.card,
            {
              transform: [
                { translateX: position.x },
                { translateY: position.y },
                { rotate },
              ],
            },
          ]}
        >
          {/* Background Image */}
          <ImageBackground
            source={{ uri: getJobImage(currentJob.job.area) }}
            style={styles.cardImage}
            resizeMode=\"cover\"
          >
            {/* Dark Gradient Overlay */}
            <LinearGradient
              colors={['rgba(0,0,0,0.3)', 'rgba(0,0,0,0.8)']}
              style={styles.gradientOverlay}
            />
            
            {/* Swipe Labels */}
            <Animated.View style={[styles.likeLabel, { opacity: likeOpacity }]}>
              <View style={styles.labelBadge}>
                <Ionicons name=\"checkmark-circle\" size={24} color=\"#10B981\" />
                <Text style={styles.likeLabelText}>INTERESSADO</Text>
              </View>
            </Animated.View>
            <Animated.View style={[styles.nopeLabel, { opacity: nopeOpacity }]}>
              <View style={styles.labelBadge}>
                <Ionicons name=\"close-circle\" size={24} color=\"#EF4444\" />
                <Text style={styles.nopeLabelText}>PASSAR</Text>
              </View>
            </Animated.View>

            {/* Top Info */}
            <View style={styles.topInfo}>
              <View style={styles.compatibilityBadge}>
                <Ionicons name=\"analytics\" size={14} color=\"#fff\" />
                <Text style={styles.compatibilityText}>{currentJob.compatibility_score}%</Text>
              </View>
              {currentJob.job.sponsorship && (
                <View style={styles.sponsorshipBadge}>
                  <Ionicons name=\"shield-checkmark\" size={14} color=\"#10B981\" />
                  <Text style={styles.sponsorshipBadgeText}>Patrocínio</Text>
                </View>
              )}
            </View>

            {/* Content */}
            <View style={styles.cardContentWrapper}>
              <ScrollView 
                style={styles.cardContent}
                showsVerticalScrollIndicator={false}
                contentContainerStyle={styles.scrollContent}
              >
                <Text style={styles.jobTitle}>{currentJob.job.title}</Text>
                <Text style={styles.companyName}>{currentJob.job.company_name}</Text>
                
                <View style={styles.quickInfo}>
                  <View style={styles.infoChip}>
                    <Ionicons name=\"location-outline\" size={14} color=\"#94A3B8\" />
                    <Text style={styles.infoChipText}>{currentJob.job.location}, {currentJob.job.province}</Text>
                  </View>
                  <View style={styles.infoChip}>
                    <Ionicons name=\"cash-outline\" size={14} color=\"#94A3B8\" />
                    <Text style={styles.infoChipText}>{currentJob.job.salary}</Text>
                  </View>
                  <View style={styles.infoChip}>
                    <Ionicons name=\"briefcase-outline\" size={14} color=\"#94A3B8\" />
                    <Text style={styles.infoChipText}>{currentJob.job.area}</Text>
                  </View>
                </View>

                {(currentJob.job.noc_code || currentJob.job.clb_required || currentJob.job.stream_type) && (
                  <View style={styles.requirementsSection}>
                    {currentJob.job.noc_code && (
                      <View style={styles.requirementChip}>
                        <Text style={styles.requirementLabel}>NOC</Text>
                        <Text style={styles.requirementValue}>{currentJob.job.noc_code}</Text>
                      </View>
                    )}
                    {currentJob.job.clb_required && (
                      <View style={styles.requirementChip}>
                        <Text style={styles.requirementLabel}>Inglês</Text>
                        <Text style={styles.requirementValue}>{currentJob.job.clb_required}+</Text>
                      </View>
                    )}
                    {currentJob.job.stream_type && (
                      <View style={styles.requirementChip}>
                        <Text style={styles.requirementLabel}>Stream</Text>
                        <Text style={styles.requirementValue}>{currentJob.job.stream_type}</Text>
                      </View>
                    )}
                  </View>
                )}

                <Text style={styles.descriptionTitle}>Sobre a vaga</Text>
                <Text style={styles.description}>{currentJob.job.description}</Text>
              </ScrollView>
            </View>
          </ImageBackground>
        </Animated.View>

        {/* Next card preview */}
        {jobs[currentIndex + 1] && (
          <View style={[styles.card, styles.nextCard]} pointerEvents=\"none\">
            <View style={styles.nextCardContent}>
              <Ionicons name=\"document-text-outline\" size={32} color=\"#64748B\" />
            </View>
          </View>
        )}
      </View>

      {/* Action Buttons */}
      <View style={styles.actions}>
        <TouchableOpacity
          style={styles.actionButtonNo}
          onPress={() => {
            Animated.spring(position, {
              toValue: { x: -SCREEN_WIDTH - 100, y: 0 },
              useNativeDriver: false,
            }).start(() => handleSwipe('passed'));
          }}
          activeOpacity={0.7}
        >
          <Ionicons name=\"close\" size={28} color=\"#EF4444\" />
        </TouchableOpacity>

        <TouchableOpacity
          style={styles.actionButtonYes}
          onPress={() => {
            Animated.spring(position, {
              toValue: { x: SCREEN_WIDTH + 100, y: 0 },
              useNativeDriver: false,
            }).start(() => handleSwipe('interested'));
          }}
          activeOpacity={0.7}
        >
          <Ionicons name=\"bookmark\" size={24} color=\"#fff\" />
          <Text style={styles.actionButtonText}>Salvar Vaga</Text>
        </TouchableOpacity>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#0A0E27',
  },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingHorizontal: 24,
    paddingTop: 60,
    paddingBottom: 16,
  },
  headerTitle: {
    fontSize: 24,
    fontWeight: '800',
    color: '#fff',
    letterSpacing: -0.5,
  },
  headerRight: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 16,
  },
  jobCount: {
    fontSize: 14,
    color: '#94A3B8',
    fontWeight: '600',
  },
  filtersPanel: {
    paddingHorizontal: 24,
    paddingBottom: 16,
    flexDirection: 'row',
    gap: 8,
  },
  filterChip: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#1E293B',
    borderWidth: 1,
    borderColor: '#334155',
    paddingHorizontal: 16,
    paddingVertical: 10,
    borderRadius: 24,
    gap: 6,
  },
  filterChipActive: {
    backgroundColor: '#6366F1',
    borderColor: '#6366F1',
  },
  filterChipText: {
    fontSize: 14,
    color: '#94A3B8',
    fontWeight: '600',
  },
  filterChipTextActive: {
    color: '#fff',
  },
  cardContainer: {
    flex: 1,
    paddingHorizontal: 16,
    marginBottom: 16,
  },
  card: {
    position: 'absolute',
    width: SCREEN_WIDTH - 32,
    height: '90%',
    borderRadius: 24,
    overflow: 'hidden',
    backgroundColor: '#1E293B',
    zIndex: 10,
  },
  cardImage: {
    flex: 1,
    width: '100%',
  },
  gradientOverlay: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    bottom: 0,
  },
  nextCard: {
    top: 10,
    opacity: 0.3,
    transform: [{ scale: 0.95 }],
    zIndex: 1,
  },
  nextCardContent: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
  },
  likeLabel: {
    position: 'absolute',
    top: 60,
    left: 24,
    zIndex: 1000,
  },
  nopeLabel: {
    position: 'absolute',
    top: 60,
    right: 24,
    zIndex: 1000,
  },
  labelBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: 'rgba(0,0,0,0.8)',
    paddingHorizontal: 16,
    paddingVertical: 10,
    borderRadius: 24,
    gap: 8,
  },
  likeLabelText: {
    fontSize: 14,
    fontWeight: '800',
    color: '#10B981',
    letterSpacing: 0.5,
  },
  nopeLabelText: {
    fontSize: 14,
    fontWeight: '800',
    color: '#EF4444',
    letterSpacing: 0.5,
  },
  topInfo: {
    position: 'absolute',
    top: 24,
    left: 24,
    right: 24,
    flexDirection: 'row',
    justifyContent: 'space-between',
    zIndex: 100,
  },
  compatibilityBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#6366F1',
    paddingHorizontal: 12,
    paddingVertical: 8,
    borderRadius: 20,
    gap: 6,
  },
  compatibilityText: {
    color: '#fff',
    fontSize: 13,
    fontWeight: '700',
  },
  sponsorshipBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: 'rgba(16, 185, 129, 0.2)',
    borderWidth: 1,
    borderColor: '#10B981',
    paddingHorizontal: 12,
    paddingVertical: 8,
    borderRadius: 20,
    gap: 6,
  },
  sponsorshipBadgeText: {
    color: '#10B981',
    fontSize: 13,
    fontWeight: '700',
  },
  cardContentWrapper: {
    position: 'absolute',
    bottom: 0,
    left: 0,
    right: 0,
    maxHeight: '60%',
  },
  cardContent: {
    flex: 1,
  },
  scrollContent: {
    padding: 24,
    paddingBottom: 32,
  },
  jobTitle: {
    fontSize: 28,
    fontWeight: '800',
    color: '#fff',
    marginBottom: 8,
    letterSpacing: -0.5,
  },
  companyName: {
    fontSize: 16,
    color: '#94A3B8',
    fontWeight: '600',
    marginBottom: 20,
  },
  quickInfo: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 8,
    marginBottom: 20,
  },
  infoChip: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: 'rgba(30, 41, 59, 0.9)',
    paddingHorizontal: 12,
    paddingVertical: 8,
    borderRadius: 16,
    gap: 6,
    borderWidth: 1,
    borderColor: '#334155',
  },
  infoChipText: {
    fontSize: 12,
    color: '#E2E8F0',
    fontWeight: '600',
  },
  requirementsSection: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 8,
    marginBottom: 20,
  },
  requirementChip: {
    backgroundColor: 'rgba(99, 102, 241, 0.2)',
    borderWidth: 1,
    borderColor: '#6366F1',
    paddingHorizontal: 12,
    paddingVertical: 8,
    borderRadius: 12,
  },
  requirementLabel: {
    fontSize: 10,
    color: '#94A3B8',
    fontWeight: '600',
    marginBottom: 2,
  },
  requirementValue: {
    fontSize: 13,
    color: '#fff',
    fontWeight: '700',
  },
  descriptionTitle: {
    fontSize: 16,
    fontWeight: '700',
    color: '#fff',
    marginBottom: 12,
  },
  description: {
    fontSize: 14,
    color: '#CBD5E1',
    lineHeight: 22,
    fontWeight: '400',
  },
  actions: {
    flexDirection: 'row',
    justifyContent: 'center',
    alignItems: 'center',
    paddingVertical: 24,
    paddingHorizontal: 24,
    gap: 16,
  },
  actionButtonNo: {
    width: 64,
    height: 64,
    borderRadius: 32,
    backgroundColor: '#1E293B',
    borderWidth: 2,
    borderColor: '#EF4444',
    alignItems: 'center',
    justifyContent: 'center',
  },
  actionButtonYes: {
    flex: 1,
    height: 64,
    borderRadius: 32,
    backgroundColor: '#6366F1',
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
  },
  actionButtonText: {
    color: '#fff',
    fontSize: 16,
    fontWeight: '700',
    letterSpacing: 0.5,
  },
  emptyState: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    paddingHorizontal: 48,
  },
  emptyTitle: {
    fontSize: 20,
    fontWeight: '700',
    color: '#fff',
    marginTop: 16,
    marginBottom: 8,
  },
  emptyText: {
    fontSize: 14,
    color: '#94A3B8',
    textAlign: 'center',
    marginBottom: 24,
  },
  reloadButton: {
    backgroundColor: '#6366F1',
    paddingHorizontal: 24,
    paddingVertical: 12,
    borderRadius: 24,
  },
  reloadButtonText: {
    color: '#fff',
    fontSize: 14,
    fontWeight: '700',
  },
});
