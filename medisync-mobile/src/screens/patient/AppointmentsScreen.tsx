import React, { useEffect, useState } from 'react';
import {
  View, Text, FlatList, StyleSheet, TouchableOpacity,
  ActivityIndicator, Alert, RefreshControl,
} from 'react-native';
import { Appointment } from '../../types';
import * as appointmentsApi from '../../api/appointments';
import { colors, radius, shadow, spacing, statusMeta } from '../../theme';

export default function AppointmentsScreen({ navigation }: any) {
  const [appointments, setAppointments] = useState<Appointment[]>([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);

  const load = async () => {
    try {
      const { data } = await appointmentsApi.getMyAppointments();
      setAppointments(data);
    } catch {
      Alert.alert('Error', 'Failed to load appointments');
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  };

  useEffect(() => { load(); }, []);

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
            <Text style={styles.emptyEmoji}>📅</Text>
            <Text style={styles.emptyText}>No appointments yet</Text>
            <Text style={styles.emptySub}>Tap “Book” to schedule your first visit.</Text>
          </View>
        }
        renderItem={({ item }) => {
          const meta = statusMeta[item.status];
          return (
            <View style={[styles.card, { borderLeftColor: meta.color }]}>
              <View style={styles.cardHeader}>
                <Text style={styles.doctorName}>Dr. {item.doctorName}</Text>
                <View style={[styles.badge, { backgroundColor: meta.color + '1A' }]}>
                  <Text style={[styles.badgeText, { color: meta.color }]}>{meta.icon} {meta.label}</Text>
                </View>
              </View>
              <Text style={styles.specialty}>{item.specialty}</Text>
              <View style={styles.dateRow}>
                <Text style={styles.dateIcon}>🕐</Text>
                <Text style={styles.date}>{new Date(item.startsAt).toLocaleString()}</Text>
              </View>
              {!!item.reason && <Text style={styles.reason}>{item.reason}</Text>}
            </View>
          );
        }}
      />

      <TouchableOpacity style={styles.fab} onPress={() => navigation.navigate('BookAppointment')} activeOpacity={0.85}>
        <Text style={styles.fabText}>＋  Book</Text>
      </TouchableOpacity>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: colors.bg },
  center: { flex: 1, justifyContent: 'center', alignItems: 'center', backgroundColor: colors.bg },
  list: { padding: spacing.lg, paddingBottom: 96 },
  empty: { flexGrow: 1, justifyContent: 'center', alignItems: 'center' },
  emptyBox: { alignItems: 'center', paddingHorizontal: spacing.xl },
  emptyEmoji: { fontSize: 44, marginBottom: 12 },
  emptyText: { color: colors.textMuted, fontSize: 17, fontWeight: '700' },
  emptySub: { color: colors.textFaint, fontSize: 13, marginTop: 4, textAlign: 'center' },
  card: {
    backgroundColor: colors.surface, borderRadius: radius.lg, padding: spacing.lg, marginBottom: spacing.md,
    borderLeftWidth: 4, ...shadow.sm,
  },
  cardHeader: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: 4 },
  doctorName: { fontSize: 16, fontWeight: '800', color: colors.text, flex: 1, marginRight: 8 },
  specialty: { fontSize: 13, color: colors.textMuted, marginBottom: 8 },
  dateRow: { flexDirection: 'row', alignItems: 'center', marginBottom: 4 },
  dateIcon: { fontSize: 12, marginRight: 5 },
  date: { fontSize: 13, color: colors.primary, fontWeight: '700' },
  reason: { fontSize: 13, color: colors.textMuted, lineHeight: 18 },
  badge: { paddingHorizontal: 10, paddingVertical: 4, borderRadius: radius.pill },
  badgeText: { fontSize: 11, fontWeight: '800' },
  fab: {
    position: 'absolute', bottom: 22, right: 20, backgroundColor: colors.primary,
    borderRadius: radius.pill, paddingHorizontal: 22, paddingVertical: 14, ...shadow.primary,
  },
  fabText: { color: colors.white, fontWeight: '800', fontSize: 15 },
});
