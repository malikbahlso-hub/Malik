import { useEffect, useState } from "react";
import { FlatList, Pressable, StyleSheet, Text, TextInput, View } from "react-native";
import { useAuth } from "@/context/AuthContext";
import { createBooking, subscribeToUserBookings } from "@/services/bookings";
import { colors } from "@/theme/colors";
import { SERVICES, type Booking } from "@/types";

const STATUS_COLORS: Record<Booking["status"], string> = {
  angefragt: colors.warning,
  bestätigt: colors.success,
  abgeschlossen: colors.textMuted,
  storniert: colors.danger,
};

export default function BookingScreen() {
  const { user } = useAuth();
  const [bookings, setBookings] = useState<Booking[]>([]);
  const [service, setService] = useState<string>(SERVICES[0]);
  const [date, setDate] = useState("");
  const [time, setTime] = useState("");
  const [note, setNote] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (!user) return;
    return subscribeToUserBookings(user.uid, setBookings);
  }, [user]);

  async function handleSubmit() {
    if (!user) return;
    setError(null);
    if (!date.trim() || !time.trim()) {
      setError("Bitte Datum (JJJJ-MM-TT) und Uhrzeit (HH:MM) angeben.");
      return;
    }
    setSubmitting(true);
    try {
      await createBooking({
        userId: user.uid,
        service,
        date: date.trim(),
        time: time.trim(),
        note: note.trim() || undefined,
      });
      setDate("");
      setTime("");
      setNote("");
    } catch {
      setError("Buchung konnte nicht angelegt werden. Bitte erneut versuchen.");
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <FlatList
      style={styles.container}
      contentContainerStyle={styles.content}
      data={bookings}
      keyExtractor={(item) => item.id}
      ListHeaderComponent={
        <View style={styles.form}>
          <Text style={styles.title}>Neuen Termin anfragen</Text>

          <Text style={styles.label}>Leistung</Text>
          <View style={styles.serviceRow}>
            {SERVICES.map((s) => (
              <Pressable
                key={s}
                onPress={() => setService(s)}
                style={[styles.chip, service === s && styles.chipActive]}
              >
                <Text style={[styles.chipText, service === s && styles.chipTextActive]}>{s}</Text>
              </Pressable>
            ))}
          </View>

          <Text style={styles.label}>Datum (JJJJ-MM-TT)</Text>
          <TextInput
            style={styles.input}
            placeholder="2026-08-20"
            placeholderTextColor={colors.textMuted}
            value={date}
            onChangeText={setDate}
          />

          <Text style={styles.label}>Uhrzeit (HH:MM)</Text>
          <TextInput
            style={styles.input}
            placeholder="14:30"
            placeholderTextColor={colors.textMuted}
            value={time}
            onChangeText={setTime}
          />

          <Text style={styles.label}>Notiz (optional)</Text>
          <TextInput
            style={[styles.input, styles.textArea]}
            placeholder="Worum geht es?"
            placeholderTextColor={colors.textMuted}
            value={note}
            onChangeText={setNote}
            multiline
          />

          {error && <Text style={styles.error}>{error}</Text>}

          <Pressable style={styles.button} onPress={handleSubmit} disabled={submitting}>
            <Text style={styles.buttonText}>
              {submitting ? "Wird gesendet…" : "Termin anfragen"}
            </Text>
          </Pressable>

          <Text style={styles.sectionTitle}>Deine Termine</Text>
        </View>
      }
      renderItem={({ item }) => (
        <View style={styles.bookingRow}>
          <View style={{ flex: 1 }}>
            <Text style={styles.bookingService}>{item.service}</Text>
            <Text style={styles.bookingMeta}>
              {item.date} · {item.time}
            </Text>
            {item.note ? <Text style={styles.bookingNote}>{item.note}</Text> : null}
          </View>
          <View style={[styles.statusPill, { backgroundColor: STATUS_COLORS[item.status] }]}>
            <Text style={styles.statusText}>{item.status}</Text>
          </View>
        </View>
      )}
      ListEmptyComponent={<Text style={styles.empty}>Noch keine Termine vorhanden.</Text>}
    />
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: colors.background,
  },
  content: {
    padding: 20,
    gap: 12,
  },
  form: {
    gap: 10,
    marginBottom: 8,
  },
  title: {
    color: colors.text,
    fontSize: 22,
    fontWeight: "700",
    marginBottom: 4,
  },
  label: {
    color: colors.textMuted,
    fontSize: 13,
    marginTop: 6,
  },
  serviceRow: {
    flexDirection: "row",
    flexWrap: "wrap",
    gap: 8,
  },
  chip: {
    borderWidth: 1,
    borderColor: colors.border,
    borderRadius: 999,
    paddingHorizontal: 14,
    paddingVertical: 8,
  },
  chipActive: {
    backgroundColor: colors.primary,
    borderColor: colors.primary,
  },
  chipText: {
    color: colors.textMuted,
    fontSize: 13,
  },
  chipTextActive: {
    color: colors.background,
    fontWeight: "700",
  },
  input: {
    backgroundColor: colors.surface,
    borderColor: colors.border,
    borderWidth: 1,
    borderRadius: 12,
    paddingHorizontal: 16,
    paddingVertical: 12,
    color: colors.text,
    fontSize: 15,
  },
  textArea: {
    minHeight: 70,
    textAlignVertical: "top",
  },
  error: {
    color: colors.danger,
  },
  button: {
    backgroundColor: colors.primary,
    borderRadius: 12,
    paddingVertical: 14,
    alignItems: "center",
    marginTop: 6,
  },
  buttonText: {
    color: colors.background,
    fontWeight: "700",
    fontSize: 15,
  },
  sectionTitle: {
    color: colors.text,
    fontSize: 18,
    fontWeight: "700",
    marginTop: 20,
  },
  bookingRow: {
    flexDirection: "row",
    alignItems: "center",
    backgroundColor: colors.surface,
    borderColor: colors.border,
    borderWidth: 1,
    borderRadius: 12,
    padding: 14,
    gap: 10,
  },
  bookingService: {
    color: colors.text,
    fontSize: 16,
    fontWeight: "600",
  },
  bookingMeta: {
    color: colors.textMuted,
    fontSize: 13,
  },
  bookingNote: {
    color: colors.textMuted,
    fontSize: 13,
    marginTop: 4,
    fontStyle: "italic",
  },
  statusPill: {
    borderRadius: 999,
    paddingHorizontal: 10,
    paddingVertical: 4,
  },
  statusText: {
    color: colors.background,
    fontSize: 12,
    fontWeight: "700",
  },
  empty: {
    color: colors.textMuted,
    textAlign: "center",
    marginTop: 12,
  },
});
