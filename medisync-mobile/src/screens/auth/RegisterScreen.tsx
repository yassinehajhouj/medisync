import React, { useState } from 'react';
import {
  View, Text, TextInput, TouchableOpacity, StyleSheet,
  ActivityIndicator, Alert, KeyboardAvoidingView, Platform, ScrollView,
} from 'react-native';
import { useAuth } from '../../context/AuthContext';
import * as authApi from '../../api/auth';
import { colors, radius, shadow, spacing } from '../../theme';

type RoleOption = 'PATIENT' | 'DOCTOR' | 'SECRETARY';
const ROLES: { value: RoleOption; label: string; icon: string }[] = [
  { value: 'PATIENT', label: 'Patient', icon: '🧑' },
  { value: 'DOCTOR', label: 'Doctor', icon: '🩺' },
  { value: 'SECRETARY', label: 'Secretary', icon: '🗂️' },
];

export default function RegisterScreen({ navigation }: any) {
  const { login } = useAuth();
  const [form, setForm] = useState({ firstName: '', lastName: '', email: '', password: '', phone: '' });
  const [role, setRole] = useState<RoleOption>('PATIENT');
  const [loading, setLoading] = useState(false);

  const set = (key: string) => (val: string) => setForm(f => ({ ...f, [key]: val }));

  const handleRegister = async () => {
    if (!form.firstName || !form.lastName || !form.email || !form.password) {
      Alert.alert('Error', 'Please fill in all required fields');
      return;
    }
    // Backend requires: 8+ chars, 1 uppercase, 1 number, 1 special character
    const strongPassword = /^(?=.*[A-Z])(?=.*\d)(?=.*[^A-Za-z0-9]).{8,}$/;
    if (!strongPassword.test(form.password)) {
      Alert.alert(
        'Weak password',
        'Password must be at least 8 characters and include an uppercase letter, a number, and a special character (e.g. Test@1234).'
      );
      return;
    }
    setLoading(true);
    try {
      const { data } = await authApi.register({ ...form, role });
      await login(data.token, data.user);
    } catch (e: any) {
      if (!e.response) {
        Alert.alert(
          'Cannot reach server',
          `Could not connect to the backend.\n\n${e.message}\n\nCheck that the phone can reach the API URL.`
        );
      } else {
        Alert.alert('Registration failed', e.response?.data?.message || `Error ${e.response.status}`);
      }
    } finally {
      setLoading(false);
    }
  };

  return (
    <KeyboardAvoidingView style={styles.flex} behavior={Platform.OS === 'ios' ? 'padding' : undefined}>
      <ScrollView contentContainerStyle={styles.container} keyboardShouldPersistTaps="handled">
        <View style={styles.hero}>
          <View style={styles.logoBadge}><Text style={styles.logoBadgeText}>✚</Text></View>
          <Text style={styles.logo}>MediSync</Text>
          <Text style={styles.subtitle}>Create your account</Text>
        </View>

        <View style={styles.card}>
          <Text style={styles.title}>Register</Text>

          <Text style={styles.label}>I am a</Text>
          <View style={styles.segment}>
            {ROLES.map(r => {
              const active = role === r.value;
              return (
                <TouchableOpacity
                  key={r.value}
                  style={[styles.segmentBtn, active && styles.segmentBtnActive]}
                  onPress={() => setRole(r.value)}
                  activeOpacity={0.8}
                >
                  <Text style={styles.segmentIcon}>{r.icon}</Text>
                  <Text style={[styles.segmentText, active && styles.segmentTextActive]}>{r.label}</Text>
                </TouchableOpacity>
              );
            })}
          </View>
          {role === 'DOCTOR' && (
            <Text style={styles.roleNote}>
              ℹ️ A doctor account can sign in, but won't appear in the bookable doctors list until a clinic admin sets up its profile.
            </Text>
          )}

          {[
            { key: 'firstName', label: 'First Name *', placeholder: 'John' },
            { key: 'lastName', label: 'Last Name *', placeholder: 'Doe' },
            { key: 'email', label: 'Email *', placeholder: 'john@email.com', keyboard: 'email-address' as any },
            { key: 'password', label: 'Password *', placeholder: '••••••••', secure: true },
            { key: 'phone', label: 'Phone (optional)', placeholder: '+1 234 567 890', keyboard: 'phone-pad' as any },
          ].map(({ key, label, placeholder, keyboard, secure }) => (
            <View key={key}>
              <Text style={styles.label}>{label}</Text>
              <TextInput
                style={styles.input}
                value={(form as any)[key]}
                onChangeText={set(key)}
                keyboardType={keyboard}
                autoCapitalize={key === 'email' ? 'none' : 'words'}
                secureTextEntry={secure}
                placeholder={placeholder}
                placeholderTextColor={colors.textFaint}
              />
              {key === 'password' && (
                <Text style={styles.hint}>
                  Min 8 chars, 1 uppercase, 1 number & 1 special character (e.g. Test@1234)
                </Text>
              )}
            </View>
          ))}

          <TouchableOpacity style={styles.button} onPress={handleRegister} disabled={loading} activeOpacity={0.85}>
            {loading ? <ActivityIndicator color="#fff" /> : <Text style={styles.buttonText}>Create Account</Text>}
          </TouchableOpacity>

          <TouchableOpacity onPress={() => navigation.goBack()} style={styles.linkWrap}>
            <Text style={styles.link}>Already have an account? <Text style={styles.linkBold}>Sign In</Text></Text>
          </TouchableOpacity>
        </View>
      </ScrollView>
    </KeyboardAvoidingView>
  );
}

const styles = StyleSheet.create({
  flex: { flex: 1, backgroundColor: colors.bg },
  container: { flexGrow: 1, justifyContent: 'center', padding: spacing.xl, paddingVertical: 40 },
  hero: { alignItems: 'center', marginBottom: spacing.xl },
  logoBadge: {
    width: 64, height: 64, borderRadius: radius.xl, backgroundColor: colors.primary,
    justifyContent: 'center', alignItems: 'center', marginBottom: 12, ...shadow.primary,
  },
  logoBadgeText: { color: colors.white, fontSize: 32, fontWeight: '800' },
  logo: { fontSize: 32, fontWeight: '800', color: colors.text, letterSpacing: 0.5 },
  subtitle: { fontSize: 14, color: colors.textMuted, marginTop: 4 },
  card: { backgroundColor: colors.surface, borderRadius: radius.xl, padding: spacing.xl, ...shadow.md },
  title: { fontSize: 22, fontWeight: '800', color: colors.text, marginBottom: spacing.lg },
  label: { fontSize: 13, fontWeight: '600', color: colors.textMuted, marginBottom: 6 },
  segment: {
    flexDirection: 'row', backgroundColor: colors.surfaceAlt, borderRadius: radius.md,
    padding: 4, gap: 4, marginBottom: spacing.md,
  },
  segmentBtn: { flex: 1, alignItems: 'center', paddingVertical: 10, borderRadius: radius.sm },
  segmentBtnActive: { backgroundColor: colors.primary, ...shadow.sm },
  segmentIcon: { fontSize: 18, marginBottom: 2 },
  segmentText: { fontSize: 12, fontWeight: '700', color: colors.textMuted },
  segmentTextActive: { color: colors.white },
  roleNote: {
    fontSize: 12, color: colors.textMuted, backgroundColor: colors.primarySoft,
    borderRadius: radius.sm, padding: 10, marginBottom: spacing.md, lineHeight: 17,
  },
  input: {
    borderWidth: 1, borderColor: colors.border, borderRadius: radius.md, padding: 13, fontSize: 15,
    color: colors.text, marginBottom: spacing.lg, backgroundColor: colors.surfaceAlt,
  },
  hint: { fontSize: 11, color: colors.textFaint, marginTop: -10, marginBottom: spacing.lg, lineHeight: 15 },
  button: {
    backgroundColor: colors.primary, borderRadius: radius.md, padding: 15, alignItems: 'center',
    marginTop: spacing.xs, marginBottom: spacing.lg, ...shadow.primary,
  },
  buttonText: { color: colors.white, fontWeight: '700', fontSize: 16 },
  linkWrap: { alignItems: 'center' },
  link: { textAlign: 'center', color: colors.textMuted, fontSize: 14 },
  linkBold: { color: colors.primary, fontWeight: '700' },
});
