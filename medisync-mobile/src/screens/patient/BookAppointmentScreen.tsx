import React, { useEffect, useState } from 'react';
import {
  View, Text, FlatList, StyleSheet, TouchableOpacity,
  TextInput, ActivityIndicator, Alert, ScrollView,
} from 'react-native';
import { DoctorProfile } from '../../types';
import * as doctorsApi from '../../api/doctors';
import * as appointmentsApi from '../../api/appointments';
import { colors, radius, shadow, spacing } from '../../theme';

// Slots come back as full ISO datetimes ("2026-06-01T09:00"); show just the time.
const formatSlot = (slot: string) => (slot.includes('T') ? slot.split('T')[1].slice(0, 5) : slot);
const initials = (name: string) =>
  name.split(' ').filter(Boolean).slice(0, 2).map(n => n[0]).join('').toUpperCase();

export default function BookAppointmentScreen({ navigation }: any) {
  const [doctors, setDoctors] = useState<DoctorProfile[]>([]);
  const [query, setQuery] = useState('');
  const [loading, setLoading] = useState(true);
  const [selectedDoctor, setSelectedDoctor] = useState<DoctorProfile | null>(null);
  const [slots, setSlots] = useState<string[]>([]);
  const [selectedSlot, setSelectedSlot] = useState<string | null>(null);
  const [reason, setReason] = useState('');
  const [date, setDate] = useState(() => new Date().toISOString().split('T')[0]);
  const [booking, setBooking] = useState(false);

  useEffect(() => {
    (async () => {
      const { data } = await doctorsApi.getDoctors();
      setDoctors(data);
      setLoading(false);
    })();
  }, []);

  const search = async () => {
    setLoading(true);
    const { data } = await doctorsApi.getDoctors(query);
    setDoctors(data);
    setLoading(false);
  };

  const loadSlots = async (doctor: DoctorProfile) => {
    setSelectedDoctor(doctor);
    setSelectedSlot(null);
    try {
      const { data } = await appointmentsApi.getAvailability(doctor.id, date);
      setSlots(data);
    } catch {
      setSlots([]);
    }
  };

  const book = async () => {
    if (!selectedDoctor || !selectedSlot || !reason) {
      Alert.alert('Missing info', 'Please select a doctor, time slot, and provide a reason');
      return;
    }
    setBooking(true);
    try {
      await appointmentsApi.createAppointment({
        // The availability endpoint already returns full ISO datetimes
        // (e.g. "2026-06-01T09:00"), so use the selected slot directly.
        doctorId: selectedDoctor.id,
        startsAt: selectedSlot,
        durationMinutes: 30,
        reason,
      });
      Alert.alert('Success', 'Appointment booked!', [{ text: 'OK', onPress: () => navigation.goBack() }]);
    } catch (e: any) {
      Alert.alert('Error', e.response?.data?.message || 'Booking failed');
    } finally {
      setBooking(false);
    }
  };

  if (selectedDoctor) {
    return (
      <ScrollView style={styles.container} contentContainerStyle={{ paddingBottom: 40 }}>
        <TouchableOpacity onPress={() => setSelectedDoctor(null)} style={styles.backBtn}>
          <Text style={styles.backText}>← Back to doctors</Text>
        </TouchableOpacity>

        <View style={styles.doctorCard}>
          <View style={styles.docHeaderRow}>
            <View style={styles.avatar}><Text style={styles.avatarText}>{initials(selectedDoctor.fullName)}</Text></View>
            <View style={{ flex: 1 }}>
              <Text style={styles.doctorName}>Dr. {selectedDoctor.fullName}</Text>
              <Text style={styles.specialty}>{selectedDoctor.specialty}</Text>
            </View>
          </View>
          <View style={styles.docMetaRow}>
            <Text style={styles.location}>📍 {selectedDoctor.location}</Text>
            <Text style={styles.fee}>💳 ${selectedDoctor.consultationFee}</Text>
          </View>
        </View>

        <Text style={styles.sectionTitle}>Date</Text>
        <TextInput
          style={styles.input}
          value={date}
          onChangeText={setDate}
          placeholder="YYYY-MM-DD"
          placeholderTextColor={colors.textFaint}
          onBlur={() => loadSlots(selectedDoctor)}
        />

        <Text style={styles.sectionTitle}>Available Slots</Text>
        {slots.length === 0 ? (
          <Text style={styles.noSlots}>No slots available for this date</Text>
        ) : (
          <View style={styles.slotsGrid}>
            {slots.map(slot => (
              <TouchableOpacity
                key={slot}
                style={[styles.slot, selectedSlot === slot && styles.slotSelected]}
                onPress={() => setSelectedSlot(slot)}
                activeOpacity={0.8}
              >
                <Text style={[styles.slotText, selectedSlot === slot && styles.slotTextSelected]}>{formatSlot(slot)}</Text>
              </TouchableOpacity>
            ))}
          </View>
        )}

        <Text style={styles.sectionTitle}>Reason for visit</Text>
        <TextInput
          style={[styles.input, styles.textarea]}
          value={reason}
          onChangeText={setReason}
          placeholder="Describe your symptoms or reason..."
          placeholderTextColor={colors.textFaint}
          multiline
          numberOfLines={4}
        />

        <TouchableOpacity style={styles.button} onPress={book} disabled={booking} activeOpacity={0.85}>
          {booking ? <ActivityIndicator color="#fff" /> : <Text style={styles.buttonText}>Confirm Booking</Text>}
        </TouchableOpacity>
      </ScrollView>
    );
  }

  return (
    <View style={styles.container}>
      <View style={styles.searchRow}>
        <View style={styles.searchWrap}>
          <Text style={styles.searchIcon}>🔍</Text>
          <TextInput
            style={styles.searchInput}
            value={query}
            onChangeText={setQuery}
            placeholder="Search by name or specialty..."
            placeholderTextColor={colors.textFaint}
            onSubmitEditing={search}
            returnKeyType="search"
          />
        </View>
        <TouchableOpacity style={styles.searchBtn} onPress={search} activeOpacity={0.85}>
          <Text style={styles.searchBtnText}>Go</Text>
        </TouchableOpacity>
      </View>

      {loading ? (
        <View style={styles.center}><ActivityIndicator color={colors.primary} /></View>
      ) : (
        <FlatList
          data={doctors}
          keyExtractor={item => item.id.toString()}
          contentContainerStyle={styles.list}
          renderItem={({ item }) => (
            <TouchableOpacity style={styles.card} onPress={() => loadSlots(item)} activeOpacity={0.85}>
              <View style={styles.avatarSm}><Text style={styles.avatarText}>{initials(item.fullName)}</Text></View>
              <View style={{ flex: 1 }}>
                <Text style={styles.doctorName}>Dr. {item.fullName}</Text>
                <Text style={styles.specialty}>{item.specialty}</Text>
                <Text style={styles.location}>📍 {item.location}</Text>
                {item.spokenLanguages && <Text style={styles.lang}>🗣 {item.spokenLanguages}</Text>}
              </View>
              <Text style={styles.cardFee}>${item.consultationFee}</Text>
            </TouchableOpacity>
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
  card: {
    backgroundColor: colors.surface, borderRadius: radius.lg, padding: spacing.lg, marginBottom: spacing.md,
    flexDirection: 'row', alignItems: 'center', ...shadow.sm,
  },
  avatar: { width: 54, height: 54, borderRadius: 27, backgroundColor: colors.primaryTint, justifyContent: 'center', alignItems: 'center', marginRight: spacing.md },
  avatarSm: { width: 48, height: 48, borderRadius: 24, backgroundColor: colors.primaryTint, justifyContent: 'center', alignItems: 'center', marginRight: spacing.md },
  avatarText: { color: colors.primary, fontWeight: '800', fontSize: 17 },
  cardFee: { fontSize: 16, fontWeight: '800', color: colors.success, marginLeft: 8 },
  doctorName: { fontSize: 16, fontWeight: '800', color: colors.text },
  specialty: { fontSize: 13, color: colors.primary, marginTop: 2, fontWeight: '600' },
  location: { fontSize: 12, color: colors.textMuted, marginTop: 4 },
  lang: { fontSize: 12, color: colors.textFaint, marginTop: 2 },
  fee: { fontSize: 15, fontWeight: '800', color: colors.success },
  backBtn: { padding: spacing.lg },
  backText: { color: colors.primary, fontSize: 14, fontWeight: '700' },
  doctorCard: { marginHorizontal: spacing.lg, backgroundColor: colors.surface, borderRadius: radius.lg, padding: spacing.lg, ...shadow.sm },
  docHeaderRow: { flexDirection: 'row', alignItems: 'center' },
  docMetaRow: { flexDirection: 'row', justifyContent: 'space-between', marginTop: spacing.md },
  sectionTitle: { fontSize: 13, fontWeight: '800', color: colors.textMuted, marginHorizontal: spacing.lg, marginTop: spacing.xl, marginBottom: spacing.sm, textTransform: 'uppercase', letterSpacing: 0.5 },
  input: { marginHorizontal: spacing.lg, backgroundColor: colors.surface, borderRadius: radius.md, padding: 13, fontSize: 14, borderWidth: 1, borderColor: colors.border, color: colors.text },
  textarea: { height: 100, textAlignVertical: 'top' },
  slotsGrid: { flexDirection: 'row', flexWrap: 'wrap', paddingHorizontal: spacing.md, gap: spacing.sm },
  slot: { backgroundColor: colors.surface, borderWidth: 1, borderColor: colors.primaryTint, borderRadius: radius.md, paddingHorizontal: 16, paddingVertical: 10 },
  slotSelected: { backgroundColor: colors.primary, borderColor: colors.primary },
  slotText: { color: colors.primary, fontWeight: '700', fontSize: 13 },
  slotTextSelected: { color: colors.white },
  noSlots: { textAlign: 'center', color: colors.textFaint, padding: spacing.lg },
  button: { margin: spacing.lg, backgroundColor: colors.primary, borderRadius: radius.lg, padding: 16, alignItems: 'center', marginTop: spacing.xl, ...shadow.primary },
  buttonText: { color: colors.white, fontWeight: '800', fontSize: 16 },
});
