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
import { useRouter } from 'expo-router';
import { Ionicons } from '@expo/vector-icons';
import api from '../../utils/api';

const AREAS = ['Saúde', 'Construção', 'TI / Dados', 'Educação (ECE)', 'Hospitalidade', 'Engenharia', 'Outro'];
const PROVINCES = ['BC', 'AB', 'ON', 'QC', 'MB', 'SK', 'NS', 'NB', 'NL', 'PE'];
const STREAMS = ['BCPNP', 'AINP', 'OINP', 'Non-EE', 'Express Entry'];

export default function AdminPanel() {
  const router = useRouter();
  const [loading, setLoading] = useState(false);
  const [companyId, setCompanyId] = useState('');
  
  const [jobData, setJobData] = useState({
    company_id: '',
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

  const handleCreateCompany = async () => {
    const companyName = prompt('Nome da Empresa:');
    const companyEmail = prompt('Email da Empresa:');
    
    if (!companyName || !companyEmail) {
      Alert.alert('Erro', 'Preencha todos os campos');
      return;
    }

    try {
      setLoading(true);
      const response = await api.post('/companies', {
        name: companyName,
        email: companyEmail,
        description: 'Company description',
      });
      
      setCompanyId(response.data.company_id);
      setJobData({ ...jobData, company_id: response.data.company_id });
      Alert.alert('Sucesso', `Empresa criada! ID: ${response.data.company_id}`);
    } catch (error: any) {
      console.error('Error creating company:', error);
      Alert.alert('Erro', error.response?.data?.detail || 'Não foi possível criar empresa');
    } finally {
      setLoading(false);
    }
  };

  const handlePostJob = async () => {
    if (!jobData.company_id || !jobData.title || !jobData.location || 
        !jobData.salary || !jobData.description) {
      Alert.alert('Erro', 'Preencha todos os campos obrigatórios');
      return;
    }

    try {
      setLoading(true);
      await api.post('/jobs', jobData);
      Alert.alert('Sucesso', 'Vaga publicada com sucesso!');
      
      // Reset form
      setJobData({
        ...jobData,
        title: '',
        location: '',
        salary: '',
        description: '',
        noc_code: '',
      });
    } catch (error: any) {
      console.error('Error posting job:', error);
      Alert.alert('Erro', error.response?.data?.detail || 'Não foi possível publicar vaga');
    } finally {
      setLoading(false);
    }
  };

  return (
    <KeyboardAvoidingView
      style={styles.container}
      behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
    >
      <View style={styles.header}>
        <TouchableOpacity onPress={() => router.back()}>
          <Ionicons name="arrow-back" size={24} color="#fff" />
        </TouchableOpacity>
        <Text style={styles.headerTitle}>Admin - Postar Vaga</Text>
        <View style={{ width: 24 }} />
      </View>

      <ScrollView
        style={styles.scrollView}
        contentContainerStyle={styles.scrollContent}
        keyboardShouldPersistTaps="handled"
      >
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Empresa</Text>
          
          {!companyId ? (
            <TouchableOpacity
              style={styles.createButton}
              onPress={handleCreateCompany}
            >
              <Ionicons name="add-circle" size={20} color="#fff" />
              <Text style={styles.createButtonText}>Criar Nova Empresa</Text>
            </TouchableOpacity>
          ) : (
            <View style={styles.companyIdBadge}>
              <Text style={styles.companyIdText}>ID: {companyId}</Text>
            </View>
          )}

          <Text style={styles.label}>Company ID *</Text>
          <TextInput
            style={styles.input}
            placeholder="cole o ID da empresa aqui"
            placeholderTextColor="#64748B"
            value={jobData.company_id}
            onChangeText={(text) => setJobData({ ...jobData, company_id: text })}
          />
        </View>

        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Detalhes da Vaga</Text>
          
          <Text style={styles.label}>Título da Vaga *</Text>
          <TextInput
            style={styles.input}
            placeholder="Ex: Health Care Aide"
            placeholderTextColor="#64748B"
            value={jobData.title}
            onChangeText={(text) => setJobData({ ...jobData, title: text })}
          />

          <Text style={styles.label}>Localização *</Text>
          <TextInput
            style={styles.input}
            placeholder="Ex: Victoria"
            placeholderTextColor="#64748B"
            value={jobData.location}
            onChangeText={(text) => setJobData({ ...jobData, location: text })}
          />

          <Text style={styles.label}>Província</Text>
          <View style={styles.optionsGrid}>
            {PROVINCES.map((prov) => (
              <TouchableOpacity
                key={prov}
                style={[
                  styles.option,
                  jobData.province === prov && styles.optionSelected,
                ]}
                onPress={() => setJobData({ ...jobData, province: prov })}
              >
                <Text
                  style={[
                    styles.optionText,
                    jobData.province === prov && styles.optionTextSelected,
                  ]}
                >
                  {prov}
                </Text>
              </TouchableOpacity>
            ))}
          </View>

          <Text style={styles.label}>Salário *</Text>
          <TextInput
            style={styles.input}
            placeholder="Ex: $24/h"
            placeholderTextColor="#64748B"
            value={jobData.salary}
            onChangeText={(text) => setJobData({ ...jobData, salary: text })}
          />

          <Text style={styles.label}>Área</Text>
          <View style={styles.optionsGrid}>
            {AREAS.map((area) => (
              <TouchableOpacity
                key={area}
                style={[
                  styles.option,
                  jobData.area === area && styles.optionSelected,
                ]}
                onPress={() => setJobData({ ...jobData, area })}
              >
                <Text
                  style={[
                    styles.optionText,
                    jobData.area === area && styles.optionTextSelected,
                  ]}
                >
                  {area}
                </Text>
              </TouchableOpacity>
            ))}
          </View>

          <Text style={styles.label}>Descrição *</Text>
          <TextInput
            style={[styles.input, styles.textArea]}
            placeholder="Descreva a vaga..."
            placeholderTextColor="#64748B"
            multiline
            numberOfLines={4}
            value={jobData.description}
            onChangeText={(text) => setJobData({ ...jobData, description: text })}
          />
        </View>

        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Informações de Imigração</Text>
          
          <View style={styles.switchRow}>
            <Text style={styles.label}>Oferece Patrocínio</Text>
            <Switch
              value={jobData.sponsorship}
              onValueChange={(value) => setJobData({ ...jobData, sponsorship: value })}
              trackColor={{ false: '#334155', true: '#6366F1' }}
              thumbColor="#fff"
            />
          </View>

          <Text style={styles.label}>NOC Code</Text>
          <TextInput
            style={styles.input}
            placeholder="Ex: 33102"
            placeholderTextColor="#64748B"
            value={jobData.noc_code}
            onChangeText={(text) => setJobData({ ...jobData, noc_code: text })}
          />

          <Text style={styles.label}>CLB Requerido</Text>
          <View style={styles.optionsGrid}>
            {['CLB 4', 'CLB 5', 'CLB 6', 'CLB 7', 'CLB 8'].map((clb) => (
              <TouchableOpacity
                key={clb}
                style={[
                  styles.option,
                  jobData.clb_required === clb && styles.optionSelected,
                ]}
                onPress={() => setJobData({ ...jobData, clb_required: clb })}
              >
                <Text
                  style={[
                    styles.optionText,
                    jobData.clb_required === clb && styles.optionTextSelected,
                  ]}
                >
                  {clb}
                </Text>
              </TouchableOpacity>
            ))}
          </View>

          <Text style={styles.label}>Stream Type</Text>
          <View style={styles.optionsGrid}>
            {STREAMS.map((stream) => (
              <TouchableOpacity
                key={stream}
                style={[
                  styles.option,
                  jobData.stream_type === stream && styles.optionSelected,
                ]}
                onPress={() => setJobData({ ...jobData, stream_type: stream })}
              >
                <Text
                  style={[
                    styles.optionText,
                    jobData.stream_type === stream && styles.optionTextSelected,
                  ]}
                >
                  {stream}
                </Text>
              </TouchableOpacity>
            ))}
          </View>
        </View>

        <TouchableOpacity
          style={[styles.submitButton, loading && styles.buttonDisabled]}
          onPress={handlePostJob}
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
      </ScrollView>
    </KeyboardAvoidingView>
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
    fontSize: 20,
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
  section: {
    marginBottom: 32,
  },
  sectionTitle: {
    fontSize: 18,
    fontWeight: '600',
    color: '#fff',
    marginBottom: 16,
  },
  label: {
    fontSize: 14,
    fontWeight: '500',
    color: '#E2E8F0',
    marginBottom: 8,
    marginTop: 12,
  },
  input: {
    backgroundColor: '#1E293B',
    borderWidth: 1,
    borderColor: '#334155',
    borderRadius: 8,
    paddingHorizontal: 16,
    paddingVertical: 12,
    fontSize: 16,
    color: '#fff',
  },
  textArea: {
    height: 100,
    textAlignVertical: 'top',
  },
  optionsGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 8,
  },
  option: {
    backgroundColor: '#1E293B',
    borderWidth: 1,
    borderColor: '#334155',
    borderRadius: 8,
    paddingHorizontal: 16,
    paddingVertical: 10,
  },
  optionSelected: {
    backgroundColor: '#6366F1',
    borderColor: '#6366F1',
  },
  optionText: {
    fontSize: 14,
    color: '#94A3B8',
  },
  optionTextSelected: {
    color: '#fff',
    fontWeight: '600',
  },
  switchRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    backgroundColor: '#1E293B',
    borderWidth: 1,
    borderColor: '#334155',
    borderRadius: 8,
    paddingHorizontal: 16,
    paddingVertical: 12,
  },
  createButton: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: '#6366F1',
    paddingVertical: 12,
    borderRadius: 8,
    marginBottom: 16,
  },
  createButtonText: {
    color: '#fff',
    fontSize: 14,
    fontWeight: '600',
    marginLeft: 8,
  },
  companyIdBadge: {
    backgroundColor: '#064E3B',
    paddingHorizontal: 12,
    paddingVertical: 8,
    borderRadius: 8,
    alignSelf: 'flex-start',
    marginBottom: 16,
  },
  companyIdText: {
    color: '#10B981',
    fontSize: 12,
    fontWeight: '600',
  },
  submitButton: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: '#10B981',
    paddingVertical: 16,
    borderRadius: 12,
    marginTop: 16,
  },
  submitButtonText: {
    color: '#fff',
    fontSize: 16,
    fontWeight: '600',
    marginLeft: 8,
  },
  buttonDisabled: {
    opacity: 0.5,
  },
});
