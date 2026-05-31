import React, { useEffect, useState } from 'react';
import {
  View, Text, FlatList, StyleSheet, TextInput,
  TouchableOpacity, ActivityIndicator,
} from 'react-native';
import { DoctorProfile } from '../types';
import * as doctorsApi from '../api/doctors';
import { colors, radius, shadow, spacing } from '../theme';

const initials = (name: string) =>
  name.split(' ').filter(Boolean).slice(0, 2).map(n => n[0]).join('').toUpperCase();

export default function DoctorSearchScreen() {
  const [doctors, setDoctors] = useState<DoctorProfile[]>([]);
  const [query, setQuery] = useState('');
  const [loading, setLoading] = useState(true);

  const load = async (q?: string) => {
    setLoading(true);
    const { data } = await doctorsApi.getDoctors(q);
    setDoctors(data);
    setLoading(false);
  };

  useEffect(() => { load(); }, []);

  return (
    <View style={styles.container}>
      <View style={styles.searchRow}>
        <View style={styles.searchWrap}>
          <Text style={styles.searchIcon}>🔍</Text>
          <TextInput
            style={styles.searchInput}
            value={query}
            onChangeText={setQuery}
            placeholder="Search name, specialty, location..."
            placeholderTextColor={colors.textFaint}
            onSubmitEditing={() => load(query)}
            returnKeyType="search"
          />
        </View>
        <TouchableOpacity style={styles.searchBtn} onPress={() => load(query)} activeOpacity={0.85}>
          <Text style={styles.searchBtnText}>Go</Text>
        </TouchableOpacity>
      </View>

      {loading ? (
        <View style={styles.center}><ActivityIndicator color={colors.primary} /></View>
      ) : (
        <FlatList
          data={doctors}
          keyExtractor={item => item.id.toString()}
          contentContainerStyle={doctors.length === 0 ? styles.empty : styles.list}
          ListEmptyComponent={
            <View style={styles.emptyBox}>
              <Text style={styles.emptyEmoji}>🩺</Text>
              <Text style={styles.emptyText}>No doctors found</Text>
            </View>
          }
          renderItem={({ item }) => (
            <View style={styles.card}>
              <View style={styles.avatar}>
                <Text style={styles.avatarText}>{initials(item.fullName)}</Text>
              </View>
              <View style={styles.info}>
                <Text style={styles.name}>Dr. {item.fullName}</Text>
                <View style={styles.specialtyPill}><Text style={styles.specialtyText}>{item.specialty}</Text></View>
                <Text style={styles.location}>📍 {item.location}</Text>
                {item.spokenLanguages && <Text style={styles.lang}>🗣 {item.spokenLanguages}</Text>}
              </View>
              <View style={styles.feeBox}>
                <Text style={styles.fee}>${item.consultationFee}</Text>
                <Text style={styles.feeLabel}>visit</Text>
              </View>
            </View>
          )}
        />
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: colors.bg },
  center: { flex: 1, justifyContent: 'center', alignItems: 'center', marginTop: 60 },
  searchRow: { flexDirection: 'row', padding: spacing.lg, gap: spacing.sm },
  searchWrap: {
    flex: 1, flexDirection: 'row', alignItems: 'center', backgroundColor: colors.surface,
    borderRadius: radius.md, borderWidth: 1, borderColor: colors.border, paddingHorizontal: 12, ...shadow.sm,
  },
  searchIcon: { fontSize: 14, marginRight: 8 },
  searchInput: { flex: 1, paddingVertical: 12, fontSize: 14, color: colors.text },
  searchBtn: { backgroundColor: colors.primary, borderRadius: radius.md, paddingHorizontal: 18, justifyContent: 'center', ...shadow.primary },
  searchBtnText: { color: colors.white, fontWeight: '800', fontSize: 14 },
  list: { paddingHorizontal: spacing.lg, paddingBottom: 40 },
  empty: { flexGrow: 1, justifyContent: 'center', alignItems: 'center' },
  emptyBox: { alignItems: 'center' },
  emptyEmoji: { fontSize: 44, marginBottom: 12 },
  emptyText: { color: colors.textFaint, fontSize: 16 },
  card: {
    backgroundColor: colors.surface, borderRadius: radius.lg, padding: spacing.lg, marginBottom: spacing.md,
    flexDirection: 'row', alignItems: 'center', ...shadow.sm,
  },
  avatar: { width: 54, height: 54, borderRadius: 27, backgroundColor: colors.primaryTint, justifyContent: 'center', alignItems: 'center', marginRight: spacing.md },
  avatarText: { color: colors.primary, fontWeight: '800', fontSize: 17 },
  info: { flex: 1 },
  name: { fontSize: 15, fontWeight: '800', color: colors.text },
  specialtyPill: { alignSelf: 'flex-start', backgroundColor: colors.primarySoft, borderRadius: radius.sm, paddingHorizontal: 8, paddingVertical: 2, marginTop: 4 },
  specialtyText: { fontSize: 12, color: colors.primary, fontWeight: '700' },
  location: { fontSize: 12, color: colors.textMuted, marginTop: 5 },
  lang: { fontSize: 11, color: colors.textFaint, marginTop: 2 },
  feeBox: { alignItems: 'flex-end', marginLeft: 8 },
  fee: { fontSize: 17, fontWeight: '800', color: colors.success },
  feeLabel: { fontSize: 10, color: colors.textFaint, fontWeight: '600' },
});
