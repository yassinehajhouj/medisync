import React, { useEffect, useState } from 'react';
import {
  View, Text, FlatList, StyleSheet, ActivityIndicator,
  Alert, RefreshControl, TouchableOpacity, Modal, ScrollView,
} from 'react-native';
import { MedicalRecord } from '../../types';
import * as medicalApi from '../../api/medicalRecords';
import { colors, radius, shadow, spacing } from '../../theme';

export default function MedicalRecordsScreen() {
  const [records, setRecords] = useState<MedicalRecord[]>([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [selected, setSelected] = useState<MedicalRecord | null>(null);

  const load = async () => {
    try {
      const { data } = await medicalApi.getMyRecords();
      setRecords(data);
    } catch {
      Alert.alert('Error', 'Failed to load medical records');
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
        data={records}
        keyExtractor={item => item.id.toString()}
        refreshControl={<RefreshControl refreshing={refreshing} onRefresh={() => { setRefreshing(true); load(); }} />}
        contentContainerStyle={records.length === 0 ? styles.empty : styles.list}
        ListEmptyComponent={
          <View style={styles.emptyBox}>
            <Text style={styles.emptyEmoji}>📋</Text>
            <Text style={styles.emptyText}>No medical records</Text>
          </View>
        }
        renderItem={({ item }) => (
          <TouchableOpacity style={styles.card} onPress={() => setSelected(item)} activeOpacity={0.85}>
            <View style={styles.cardHeader}>
              <View style={styles.iconCircle}><Text style={styles.iconEmoji}>🩺</Text></View>
              <View style={{ flex: 1 }}>
                <Text style={styles.doctor}>Dr. {item.doctorName}</Text>
                <Text style={styles.date}>{new Date(item.createdAt).toLocaleDateString()}</Text>
              </View>
              <Text style={styles.chevron}>›</Text>
            </View>
            <Text style={styles.preview} numberOfLines={2}>{item.report}</Text>
            {item.prescription && (
              <View style={styles.rxBadge}><Text style={styles.rxText}>℞ Prescription</Text></View>
            )}
          </TouchableOpacity>
        )}
      />

      <Modal visible={!!selected} animationType="slide" presentationStyle="pageSheet" onRequestClose={() => setSelected(null)}>
        {selected && (
          <ScrollView style={styles.modal}>
            <View style={styles.modalHeader}>
              <Text style={styles.modalTitle}>Medical Record</Text>
              <TouchableOpacity onPress={() => setSelected(null)} style={styles.closeHit}>
                <Text style={styles.closeBtn}>✕</Text>
              </TouchableOpacity>
            </View>
            <View style={styles.modalMeta}>
              <Text style={styles.metaLabel}>Doctor</Text>
              <Text style={styles.metaValue}>Dr. {selected.doctorName}</Text>
              <Text style={styles.metaLabel}>Date</Text>
              <Text style={styles.metaValue}>{new Date(selected.createdAt).toLocaleString()}</Text>
            </View>
            <Text style={styles.sectionTitle}>Report</Text>
            <View style={styles.textBox}><Text style={styles.textContent}>{selected.report}</Text></View>
            {selected.prescription && (
              <>
                <Text style={styles.sectionTitle}>Prescription</Text>
                <View style={[styles.textBox, styles.rxBox]}>
                  <Text style={styles.textContent}>{selected.prescription}</Text>
                </View>
              </>
            )}
          </ScrollView>
        )}
      </Modal>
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
  emptyText: { color: colors.textFaint, fontSize: 16 },
  card: { backgroundColor: colors.surface, borderRadius: radius.lg, padding: spacing.lg, marginBottom: spacing.md, ...shadow.sm },
  cardHeader: { flexDirection: 'row', alignItems: 'center', marginBottom: 10 },
  iconCircle: { width: 40, height: 40, borderRadius: 20, backgroundColor: colors.primarySoft, justifyContent: 'center', alignItems: 'center', marginRight: spacing.md },
  iconEmoji: { fontSize: 18 },
  doctor: { fontSize: 15, fontWeight: '800', color: colors.text },
  date: { fontSize: 12, color: colors.textFaint, marginTop: 2 },
  chevron: { fontSize: 26, color: colors.textFaint, marginLeft: 8 },
  preview: { fontSize: 13, color: colors.textMuted, lineHeight: 19 },
  rxBadge: { marginTop: 10, backgroundColor: colors.primarySoft, alignSelf: 'flex-start', paddingHorizontal: 10, paddingVertical: 4, borderRadius: radius.pill },
  rxText: { color: colors.primary, fontSize: 11, fontWeight: '700' },
  modal: { flex: 1, backgroundColor: colors.surface, padding: spacing.xl },
  modalHeader: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: spacing.xl },
  modalTitle: { fontSize: 20, fontWeight: '800', color: colors.text },
  closeHit: { padding: 4 },
  closeBtn: { fontSize: 20, color: colors.textFaint },
  modalMeta: { backgroundColor: colors.surfaceAlt, borderRadius: radius.lg, padding: spacing.lg, marginBottom: spacing.lg },
  metaLabel: { fontSize: 11, fontWeight: '800', color: colors.textFaint, textTransform: 'uppercase', marginTop: spacing.sm, letterSpacing: 0.5 },
  metaValue: { fontSize: 15, color: colors.text, marginTop: 2, fontWeight: '600' },
  sectionTitle: { fontSize: 13, fontWeight: '800', color: colors.textMuted, marginBottom: spacing.sm, textTransform: 'uppercase', letterSpacing: 0.5 },
  textBox: { backgroundColor: colors.surfaceAlt, borderRadius: radius.lg, padding: spacing.lg, marginBottom: spacing.lg },
  rxBox: { backgroundColor: colors.primarySoft },
  textContent: { fontSize: 14, color: colors.textMuted, lineHeight: 22 },
});
