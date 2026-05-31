import React from 'react';
import { View, Text, StyleSheet, TouchableOpacity, Alert, ScrollView } from 'react-native';
import { useAuth } from '../context/AuthContext';
import { colors, radius, shadow, spacing } from '../theme';

const ROLE_META: Record<string, { label: string; icon: string }> = {
  patient: { label: 'Patient', icon: '🧑' },
  doctor: { label: 'Doctor', icon: '🩺' },
  secretary: { label: 'Secretary', icon: '🗂️' },
  admin: { label: 'Admin', icon: '🛡️' },
};

export default function ProfileScreen() {
  const { user, logout } = useAuth();

  const handleLogout = () => {
    Alert.alert('Sign Out', 'Are you sure?', [
      { text: 'Cancel', style: 'cancel' },
      { text: 'Sign Out', style: 'destructive', onPress: logout },
    ]);
  };

  const roleInfo = (user?.role && ROLE_META[user.role]) || { label: user?.role?.toUpperCase() || '', icon: '👤' };

  return (
    <ScrollView style={styles.container} contentContainerStyle={styles.content}>
      <View style={styles.headerCard}>
        <View style={styles.avatar}>
          <Text style={styles.avatarText}>{user?.firstName?.[0]}{user?.lastName?.[0]}</Text>
        </View>
        <Text style={styles.name}>{user?.firstName} {user?.lastName}</Text>
        <Text style={styles.email}>{user?.email}</Text>
        <View style={styles.roleBadge}>
          <Text style={styles.roleText}>{roleInfo.icon}  {roleInfo.label}</Text>
        </View>
      </View>

      <View style={styles.infoCard}>
        <View style={styles.infoRow}>
          <Text style={styles.infoIcon}>✉️</Text>
          <View style={styles.infoTextWrap}>
            <Text style={styles.infoLabel}>Email</Text>
            <Text style={styles.infoValue}>{user?.email}</Text>
          </View>
        </View>
        {user?.phone ? (
          <View style={[styles.infoRow, styles.infoRowBorder]}>
            <Text style={styles.infoIcon}>📞</Text>
            <View style={styles.infoTextWrap}>
              <Text style={styles.infoLabel}>Phone</Text>
              <Text style={styles.infoValue}>{user.phone}</Text>
            </View>
          </View>
        ) : null}
        <View style={[styles.infoRow, styles.infoRowBorder]}>
          <Text style={styles.infoIcon}>{roleInfo.icon}</Text>
          <View style={styles.infoTextWrap}>
            <Text style={styles.infoLabel}>Account type</Text>
            <Text style={styles.infoValue}>{roleInfo.label}</Text>
          </View>
        </View>
      </View>

      <TouchableOpacity style={styles.logoutBtn} onPress={handleLogout} activeOpacity={0.85}>
        <Text style={styles.logoutText}>Sign Out</Text>
      </TouchableOpacity>

      <Text style={styles.brand}>MediSync ✚</Text>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: colors.bg },
  content: { padding: spacing.lg, paddingTop: spacing.xl },
  headerCard: { backgroundColor: colors.surface, borderRadius: radius.xl, alignItems: 'center', paddingVertical: spacing.xl, ...shadow.md },
  avatar: { width: 92, height: 92, borderRadius: 46, backgroundColor: colors.primary, justifyContent: 'center', alignItems: 'center', marginBottom: spacing.md, ...shadow.primary },
  avatarText: { color: colors.white, fontSize: 30, fontWeight: '800' },
  name: { fontSize: 23, fontWeight: '800', color: colors.text },
  email: { fontSize: 14, color: colors.textFaint, marginTop: 4 },
  roleBadge: { backgroundColor: colors.primarySoft, paddingHorizontal: 16, paddingVertical: 6, borderRadius: radius.pill, marginTop: spacing.md },
  roleText: { color: colors.primary, fontWeight: '800', fontSize: 13 },
  infoCard: { backgroundColor: colors.surface, borderRadius: radius.lg, padding: spacing.xs, marginTop: spacing.lg, ...shadow.sm },
  infoRow: { flexDirection: 'row', alignItems: 'center', padding: spacing.lg },
  infoRowBorder: { borderTopWidth: 1, borderTopColor: colors.border },
  infoIcon: { fontSize: 18, marginRight: spacing.md },
  infoTextWrap: { flex: 1 },
  infoLabel: { fontSize: 11, color: colors.textFaint, fontWeight: '700', textTransform: 'uppercase', letterSpacing: 0.5 },
  infoValue: { fontSize: 15, color: colors.text, marginTop: 2, fontWeight: '600' },
  logoutBtn: { marginTop: spacing.xl, backgroundColor: colors.dangerSoft, borderRadius: radius.md, paddingVertical: 15, alignItems: 'center' },
  logoutText: { color: colors.danger, fontWeight: '800', fontSize: 16 },
  brand: { textAlign: 'center', color: colors.textFaint, fontSize: 13, fontWeight: '700', marginTop: spacing.xl },
});
