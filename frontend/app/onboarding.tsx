import React, { useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  TextInput,
  ActivityIndicator,
  KeyboardAvoidingView,
  Platform,
  Alert,
} from 'react-native';
import { useRouter } from 'expo-router';
import { Ionicons } from '@expo/vector-icons';
import * as DocumentPicker from 'expo-document-picker';
import { useAuthStore } from '../store/authStore';
import api from '../utils/api';

const AREAS = [
  'Saúde',
  'Construção',
  'TI / Dados',
  'Educação (ECE)',
  'Hospitalidade',
  'Engenharia',
  'Outro',
];

const ENGLISH_LEVELS = ['CLB 4', 'CLB 5', 'CLB 6', 'CLB 7', 'CLB 8', 'CLB 9'];

const IMMIGRATION_STATUS = [
  'Fora do Canadá',
  'Study Permit',
  'Work Permit',
  'PGWP',
  'Visitor',
];

const AVAILABILITY = [
  'Imediato',
  '1-3 meses',
  '3-6 meses',
  '6+ meses',
];

export default function Onboarding() {
  const router = useRouter();
  const { user, setUser } = useAuthStore();
  const [loading, setLoading] = useState(false);
  const [step, setStep] = useState(1);
  
  const [formData, setFormData] = useState({
    age: '',
    country: '',
    experience_years: '',
    area: '',
    english_level: '',
    immigration_status: '',
    availability: '',
    resume_base64: '',
  });

  const handleDocumentPick = async () => {
    try {
      const result = await DocumentPicker.getDocumentAsync({
        type: 'application/pdf',
        copyToCacheDirectory: true,
      });

      if (!result.canceled && result.assets && result.assets[0]) {
        const file = result.assets[0];
        
        // Read file as base64
        const response = await fetch(file.uri);
        const blob = await response.blob();
        const reader = new FileReader();
        
        reader.onloadend = () => {
          const base64 = reader.result as string;
          setFormData({ ...formData, resume_base64: base64 });
          Alert.alert('Sucesso', 'Currículo enviado com sucesso!');
        };
        
        reader.readAsDataURL(blob);
      }
    } catch (error) {
      console.error('Error picking document:', error);
      Alert.alert('Erro', 'Não foi possível fazer upload do currículo');
    }
  };

  const handleSubmit = async () => {
    // Validate required fields
    if (!formData.age || !formData.country || !formData.experience_years || 
        !formData.area || !formData.english_level || !formData.immigration_status || 
        !formData.availability) {
      Alert.alert('Erro', 'Por favor, preencha todos os campos');
      return;
    }

    setLoading(true);
    try {
      const response = await api.put('/users/profile', {
        age: parseInt(formData.age),
        country: formData.country,
        experience_years: parseInt(formData.experience_years),
        area: formData.area,
        english_level: formData.english_level,
        immigration_status: formData.immigration_status,
        availability: formData.availability,
        resume_base64: formData.resume_base64,
      });

      setUser(response.data);
      router.replace('/(tabs)/feed');
    } catch (error) {
      console.error('Error updating profile:', error);
      Alert.alert('Erro', 'Não foi possível salvar o perfil');
    } finally {
      setLoading(false);
    }
  };

  const renderStep1 = () => (
    <View>
      <Text style={styles.stepTitle}>Informações Básicas</Text>
      
      <View style={styles.inputGroup}>
        <Text style={styles.label}>Idade</Text>
        <TextInput
          style={styles.input}
          placeholder="Ex: 28"
          placeholderTextColor="#64748B"
          keyboardType="number-pad"
          value={formData.age}
          onChangeText={(text) => setFormData({ ...formData, age: text })}
        />
      </View>

      <View style={styles.inputGroup}>
        <Text style={styles.label}>País de Origem</Text>
        <TextInput
          style={styles.input}
          placeholder="Ex: Brasil"
          placeholderTextColor="#64748B"
          value={formData.country}
          onChangeText={(text) => setFormData({ ...formData, country: text })}
        />
      </View>

      <View style={styles.inputGroup}>
        <Text style={styles.label}>Anos de Experiência</Text>
        <TextInput
          style={styles.input}
          placeholder="Ex: 5"
          placeholderTextColor="#64748B"
          keyboardType="number-pad"
          value={formData.experience_years}
          onChangeText={(text) => setFormData({ ...formData, experience_years: text })}
        />
      </View>

      <TouchableOpacity
        style={styles.nextButton}
        onPress={() => setStep(2)}
      >
        <Text style={styles.nextButtonText}>Próximo</Text>
      </TouchableOpacity>
    </View>
  );

  const renderStep2 = () => (
    <View>
      <Text style={styles.stepTitle}>Área Profissional</Text>
      
      <View style={styles.inputGroup}>
        <Text style={styles.label}>Área de Atuação</Text>
        <View style={styles.optionsGrid}>
          {AREAS.map((area) => (
            <TouchableOpacity
              key={area}
              style={[
                styles.option,
                formData.area === area && styles.optionSelected,
              ]}
              onPress={() => setFormData({ ...formData, area })}
            >
              <Text
                style={[
                  styles.optionText,
                  formData.area === area && styles.optionTextSelected,
                ]}
              >
                {area}
              </Text>
            </TouchableOpacity>
          ))}
        </View>
      </View>

      <View style={styles.inputGroup}>
        <Text style={styles.label}>Nível de Inglês</Text>
        <View style={styles.optionsGrid}>
          {ENGLISH_LEVELS.map((level) => (
            <TouchableOpacity
              key={level}
              style={[
                styles.option,
                formData.english_level === level && styles.optionSelected,
              ]}
              onPress={() => setFormData({ ...formData, english_level: level })}
            >
              <Text
                style={[
                  styles.optionText,
                  formData.english_level === level && styles.optionTextSelected,
                ]}
              >
                {level}
              </Text>
            </TouchableOpacity>
          ))}
        </View>
      </View>

      <View style={styles.buttonRow}>
        <TouchableOpacity
          style={styles.backButton}
          onPress={() => setStep(1)}
        >
          <Text style={styles.backButtonText}>Voltar</Text>
        </TouchableOpacity>
        <TouchableOpacity
          style={styles.nextButton}
          onPress={() => setStep(3)}
        >
          <Text style={styles.nextButtonText}>Próximo</Text>
        </TouchableOpacity>
      </View>
    </View>
  );

  const renderStep3 = () => (
    <View>
      <Text style={styles.stepTitle}>Status de Imigração</Text>
      
      <View style={styles.inputGroup}>
        <Text style={styles.label}>Situação Atual</Text>
        <View style={styles.optionsGrid}>
          {IMMIGRATION_STATUS.map((status) => (
            <TouchableOpacity
              key={status}
              style={[
                styles.option,
                formData.immigration_status === status && styles.optionSelected,
              ]}
              onPress={() => setFormData({ ...formData, immigration_status: status })}
            >
              <Text
                style={[
                  styles.optionText,
                  formData.immigration_status === status && styles.optionTextSelected,
                ]}
              >
                {status}
              </Text>
            </TouchableOpacity>
          ))}
        </View>
      </View>

      <View style={styles.inputGroup}>
        <Text style={styles.label}>Disponibilidade</Text>
        <View style={styles.optionsGrid}>
          {AVAILABILITY.map((avail) => (
            <TouchableOpacity
              key={avail}
              style={[
                styles.option,
                formData.availability === avail && styles.optionSelected,
              ]}
              onPress={() => setFormData({ ...formData, availability: avail })}
            >
              <Text
                style={[
                  styles.optionText,
                  formData.availability === avail && styles.optionTextSelected,
                ]}
              >
                {avail}
              </Text>
            </TouchableOpacity>
          ))}
        </View>
      </View>

      <View style={styles.inputGroup}>
        <Text style={styles.label}>Currículo (Opcional)</Text>
        <TouchableOpacity style={styles.uploadButton} onPress={handleDocumentPick}>
          <Ionicons name="document-text" size={20} color="#6366F1" />
          <Text style={styles.uploadButtonText}>
            {formData.resume_base64 ? 'Currículo enviado ✓' : 'Enviar currículo (PDF)'}
          </Text>
        </TouchableOpacity>
      </View>

      <View style={styles.buttonRow}>
        <TouchableOpacity
          style={styles.backButton}
          onPress={() => setStep(2)}
        >
          <Text style={styles.backButtonText}>Voltar</Text>
        </TouchableOpacity>
        <TouchableOpacity
          style={[styles.nextButton, loading && styles.buttonDisabled]}
          onPress={handleSubmit}
          disabled={loading}
        >
          {loading ? (
            <ActivityIndicator color="#fff" />
          ) : (
            <Text style={styles.nextButtonText}>Concluir</Text>
          )}
        </TouchableOpacity>
      </View>
    </View>
  );

  return (
    <KeyboardAvoidingView
      style={styles.container}
      behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
    >
      <ScrollView
        style={styles.scrollView}
        contentContainerStyle={styles.scrollContent}
        keyboardShouldPersistTaps="handled"
      >
        <View style={styles.header}>
          <Text style={styles.title}>Complete seu perfil</Text>
          <Text style={styles.subtitle}>
            Etapa {step} de 3
          </Text>
        </View>

        <View style={styles.progressBar}>
          <View style={[styles.progressFill, { width: `${(step / 3) * 100}%` }]} />
        </View>

        <View style={styles.form}>
          {step === 1 && renderStep1()}
          {step === 2 && renderStep2()}
          {step === 3 && renderStep3()}
        </View>
      </ScrollView>
    </KeyboardAvoidingView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#0F172A',
  },
  scrollView: {
    flex: 1,
  },
  scrollContent: {
    paddingBottom: 40,
  },
  header: {
    paddingTop: 60,
    paddingHorizontal: 24,
    paddingBottom: 24,
  },
  title: {
    fontSize: 28,
    fontWeight: 'bold',
    color: '#fff',
    marginBottom: 8,
  },
  subtitle: {
    fontSize: 16,
    color: '#94A3B8',
  },
  progressBar: {
    height: 4,
    backgroundColor: '#1E293B',
    marginHorizontal: 24,
    marginBottom: 32,
    borderRadius: 2,
    overflow: 'hidden',
  },
  progressFill: {
    height: '100%',
    backgroundColor: '#6366F1',
  },
  form: {
    paddingHorizontal: 24,
  },
  stepTitle: {
    fontSize: 20,
    fontWeight: '600',
    color: '#fff',
    marginBottom: 24,
  },
  inputGroup: {
    marginBottom: 24,
  },
  label: {
    fontSize: 14,
    fontWeight: '500',
    color: '#E2E8F0',
    marginBottom: 8,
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
  uploadButton: {
    backgroundColor: '#1E293B',
    borderWidth: 1,
    borderColor: '#334155',
    borderRadius: 8,
    paddingVertical: 16,
    paddingHorizontal: 16,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
  },
  uploadButtonText: {
    fontSize: 14,
    color: '#6366F1',
    marginLeft: 8,
  },
  buttonRow: {
    flexDirection: 'row',
    gap: 12,
    marginTop: 8,
  },
  nextButton: {
    flex: 1,
    backgroundColor: '#6366F1',
    paddingVertical: 16,
    borderRadius: 8,
    alignItems: 'center',
  },
  nextButtonText: {
    color: '#fff',
    fontSize: 16,
    fontWeight: '600',
  },
  backButton: {
    flex: 1,
    backgroundColor: '#1E293B',
    borderWidth: 1,
    borderColor: '#334155',
    paddingVertical: 16,
    borderRadius: 8,
    alignItems: 'center',
  },
  backButtonText: {
    color: '#94A3B8',
    fontSize: 16,
    fontWeight: '600',
  },
  buttonDisabled: {
    opacity: 0.5,
  },
});
