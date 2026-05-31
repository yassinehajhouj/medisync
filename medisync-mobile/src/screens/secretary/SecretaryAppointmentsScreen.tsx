import React, { useEffect, useState } from 'react';
import {
  View, Text, FlatList, StyleSheet, ActivityIndicator,
  Alert, RefreshControl, TouchableOpacity, TextInput,
} from 'react-native';
import { Appointment, AppointmentStatus } from '../../types';
import * as appointmentsApi from '../../api/appointments';
import { colors, radius, shadow, spacing, statusMeta } from '../../theme';

const ALL_STATUSES: AppointmentStatus[] = ['REQUESTED', 'CONFIRMED', 'CANCELLED', 'COMPLETED'];

export default function SecretaryAppointmentsScreen() {
  const [appointments, setAppointments] = useState<Appointment[]>([]);
  const [filtered, setFiltered] = useState<Appointment[]>([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [filter, setFilter] = useState<AppointmentStatus | 'ALL'>('ALL');
  const [search, setSearch] = useState('');

  const load = async () => {
    try {
      const { data } = await appointmentsApi.getSecretaryAppointments();
      setAppointments(data);
      setFiltered(data);
    } catch {
      Alert.alert('Error', 'Failed to load appointments');
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  };

  useEffect(() => { load(); }, []);

  useEffect(() => {
    let result = appointments;
    if (filter !== 'ALL') result = result.filter(a => a.status === filter);
    if (search) result = result.filter(a =>
      a.patientName.toLowerCase().includes(search.toLowerCase()) ||
      a.doctorName.toLowerCase().includes(search.toLowerCase())
    );
    setFiltered(result);
  }, [filter, search, appointments]);

  const updateStatus = async (id: number, status: AppointmentStatus) => {
    try {
      await appointmentsApi.updateAppointmentStatus(id, status);
      load();
    } catch {
      Alert.alert('Error', 'Failed to update');
    }
  };

  if (loading) return <View style={styles.center}><ActivityIndicator size="large" color={colors.primary} /></View>;

  return (
    <View style={styles.container}>
      <View style={styles.searchBox}>
        <View style={styles.searchWrap}>
          <Text style={styles.searchIcon}>🔍</Text>
          <TextInput
            style={styles.searchInput}
            value={search}
            onChangeText={setSearch}
            placeholder="Search patient or doctor..."
            placeholderTextColor={colors.textFaint}
          />
        </View>
      </View>

      <View style={styles.filters}>
        {(['ALL', ...ALL_STATUSES] as const).map(s => {
          const active = filter === s;
          const label = s === 'ALL' ? 'All' : statusMeta[s].label;
          return (
            <TouchableOpacity
              key={s}
              style={[styles.filterBtn, active && styles.filterBtnActive]}
              onPress={() => setFilter(s)}
              activeOpacity={0.8}
            >
              <Text style={[styles.filterText, active && styles.filterTextActive]}>{label}</Text>
            </TouchableOpacity>
          );
        })}
      </View>

      <FlatList
        data={filtered}
        keyExtractor={item => item.id.toString()}
        refreshControl={<RefreshControl refreshing={refreshing} onRefresh={() => { setRefreshing(true); load(); }} />}
        contentContainerStyle={filtered.length === 0 ? styles.empty : styles.list}
        ListEmptyComponent={<Text style={styles.emptyText}>No appointments found</Text>}
        renderItem={({ item }) => {
          const meta = statusMeta[item.status];
          return (
            <View style={[styles.card, { borderLeftColor: meta.color }]}>
              <View style={styles.cardHeader}>
                <View style={{ flex: 1, marginRight: 8 }}>
                  <Text style={styles.patientName}>{item.patientName}</Text>
                  <Text style={styles.doctorName}>Dr. {item.doctorName}</Text>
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
  searchBox: { padding: spacing.lg, paddingBottom: spacing.sm },
  searchWrap: {
    flexDirection: 'row', alignItems: 'center', backgroundColor: colors.surface,
    borderRadius: radius.md, borderWidth: 1, borderColor: colors.border, paddingHorizontal: 12, ...shadow.sm,
  },
  searchIcon: { fontSize: 14, marginRight: 8 },
  searchInput: { flex: 1, paddingVertical: 12, fontSize: 14, color: colors.text },
  filters: { flexDirection: 'row', flexWrap: 'wrap', paddingHorizontal: spacing.lg, gap: spacing.sm, marginBottom: spacing.sm },
  filterBtn: { paddingHorizontal: 14, paddingVertical: 7, borderRadius: radius.pill, backgroundColor: colors.surface, borderWidth: 1, borderColor: colors.border },
  filterBtnActive: { backgroundColor: colors.primary, borderColor: colors.primary },
  filterText: { fontSize: 12, fontWeight: '700', color: colors.textMuted },
  filterTextActive: { color: colors.white },
  list: { padding: spacing.lg, paddingTop: spacing.sm },
  empty: { flexGrow: 1, justifyContent: 'center', alignItems: 'center' },
  emptyText: { color: colors.textFaint, fontSize: 16, marginTop: 40 },
  card: {
    backgroundColor: colors.surface, borderRadius: radius.lg, padding: spacing.lg, marginBottom: spacing.md,
    borderLeftWidth: 4, ...shadow.sm,
  },
  cardHeader: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: 8 },
  patientName: { fontSize: 15, fontWeight: '800', color: colors.text },
  doctorName: { fontSize: 12, color: colors.textMuted, marginTop: 2 },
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
