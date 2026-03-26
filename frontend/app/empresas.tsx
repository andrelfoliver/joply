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

const AREAS = ['Saúde', 'Construção', 'TI / Dados', 'Educação (ECE)', 'Hospitalidade', 'Engenharia', 'Outro'];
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
    // Validate company data
    if (!companyData.name || !companyData.email) {
      Alert.alert('Erro', 'Preencha os dados da empresa');
      return;
    }

    // Validate job data
    if (!jobData.title || !jobData.location || !jobData.salary || !jobData.description) {
      Alert.alert('Erro', 'Preencha todos os campos da vaga');
      return;
    }

    setLoading(true);
    try {
      // Create company
      const companyResponse = await api.post('/companies', companyData);
      const companyId = companyResponse.data.company_id;

      // Create job
      await api.post('/jobs', {
        ...jobData,
        company_id: companyId,
      });

      Alert.alert(
        'Sucesso! 🎉',
        'Sua vaga foi publicada com sucesso no Joply. Os candidatos já podem visualizá-la!',
        [
          {
            text: 'Postar Outra Vaga',
            onPress: () => {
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
                area: 'Saúde',
              });
            },
          },
        ]
      );
    } catch (error: any) {
      console.error('Error posting job:', error);
      Alert.alert('Erro', error.response?.data?.detail || 'Não foi possível publicar a vaga');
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
            <Text style={styles.tagline}>Para Empresas</Text>
          </View>

          {/* Hero Section */}
          <View style={styles.heroSection}>
            <Text style={styles.heroTitle}>
              Encontre candidatos qualificados que precisam de sponsorship
            </Text>
            <Text style={styles.heroSubtitle}>
              Publique sua vaga gratuitamente e conecte-se com profissionais prontos para imigrar ao Canadá
            </Text>
          </View>

          {/* Benefits */}
          <View style={styles.benefits}>
            <View style={styles.benefit}>
              <View style={styles.benefitIcon}>
                <Ionicons name="people" size={24} color="#6366F1" />
              </View>
              <View style={styles.benefitContent}>
                <Text style={styles.benefitTitle}>Candidatos Qualificados</Text>
                <Text style={styles.benefitText}>
                  Acesso a profissionais experientes buscando oportunidades com patrocínio
                </Text>
              </View>
            </View>

            <View style={styles.benefit}>
              <View style={styles.benefitIcon}>
                <Ionicons name="flash" size={24} color="#10B981" />
              </View>
              <View style={styles.benefitContent}>
                <Text style={styles.benefitTitle}>Publicação Instantânea</Text>
                <Text style={styles.benefitText}>
                  Sua vaga fica disponível imediatamente para milhares de candidatos
                </Text>
              </View>
            </View>

            <View style={styles.benefit}>
              <View style={styles.benefitIcon}>
                <Ionicons name="shield-checkmark" size={24} color="#F59E0B" />
              </View>
              <View style={styles.benefitContent}>
                <Text style={styles.benefitTitle}>100% Gratuito</Text>
                <Text style={styles.benefitText}>
                  Sem custos para publicar vagas e receber candidaturas
                </Text>
              </View>
            </View>
          </View>

          {/* CTA */}
          <TouchableOpacity
            style={styles.ctaButton}
            onPress={() => setStep(2)}
          >
            <Text style={styles.ctaButtonText}>Publicar Vaga Gratuitamente</Text>
            <Ionicons name="arrow-forward" size={20} color="#fff" />
          </TouchableOpacity>

          <Text style={styles.disclaimer}>
            Ao publicar, você concorda com nossos termos de uso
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
          <Text style={styles.formTitle}>Publicar Nova Vaga</Text>
        </View>

        {/* Company Section */}
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>📋 Dados da Empresa</Text>
          
          <Text style={styles.label}>Nome da Empresa *</Text>
          <TextInput
            style={styles.input}
            placeholder="Ex: Vancouver Tech Solutions"
            placeholderTextColor="#64748B"
            value={companyData.name}
            onChangeText={(text) => setCompanyData({ ...companyData, name: text })}
          />

          <Text style={styles.label}>Email de Contato *</Text>
          <TextInput
            style={styles.input}
            placeholder="contato@empresa.com"
            placeholderTextColor="#64748B"
            keyboardType="email-address"
            autoCapitalize="none"
            value={companyData.email}
            onChangeText={(text) => setCompanyData({ ...companyData, email: text })}
          />

          <Text style={styles.label}>Descrição da Empresa (Opcional)</Text>
          <TextInput
            style={[styles.input, styles.textArea]}
            placeholder="Breve descrição sobre sua empresa..."
            placeholderTextColor="#64748B"
            multiline
            numberOfLines={3}
            value={companyData.description}
            onChangeText={(text) => setCompanyData({ ...companyData, description: text })}
          />
        </View>

        {/* Job Section */}
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>💼 Detalhes da Vaga</Text>
          
          <Text style={styles.label}>Título da Vaga *</Text>
          <TextInput
            style={styles.input}
            placeholder="Ex: Registered Nurse"
            placeholderTextColor="#64748B"
            value={jobData.title}
            onChangeText={(text) => setJobData({ ...jobData, title: text })}
          />

          <Text style={styles.label}>Cidade *</Text>
          <TextInput
            style={styles.input}
            placeholder="Ex: Vancouver"
            placeholderTextColor="#64748B"
            value={jobData.location}
            onChangeText={(text) => setJobData({ ...jobData, location: text })}
          />

          <Text style={styles.label}>Província</Text>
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

          <Text style={styles.label}>Salário *</Text>
          <TextInput
            style={styles.input}
            placeholder="Ex: $28/h ou $60,000/ano"
            placeholderTextColor="#64748B"
            value={jobData.salary}
            onChangeText={(text) => setJobData({ ...jobData, salary: text })}
          />

          <Text style={styles.label}>Área</Text>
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

          <Text style={styles.label}>Descrição da Vaga *</Text>
          <TextInput
            style={[styles.input, styles.textAreaLarge]}
            placeholder="Descreva as responsabilidades, requisitos e benefícios da vaga..."
            placeholderTextColor="#64748B"
            multiline
            numberOfLines={6}
            value={jobData.description}
            onChangeText={(text) => setJobData({ ...jobData, description: text })}
          />
        </View>

        {/* Immigration Section */}
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>🇨🇦 Informações de Imigração</Text>
          
          <View style={styles.switchRow}>
            <View>
              <Text style={styles.switchLabel}>Oferece Patrocínio (Sponsorship)</Text>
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
              <Text style={styles.label}>NOC Code (Opcional)</Text>
              <TextInput
                style={styles.input}
                placeholder="Ex: 31301"
                placeholderTextColor="#64748B"
                value={jobData.noc_code}
                onChangeText={(text) => setJobData({ ...jobData, noc_code: text })}
              />

              <Text style={styles.label}>Nível de Inglês Requerido</Text>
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

              <Text style={styles.label}>Tipo de Stream</Text>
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
              <Text style={styles.submitButtonText}>Publicar Vaga</Text>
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
