import React, { useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TextInput,
  TouchableOpacity,
  KeyboardAvoidingView,
  Platform,
  Alert,
  ActivityIndicator,
  Switch,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import api from '../utils/api';

const AREAS = ['Healthcare', 'Construction', 'IT / Tech', 'Education (ECE)', 'Hospitality', 'Engineering', 'Other'];
const PROVINCES = ['BC', 'AB', 'ON', 'QC', 'MB', 'SK', 'NS', 'NB', 'NL', 'PE'];
const STREAMS = ['BCPNP', 'AINP', 'OINP', 'Non-EE', 'Express Entry'];

export default function PostJobPublic() {
  const [loading, setLoading] = useState(false);
  const [step, setStep] = useState(1); // 1: info, 2: form
  
  const [companyData, setCompanyData] = useState({
    name: '',
    email: '',
    description: '',
  });

  const [jobData, setJobData] = useState({
    title: '',
    location: '',
    province: 'BC',
    salary: '',
    description: '',
    sponsorship: true,
    noc_code: '',
    clb_required: 'CLB 5',
    stream_type: 'BCPNP',
    area: 'Saúde',
  });

  const handleSubmit = async () => {
    console.log('=== SUBMIT CLICKED ===');
    console.log('Company data:', companyData);
    console.log('Job data:', jobData);
    
    // Validate company data
    if (!companyData.name || !companyData.email) {
      console.log('Validation failed: Missing company data');
      Alert.alert('Error', 'Please fill in company details');
      return;
    }

    // Validate job data
    if (!jobData.title || !jobData.location || !jobData.salary || !jobData.description) {
      console.log('Validation failed: Missing job data');
      Alert.alert('Error', 'Please fill in all job fields');
      return;
    }

    console.log('Validation passed, starting submission...');
    setLoading(true);
    try {
      console.log('Creating company...');
      // Create company
      const companyResponse = await api.post('/companies', companyData);
      const companyId = companyResponse.data.company_id;
      console.log('Company created:', companyId);

      console.log('Creating job...');
      // Create job
      await api.post('/jobs', {
        ...jobData,
        company_id: companyId,
      });
      console.log('Job created successfully!');

      // Reset form and show success
      setStep(1);
      setCompanyData({ name: '', email: '', description: '' });
      setJobData({
        title: '',
        location: '',
        province: 'BC',
        salary: '',
        description: '',
        sponsorship: true,
        noc_code: '',
        clb_required: 'CLB 5',
        stream_type: 'BCPNP',
        area: 'Healthcare',
      });
      
      // Show success with browser alert (works better than Alert.alert on web)
      if (typeof window !== 'undefined') {
        window.alert('Success! 🎉\n\nYour job posting is now live on Joply. Candidates can already view it!');
      }
    } catch (error: any) {
      console.error('Error posting job:', error);
      console.error('Error details:', error.response?.data);
      Alert.alert('Error', error.response?.data?.detail || 'Unable to post job');
    } finally {
      setLoading(false);
    }
  };

  if (step === 1) {
    return (
      <View style={styles.container}>
        <ScrollView contentContainerStyle={styles.scrollContent}>
          {/* Header */}
          <View style={styles.header}>
            <Text style={styles.logo}>🇨🇦 Joply</Text>
            <Text style={styles.tagline}>For Employers</Text>
          </View>

          {/* Hero Section */}
          <View style={styles.heroSection}>
            <Text style={styles.heroTitle}>
              Find qualified candidates who need sponsorship
            </Text>
            <Text style={styles.heroSubtitle}>
              Post your job for free and connect with skilled professionals ready to immigrate to Canada
            </Text>
          </View>

          {/* Benefits */}
          <View style={styles.benefits}>
            <View style={styles.benefit}>
              <View style={styles.benefitIcon}>
                <Ionicons name="people" size={24} color="#6366F1" />
              </View>
              <View style={styles.benefitContent}>
                <Text style={styles.benefitTitle}>Qualified Candidates</Text>
                <Text style={styles.benefitText}>
                  Access experienced professionals seeking sponsorship opportunities
                </Text>
              </View>
            </View>

            <View style={styles.benefit}>
              <View style={styles.benefitIcon}>
                <Ionicons name="flash" size={24} color="#10B981" />
              </View>
              <View style={styles.benefitContent}>
                <Text style={styles.benefitTitle}>Instant Publishing</Text>
                <Text style={styles.benefitText}>
                  Your job posting goes live immediately for thousands of candidates
                </Text>
              </View>
            </View>

            <View style={styles.benefit}>
              <View style={styles.benefitIcon}>
                <Ionicons name="shield-checkmark" size={24} color="#F59E0B" />
              </View>
              <View style={styles.benefitContent}>
                <Text style={styles.benefitTitle}>100% Free</Text>
                <Text style={styles.benefitText}>
                  No cost to post jobs and receive applications
                </Text>
              </View>
            </View>
          </View>

          {/* CTA */}
          <TouchableOpacity
            style={styles.ctaButton}
            onPress={() => setStep(2)}
          >
            <Text style={styles.ctaButtonText}>Post a Job for Free</Text>
            <Ionicons name="arrow-forward" size={20} color="#fff" />
          </TouchableOpacity>

          <Text style={styles.disclaimer}>
            By posting, you agree to our terms of service
          </Text>
        </ScrollView>
      </View>
    );
  }

  return (
    <KeyboardAvoidingView
      style={styles.container}
      behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
    >
      <ScrollView
        style={styles.scrollView}
        contentContainerStyle={styles.formScrollContent}
        keyboardShouldPersistTaps="handled"
      >
        <View style={styles.formHeader}>
          <TouchableOpacity onPress={() => setStep(1)} style={styles.backButton}>
            <Ionicons name="arrow-back" size={24} color="#fff" />
          </TouchableOpacity>
          <Text style={styles.formTitle}>Post New Job</Text>
        </View>

        {/* Company Section */}
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>📋 Company Details</Text>
          
          <Text style={styles.label}>Company Name *</Text>
          <TextInput
            style={styles.input}
            placeholder="e.g., Vancouver Tech Solutions"
            placeholderTextColor="#64748B"
            value={companyData.name}
            onChangeText={(text) => setCompanyData({ ...companyData, name: text })}
          />

          <Text style={styles.label}>Contact Email *</Text>
          <TextInput
            style={styles.input}
            placeholder="contact@company.com"
            placeholderTextColor="#64748B"
            keyboardType="email-address"
            autoCapitalize="none"
            value={companyData.email}
            onChangeText={(text) => setCompanyData({ ...companyData, email: text })}
          />

          <Text style={styles.label}>Company Description (Optional)</Text>
          <TextInput
            style={[styles.input, styles.textArea]}
            placeholder="Brief description about your company..."
            placeholderTextColor="#64748B"
            multiline
            numberOfLines={3}
            value={companyData.description}
            onChangeText={(text) => setCompanyData({ ...companyData, description: text })}
          />
        </View>

        {/* Job Section */}
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>💼 Job Details</Text>
          
          <Text style={styles.label}>Job Title *</Text>
          <TextInput
            style={styles.input}
            placeholder="e.g., Registered Nurse"
            placeholderTextColor="#64748B"
            value={jobData.title}
            onChangeText={(text) => setJobData({ ...jobData, title: text })}
          />

          <Text style={styles.label}>City *</Text>
          <TextInput
            style={styles.input}
            placeholder="e.g., Vancouver"
            placeholderTextColor="#64748B"
            value={jobData.location}
            onChangeText={(text) => setJobData({ ...jobData, location: text })}
          />

          <Text style={styles.label}>Province</Text>
          <ScrollView horizontal showsHorizontalScrollIndicator={false} style={styles.horizontalScroll}>
            {PROVINCES.map((prov) => (
              <TouchableOpacity
                key={prov}
                style={[
                  styles.chip,
                  jobData.province === prov && styles.chipSelected,
                ]}
                onPress={() => setJobData({ ...jobData, province: prov })}
              >
                <Text style={[
                  styles.chipText,
                  jobData.province === prov && styles.chipTextSelected,
                ]}>
                  {prov}
                </Text>
              </TouchableOpacity>
            ))}
          </ScrollView>

          <Text style={styles.label}>Salary *</Text>
          <TextInput
            style={styles.input}
            placeholder="e.g., $28/h or $60,000/year"
            placeholderTextColor="#64748B"
            value={jobData.salary}
            onChangeText={(text) => setJobData({ ...jobData, salary: text })}
          />

          <Text style={styles.label}>Industry</Text>
          <ScrollView horizontal showsHorizontalScrollIndicator={false} style={styles.horizontalScroll}>
            {AREAS.map((area) => (
              <TouchableOpacity
                key={area}
                style={[
                  styles.chip,
                  jobData.area === area && styles.chipSelected,
                ]}
                onPress={() => setJobData({ ...jobData, area })}
              >
                <Text style={[
                  styles.chipText,
                  jobData.area === area && styles.chipTextSelected,
                ]}>
                  {area}
                </Text>
              </TouchableOpacity>
            ))}
          </ScrollView>

          <Text style={styles.label}>Job Description *</Text>
          <TextInput
            style={[styles.input, styles.textAreaLarge]}
            placeholder="Describe responsibilities, requirements and benefits..."
            placeholderTextColor="#64748B"
            multiline
            numberOfLines={6}
            value={jobData.description}
            onChangeText={(text) => setJobData({ ...jobData, description: text })}
          />
        </View>

        {/* Immigration Section */}
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>🇨🇦 Immigration Information</Text>
          
          <View style={styles.switchRow}>
            <View>
              <Text style={styles.switchLabel}>Offers Sponsorship</Text>
              <Text style={styles.switchSubtext}>LMIA, Provincial Nominee, etc.</Text>
            </View>
            <Switch
              value={jobData.sponsorship}
              onValueChange={(value) => setJobData({ ...jobData, sponsorship: value })}
              trackColor={{ false: '#334155', true: '#6366F1' }}
              thumbColor="#fff"
            />
          </View>

          {jobData.sponsorship && (
            <>
              <Text style={styles.label}>NOC Code (Optional)</Text>
              <TextInput
                style={styles.input}
                placeholder="e.g., 31301"
                placeholderTextColor="#64748B"
                value={jobData.noc_code}
                onChangeText={(text) => setJobData({ ...jobData, noc_code: text })}
              />

              <Text style={styles.label}>Required English Level</Text>
              <ScrollView horizontal showsHorizontalScrollIndicator={false} style={styles.horizontalScroll}>
                {['CLB 4', 'CLB 5', 'CLB 6', 'CLB 7', 'CLB 8', 'CLB 9'].map((clb) => (
                  <TouchableOpacity
                    key={clb}
                    style={[
                      styles.chip,
                      jobData.clb_required === clb && styles.chipSelected,
                    ]}
                    onPress={() => setJobData({ ...jobData, clb_required: clb })}
                  >
                    <Text style={[
                      styles.chipText,
                      jobData.clb_required === clb && styles.chipTextSelected,
                    ]}>
                      {clb}
                    </Text>
                  </TouchableOpacity>
                ))}
              </ScrollView>

              <Text style={styles.label}>Stream Type</Text>
              <ScrollView horizontal showsHorizontalScrollIndicator={false} style={styles.horizontalScroll}>
                {STREAMS.map((stream) => (
                  <TouchableOpacity
                    key={stream}
                    style={[
                      styles.chip,
                      jobData.stream_type === stream && styles.chipSelected,
                    ]}
                    onPress={() => setJobData({ ...jobData, stream_type: stream })}
                  >
                    <Text style={[
                      styles.chipText,
                      jobData.stream_type === stream && styles.chipTextSelected,
                    ]}>
                      {stream}
                    </Text>
                  </TouchableOpacity>
                ))}
              </ScrollView>
            </>
          )}
        </View>

        <TouchableOpacity
          style={[styles.submitButton, loading && styles.buttonDisabled]}
          onPress={handleSubmit}
          disabled={loading}
        >
          {loading ? (
            <ActivityIndicator color="#fff" />
          ) : (
            <>
              <Ionicons name="checkmark-circle" size={20} color="#fff" />
              <Text style={styles.submitButtonText}>Publish Job</Text>
            </>
          )}
        </TouchableOpacity>

        <View style={styles.spacer} />
      </ScrollView>
    </KeyboardAvoidingView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#0A0E27',
  },
  scrollContent: {
    paddingBottom: 40,
  },
  formScrollContent: {
    paddingBottom: 80,
  },
  header: {
    paddingTop: 60,
    paddingHorizontal: 24,
    paddingBottom: 32,
    alignItems: 'center',
  },
  logo: {
    fontSize: 36,
    fontWeight: '800',
    color: '#fff',
    marginBottom: 8,
    letterSpacing: -1,
  },
  tagline: {
    fontSize: 14,
    color: '#94A3B8',
    fontWeight: '600',
  },
  heroSection: {
    paddingHorizontal: 24,
    marginBottom: 40,
  },
  heroTitle: {
    fontSize: 28,
    fontWeight: '700',
    color: '#fff',
    marginBottom: 16,
    lineHeight: 36,
  },
  heroSubtitle: {
    fontSize: 16,
    color: '#94A3B8',
    lineHeight: 24,
  },
  benefits: {
    paddingHorizontal: 24,
    marginBottom: 40,
  },
  benefit: {
    flexDirection: 'row',
    marginBottom: 24,
  },
  benefitIcon: {
    width: 48,
    height: 48,
    borderRadius: 12,
    backgroundColor: '#1E293B',
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: 16,
  },
  benefitContent: {
    flex: 1,
  },
  benefitTitle: {
    fontSize: 16,
    fontWeight: '700',
    color: '#fff',
    marginBottom: 4,
  },
  benefitText: {
    fontSize: 14,
    color: '#94A3B8',
    lineHeight: 20,
  },
  ctaButton: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: '#6366F1',
    marginHorizontal: 24,
    paddingVertical: 18,
    borderRadius: 16,
    marginBottom: 16,
    gap: 8,
  },
  ctaButtonText: {
    color: '#fff',
    fontSize: 16,
    fontWeight: '700',
  },
  disclaimer: {
    textAlign: 'center',
    color: '#64748B',
    fontSize: 12,
    paddingHorizontal: 24,
  },
  scrollView: {
    flex: 1,
  },
  formHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 24,
    paddingTop: 60,
    paddingBottom: 24,
  },
  backButton: {
    marginRight: 16,
  },
  formTitle: {
    fontSize: 24,
    fontWeight: '800',
    color: '#fff',
  },
  section: {
    paddingHorizontal: 24,
    marginBottom: 32,
  },
  sectionTitle: {
    fontSize: 18,
    fontWeight: '700',
    color: '#fff',
    marginBottom: 20,
  },
  label: {
    fontSize: 14,
    fontWeight: '600',
    color: '#E2E8F0',
    marginBottom: 8,
    marginTop: 16,
  },
  input: {
    backgroundColor: '#1E293B',
    borderWidth: 1,
    borderColor: '#334155',
    borderRadius: 12,
    paddingHorizontal: 16,
    paddingVertical: 14,
    fontSize: 16,
    color: '#fff',
  },
  textArea: {
    height: 80,
    textAlignVertical: 'top',
  },
  textAreaLarge: {
    height: 120,
    textAlignVertical: 'top',
  },
  horizontalScroll: {
    marginTop: 8,
  },
  chip: {
    backgroundColor: '#1E293B',
    borderWidth: 1,
    borderColor: '#334155',
    borderRadius: 20,
    paddingHorizontal: 16,
    paddingVertical: 10,
    marginRight: 8,
  },
  chipSelected: {
    backgroundColor: '#6366F1',
    borderColor: '#6366F1',
  },
  chipText: {
    fontSize: 14,
    color: '#94A3B8',
    fontWeight: '600',
  },
  chipTextSelected: {
    color: '#fff',
  },
  switchRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    backgroundColor: '#1E293B',
    borderWidth: 1,
    borderColor: '#334155',
    borderRadius: 12,
    paddingHorizontal: 16,
    paddingVertical: 16,
  },
  switchLabel: {
    fontSize: 16,
    fontWeight: '600',
    color: '#E2E8F0',
  },
  switchSubtext: {
    fontSize: 12,
    color: '#64748B',
    marginTop: 2,
  },
  submitButton: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: '#10B981',
    marginHorizontal: 24,
    paddingVertical: 18,
    borderRadius: 16,
    marginTop: 24,
    gap: 8,
  },
  submitButtonText: {
    color: '#fff',
    fontSize: 16,
    fontWeight: '700',
  },
  buttonDisabled: {
    opacity: 0.5,
  },
  spacer: {
    height: 40,
  },
});
