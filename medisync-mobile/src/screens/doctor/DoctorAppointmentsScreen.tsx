import React, { useEffect, useState } from 'react';
import {
  View, Text, FlatList, StyleSheet, ActivityIndicator,
  Alert, RefreshControl, TouchableOpacity,
} from 'react-native';
import { Appointment, AppointmentStatus } from '../../types';
import * as appointmentsApi from '../../api/appointments';
import { colors, radius, shadow, spacing, statusMeta } from '../../theme';

export default function DoctorAppointmentsScreen() {
  const [appointments, setAppointments] = useState<Appointment[]>([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);

  const load = async () => {
    try {
      const { data } = await appointmentsApi.getDoctorAppointments();
      setAppointments(data);
    } catch {
      Alert.alert('Error', 'Failed to load appointments');
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  };

  useEffect(() => { load(); }, []);

  const updateStatus = async (id: number, status: AppointmentStatus) => {
    try {
      await appointmentsApi.updateAppointmentStatus(id, status);
      load();
    } catch {
      Alert.alert('Error', 'Failed to update appointment');
    }
  };

  if (loading) return <View style={styles.center}><ActivityIndicator size="large" color={colors.primary} /></View>;

  return (
    <View style={styles.container}>
      <FlatList
        data={appointments}
        keyExtractor={item => item.id.toString()}
        refreshControl={<RefreshControl refreshing={refreshing} onRefresh={() => { setRefreshing(true); load(); }} />}
        contentContainerStyle={appointments.length === 0 ? styles.empty : styles.list}
        ListEmptyComponent={
          <View style={styles.emptyBox}>
            <Text style={styles.emptyEmoji}>🗓️</Text>
            <Text style={styles.emptyText}>No appointments</Text>
          </View>
        }
        renderItem={({ item }) => {
          const meta = statusMeta[item.status];
          return (
            <View style={[styles.card, { borderLeftColor: meta.color }]}>
              <View style={styles.cardHeader}>
                <View style={styles.patientRow}>
                  <View style={styles.avatar}><Text style={styles.avatarText}>{(item.patientName || '?')[0].toUpperCase()}</Text></View>
                  <Text style={styles.patientName}>{item.patientName}</Text>
                </View>
                <View style={[styles.badge, { backgroundColor: meta.color + '1A' }]}>
                  <Text style={[styles.badgeText, { color: meta.color }]}>{meta.icon} {meta.label}</Text>
                </View>
              </View>
              <View style={styles.dateRow}>
                <Text style={styles.dateIcon}>🕐</Text>
                <Text style={styles.date}>{new Date(item.startsAt).toLocaleString()}</Text>
              </View>
              {!!item.reason && <Text style={styles.reason}>{item.reason}</Text>}

              {item.status === 'REQUESTED' && (
                <View style={styles.actions}>
                  <TouchableOpacity style={[styles.actionBtn, styles.confirm]} onPress={() => updateStatus(item.id, 'CONFIRMED')} activeOpacity={0.85}>
                    <Text style={styles.actionText}>✓ Confirm</Text>
                  </TouchableOpacity>
                  <TouchableOpacity style={[styles.actionBtn, styles.cancel]} onPress={() => updateStatus(item.id, 'CANCELLED')} activeOpacity={0.85}>
                    <Text style={styles.cancelText}>✕ Cancel</Text>
                  </TouchableOpacity>
                </View>
              )}
            </View>
          );
        }}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: colors.bg },
  center: { flex: 1, justifyContent: 'center', alignItems: 'center', backgroundColor: colors.bg },
  list: { padding: spacing.lg },
  empty: { flexGrow: 1, justifyContent: 'center', alignItems: 'center' },
  emptyBox: { alignItems: 'center' },
  emptyEmoji: { fontSize: 44, marginBottom: 12 },
  emptyText: { color: colors.textMuted, fontSize: 17, fontWeight: '700' },
  card: {
    backgroundColor: colors.surface, borderRadius: radius.lg, padding: spacing.lg, marginBottom: spacing.md,
    borderLeftWidth: 4, ...shadow.sm,
  },
  cardHeader: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: 8 },
  patientRow: { flexDirection: 'row', alignItems: 'center', flex: 1, marginRight: 8 },
  avatar: { width: 34, height: 34, borderRadius: 17, backgroundColor: colors.primaryTint, justifyContent: 'center', alignItems: 'center', marginRight: 10 },
  avatarText: { color: colors.primary, fontWeight: '800', fontSize: 14 },
  patientName: { fontSize: 16, fontWeight: '800', color: colors.text, flexShrink: 1 },
  dateRow: { flexDirection: 'row', alignItems: 'center', marginBottom: 4 },
  dateIcon: { fontSize: 12, marginRight: 5 },
  date: { fontSize: 13, color: colors.primary, fontWeight: '700' },
  reason: { fontSize: 13, color: colors.textMuted, lineHeight: 18 },
  badge: { paddingHorizontal: 10, paddingVertical: 4, borderRadius: radius.pill },
  badgeText: { fontSize: 11, fontWeight: '800' },
  actions: { flexDirection: 'row', gap: spacing.sm, marginTop: spacing.md },
  actionBtn: { flex: 1, borderRadius: radius.md, padding: 11, alignItems: 'center' },
  confirm: { backgroundColor: colors.success },
  cancel: { backgroundColor: colors.surface, borderWidth: 1.5, borderColor: colors.danger },
  actionText: { color: colors.white, fontWeight: '800' },
  cancelText: { color: colors.danger, fontWeight: '800' },
});
