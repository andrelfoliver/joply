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
  Image,
  ImageBackground,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { useAuthStore } from '../../store/authStore';
import api from '../../utils/api';

const { width: SCREEN_WIDTH } = Dimensions.get('window');
const SWIPE_THRESHOLD = 120;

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
    'Saúde': 'https://images.pexels.com/photos/5722166/pexels-photo-5722166.jpeg?auto=compress&cs=tinysrgb&dpr=2&h=650&w=940',
    'Construção': 'https://images.pexels.com/photos/8159/pexels-photo.jpg?auto=compress&cs=tinysrgb&dpr=2&h=650&w=940',
    'TI / Dados': 'https://images.unsplash.com/photo-1551434678-e076c223a692?crop=entropy&cs=srgb&fm=jpg&ixid=M3w3NTY2NzV8MHwxfHNlYXJjaHw0fHxzb2Z0d2FyZSUyMGRldmVsb3BlcnxlbnwwfHx8fDE3NzQ1MjYwMDZ8MA&ixlib=rb-4.1.0&q=85',
    'Educação (ECE)': 'https://images.pexels.com/photos/3727513/pexels-photo-3727513.jpeg?auto=compress&cs=tinysrgb&dpr=2&h=650&w=940',
    'Hospitalidade': 'https://images.pexels.com/photos/3727513/pexels-photo-3727513.jpeg?auto=compress&cs=tinysrgb&dpr=2&h=650&w=940',
    'Engenharia': 'https://images.pexels.com/photos/8159/pexels-photo.jpg?auto=compress&cs=tinysrgb&dpr=2&h=650&w=940',
  };
  return imageMap[area] || 'https://images.pexels.com/photos/3727513/pexels-photo-3727513.jpeg?auto=compress&cs=tinysrgb&dpr=2&h=650&w=940';
};

export default function Feed() {
  const { user } = useAuthStore();
  const [jobs, setJobs] = useState<JobWithScore[]>([]);
  const [currentIndex, setCurrentIndex] = useState(0);
  const [loading, setLoading] = useState(true);
  const [filters, setFilters] = useState({
    area: '',
    province: '',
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
      if (filters.area) params.area = filters.area;
      if (filters.province) params.province = filters.province;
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

      // Load more jobs if running low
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
          // Swipe right - interested
          Animated.spring(position, {
            toValue: { x: SCREEN_WIDTH + 100, y: gesture.dy },
            useNativeDriver: false,
          }).start(() => {
            handleSwipe('interested');
          });
        } else if (gesture.dx < -SWIPE_THRESHOLD) {
          // Swipe left - passed
          Animated.spring(position, {
            toValue: { x: -SCREEN_WIDTH - 100, y: gesture.dy },
            useNativeDriver: false,
          }).start(() => {
            handleSwipe('passed');
          });
        } else {
          // Return to center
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
        <ActivityIndicator size="large" color="#6366F1" />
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
            <Ionicons name="options" size={24} color="#fff" />
          </TouchableOpacity>
        </View>
        <View style={styles.emptyState}>
          <Ionicons name="briefcase-outline" size={64} color="#64748B" />
          <Text style={styles.emptyTitle}>Sem vagas disponíveis</Text>
          <Text style={styles.emptyText}>
            Ajuste seus filtros ou volte mais tarde
          </Text>
          <TouchableOpacity
            style={styles.reloadButton}
            onPress={loadJobs}
          >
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
            <Ionicons name="options" size={24} color="#fff" />
          </TouchableOpacity>
        </View>
      </View>

      {showFilters && (
        <View style={styles.filtersPanel}>
          <TouchableOpacity
            style={[styles.filterChip, filters.sponsorship && styles.filterChipActive]}
            onPress={() => setFilters({ ...filters, sponsorship: !filters.sponsorship })}
          >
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
          {/* Background Image with Gradient */}
          <ImageBackground
            source={{ uri: getJobImage(currentJob.job.area) }}
            style={styles.cardImage}
            resizeMode="cover"
          >
            {/* Dark overlay for readability */}
            <View style={styles.imageOverlay} />
            
            {/* Like/Nope Labels */}
            <Animated.View
              style={[
                styles.likeLabel,
                { opacity: likeOpacity },
              ]}
            >
              <View style={styles.labelBadge}>
                <Ionicons name="checkmark-circle" size={20} color="#10B981" />
                <Text style={styles.likeLabelText}>INTERESSADO</Text>
              </View>
            </Animated.View>
            <Animated.View
              style={[
                styles.nopeLabel,
                { opacity: nopeOpacity },
              ]}
            >
              <View style={styles.labelBadge}>
                <Ionicons name="close-circle" size={20} color="#EF4444" />
                <Text style={styles.nopeLabelText}>PASSAR</Text>
              </View>
            </Animated.View>

          {/* Compatibility Badge */}
          <View style={styles.compatibilityBadge}>
            <Text style={styles.compatibilityText}>
              {currentJob.compatibility_score}% compatível
            </Text>
          </View>

          {/* Company Badge */}
          <View style={styles.companyBadge}>
            <Text style={styles.companyInitials}>
              {currentJob.job.company_name.substring(0, 2).toUpperCase()}
            </Text>
          </View>

          <ScrollView style={styles.cardContent} showsVerticalScrollIndicator={false}>
            {currentJob.job.sponsorship && (
              <View style={styles.sponsorshipBadge}>
                <Ionicons name="checkmark-circle" size={16} color="#10B981" />
                <Text style={styles.sponsorshipText}>Patrocínio Confirmado</Text>
              </View>
            )}

            <Text style={styles.jobTitle}>{currentJob.job.title}</Text>
            <Text style={styles.companyName}>{currentJob.job.company_name}</Text>
            
            <View style={styles.jobDetails}>
              <View style={styles.detailRow}>
                <Ionicons name="location" size={16} color="#94A3B8" />
                <Text style={styles.detailText}>
                  {currentJob.job.location}, {currentJob.job.province}
                </Text>
              </View>
              <View style={styles.detailRow}>
                <Ionicons name="cash" size={16} color="#94A3B8" />
                <Text style={styles.detailText}>{currentJob.job.salary}</Text>
              </View>
              <View style={styles.detailRow}>
                <Ionicons name="briefcase" size={16} color="#94A3B8" />
                <Text style={styles.detailText}>{currentJob.job.area}</Text>
              </View>
            </View>

            {currentJob.job.noc_code && (
              <View style={styles.infoRow}>
                <Text style={styles.infoLabel}>NOC:</Text>
                <Text style={styles.infoValue}>{currentJob.job.noc_code}</Text>
              </View>
            )}
            {currentJob.job.clb_required && (
              <View style={styles.infoRow}>
                <Text style={styles.infoLabel}>Inglês:</Text>
                <Text style={styles.infoValue}>{currentJob.job.clb_required}+</Text>
              </View>
            )}
            {currentJob.job.stream_type && (
              <View style={styles.infoRow}>
                <Text style={styles.infoLabel}>Stream:</Text>
                <Text style={styles.infoValue}>{currentJob.job.stream_type}</Text>
              </View>
            )}

            <Text style={styles.descriptionTitle}>Descrição</Text>
            <Text style={styles.description}>{currentJob.job.description}</Text>
          </ScrollView>
          </ImageBackground>
        </Animated.View>

        {/* Next card preview - hidden behind current card */}
        {jobs[currentIndex + 1] && (
          <View style={[styles.card, styles.nextCard]} pointerEvents="none">
            <View style={styles.nextCardContent}>
              <Text style={styles.nextCardTitle}>Próxima vaga</Text>
            </View>
          </View>
        )}
      </View>

      <View style={styles.actions}>
        <TouchableOpacity
          style={styles.actionButtonNo}
          onPress={() => {
            Animated.spring(position, {
              toValue: { x: -SCREEN_WIDTH - 100, y: 0 },
              useNativeDriver: false,
            }).start(() => handleSwipe('passed'));
          }}
        >
          <Ionicons name="close" size={32} color="#EF4444" />
        </TouchableOpacity>

        <TouchableOpacity
          style={styles.actionButtonYes}
          onPress={() => {
            Animated.spring(position, {
              toValue: { x: SCREEN_WIDTH + 100, y: 0 },
              useNativeDriver: false,
            }).start(() => handleSwipe('interested'));
          }}
        >
          <Ionicons name="bookmark" size={24} color="#fff" />
        </TouchableOpacity>
      </View>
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
    paddingBottom: 16,
  },
  headerTitle: {
    fontSize: 24,
    fontWeight: 'bold',
    color: '#fff',
  },
  headerRight: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 16,
  },
  jobCount: {
    fontSize: 14,
    color: '#94A3B8',
  },
  filtersPanel: {
    paddingHorizontal: 24,
    paddingBottom: 16,
    flexDirection: 'row',
    gap: 8,
  },
  filterChip: {
    backgroundColor: '#1E293B',
    borderWidth: 1,
    borderColor: '#334155',
    paddingHorizontal: 16,
    paddingVertical: 8,
    borderRadius: 20,
  },
  filterChipActive: {
    backgroundColor: '#6366F1',
    borderColor: '#6366F1',
  },
  filterChipText: {
    fontSize: 14,
    color: '#94A3B8',
  },
  filterChipTextActive: {
    color: '#fff',
    fontWeight: '600',
  },
  cardContainer: {
    flex: 1,
    paddingHorizontal: 16,
  },
  card: {
    position: 'absolute',
    width: SCREEN_WIDTH - 32,
    height: '85%',
    backgroundColor: '#000',
    borderRadius: 24,
    overflow: 'hidden',
    zIndex: 10,
  },
  cardImage: {
    flex: 1,
    width: '100%',
    height: '100%',
  },
  imageOverlay: {
    ...StyleSheet.absoluteFillObject,
    backgroundColor: 'rgba(0, 0, 0, 0.4)',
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
    padding: 24,
  },
  nextCardTitle: {
    fontSize: 16,
    color: '#64748B',
    fontWeight: '600',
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
    backgroundColor: 'rgba(15, 23, 42, 0.95)',
    paddingHorizontal: 16,
    paddingVertical: 10,
    borderRadius: 24,
    gap: 8,
    borderWidth: 2,
    borderColor: 'rgba(255, 255, 255, 0.1)',
  },
  likeLabelText: {
    fontSize: 13,
    fontWeight: '800',
    color: '#10B981',
    letterSpacing: 0.5,
  },
  nopeLabelText: {
    fontSize: 13,
    fontWeight: '800',
    color: '#EF4444',
    letterSpacing: 0.5,
  },
  compatibilityBadge: {
    position: 'absolute',
    top: 16,
    right: 16,
    backgroundColor: '#6366F1',
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 20,
    zIndex: 10,
  },
  compatibilityText: {
    color: '#fff',
    fontSize: 12,
    fontWeight: '600',
  },
  companyBadge: {
    position: 'absolute',
    top: 16,
    left: 16,
    width: 48,
    height: 48,
    backgroundColor: '#334155',
    borderRadius: 24,
    alignItems: 'center',
    justifyContent: 'center',
    zIndex: 10,
  },
  companyInitials: {
    color: '#fff',
    fontSize: 16,
    fontWeight: 'bold',
  },
  cardContent: {
    flex: 1,
    padding: 24,
    paddingTop: 80,
  },
  sponsorshipBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#064E3B',
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 6,
    alignSelf: 'flex-start',
    marginBottom: 16,
  },
  sponsorshipText: {
    color: '#10B981',
    fontSize: 12,
    fontWeight: '600',
    marginLeft: 4,
  },
  jobTitle: {
    fontSize: 28,
    fontWeight: 'bold',
    color: '#fff',
    marginBottom: 8,
  },
  companyName: {
    fontSize: 18,
    color: '#94A3B8',
    marginBottom: 24,
  },
  jobDetails: {
    marginBottom: 24,
  },
  detailRow: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 12,
  },
  detailText: {
    fontSize: 14,
    color: '#E2E8F0',
    marginLeft: 8,
  },
  infoRow: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 8,
  },
  infoLabel: {
    fontSize: 14,
    color: '#94A3B8',
    marginRight: 8,
  },
  infoValue: {
    fontSize: 14,
    color: '#E2E8F0',
    fontWeight: '600',
  },
  descriptionTitle: {
    fontSize: 16,
    fontWeight: '600',
    color: '#fff',
    marginTop: 24,
    marginBottom: 12,
  },
  description: {
    fontSize: 14,
    color: '#94A3B8',
    lineHeight: 20,
  },
  actions: {
    flexDirection: 'row',
    justifyContent: 'center',
    alignItems: 'center',
    paddingVertical: 20,
    gap: 24,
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
    width: 72,
    height: 72,
    borderRadius: 36,
    backgroundColor: '#6366F1',
    alignItems: 'center',
    justifyContent: 'center',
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
    marginBottom: 24,
  },
  reloadButton: {
    backgroundColor: '#6366F1',
    paddingHorizontal: 24,
    paddingVertical: 12,
    borderRadius: 8,
  },
  reloadButtonText: {
    color: '#fff',
    fontSize: 14,
    fontWeight: '600',
  },
});
