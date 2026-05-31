import React, { useState } from 'react';
import {
  View, Text, TextInput, TouchableOpacity, StyleSheet,
  ActivityIndicator, Alert, KeyboardAvoidingView, Platform, ScrollView,
} from 'react-native';
import { useAuth } from '../../context/AuthContext';
import * as authApi from '../../api/auth';
import { colors, radius, shadow, spacing } from '../../theme';

export default function LoginScreen({ navigation }: any) {
  const { login } = useAuth();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [loading, setLoading] = useState(false);

  const handleLogin = async () => {
    if (!email || !password) {
      Alert.alert('Error', 'Please fill in all fields');
      return;
    }
    setLoading(true);
    try {
      const { data } = await authApi.login(email, password);
      await login(data.token, data.user);
    } catch (e: any) {
      if (!e.response) {
        // No HTTP response at all -> the request never reached the backend.
        Alert.alert(
          'Cannot reach server',
          `Could not connect to the backend.\n\n${e.message}\n\nCheck that the phone can reach the API URL.`
        );
      } else if (e.response.status === 401 || e.response.status === 403) {
        Alert.alert('Login failed', 'Invalid email or password.');
      } else {
        Alert.alert('Login failed', e.response?.data?.message || `Error ${e.response.status}`);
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
          <Text style={styles.subtitle}>Your healthcare companion</Text>
        </View>

        <View style={styles.card}>
          <Text style={styles.title}>Welcome back</Text>
          <Text style={styles.caption}>Sign in to continue</Text>

          <Text style={styles.label}>Email</Text>
          <View style={styles.inputWrap}>
            <Text style={styles.inputIcon}>✉️</Text>
            <TextInput
              style={styles.input}
              value={email}
              onChangeText={setEmail}
              keyboardType="email-address"
              autoCapitalize="none"
              placeholder="your@email.com"
              placeholderTextColor={colors.textFaint}
            />
          </View>

          <Text style={styles.label}>Password</Text>
          <View style={styles.inputWrap}>
            <Text style={styles.inputIcon}>🔒</Text>
            <TextInput
              style={styles.input}
              value={password}
              onChangeText={setPassword}
              secureTextEntry
              placeholder="••••••••"
              placeholderTextColor={colors.textFaint}
            />
          </View>

          <TouchableOpacity style={styles.button} onPress={handleLogin} disabled={loading} activeOpacity={0.85}>
            {loading ? <ActivityIndicator color="#fff" /> : <Text style={styles.buttonText}>Sign In</Text>}
          </TouchableOpacity>

          <TouchableOpacity onPress={() => navigation.navigate('Register')} style={styles.linkWrap}>
            <Text style={styles.link}>Don't have an account? <Text style={styles.linkBold}>Register</Text></Text>
          </TouchableOpacity>
        </View>
      </ScrollView>
    </KeyboardAvoidingView>
  );
}

const styles = StyleSheet.create({
  flex: { flex: 1, backgroundColor: colors.bg },
  container: { flexGrow: 1, justifyContent: 'center', padding: spacing.xl },
  hero: { alignItems: 'center', marginBottom: spacing.xl },
  logoBadge: {
    width: 72, height: 72, borderRadius: radius.xl, backgroundColor: colors.primary,
    justifyContent: 'center', alignItems: 'center', marginBottom: 14, ...shadow.primary,
  },
  logoBadgeText: { color: colors.white, fontSize: 36, fontWeight: '800' },
  logo: { fontSize: 34, fontWeight: '800', color: colors.text, letterSpacing: 0.5 },
  subtitle: { fontSize: 14, color: colors.textMuted, marginTop: 4 },
  card: { backgroundColor: colors.surface, borderRadius: radius.xl, padding: spacing.xl, ...shadow.md },
  title: { fontSize: 22, fontWeight: '800', color: colors.text },
  caption: { fontSize: 14, color: colors.textFaint, marginTop: 2, marginBottom: spacing.lg },
  label: { fontSize: 13, fontWeight: '600', color: colors.textMuted, marginBottom: 6 },
  inputWrap: {
    flexDirection: 'row', alignItems: 'center', borderWidth: 1, borderColor: colors.border,
    borderRadius: radius.md, backgroundColor: colors.surfaceAlt, paddingHorizontal: 12, marginBottom: spacing.lg,
  },
  inputIcon: { fontSize: 15, marginRight: 8 },
  input: { flex: 1, paddingVertical: 13, fontSize: 15, color: colors.text },
  button: {
    backgroundColor: colors.primary, borderRadius: radius.md, padding: 15, alignItems: 'center',
    marginTop: spacing.sm, marginBottom: spacing.lg, ...shadow.primary,
  },
  buttonText: { color: colors.white, fontWeight: '700', fontSize: 16 },
  linkWrap: { alignItems: 'center' },
  link: { textAlign: 'center', color: colors.textMuted, fontSize: 14 },
  linkBold: { color: colors.primary, fontWeight: '700' },
});
