import { useEffect, useState } from "react";
import { ScrollView, StyleSheet, Text, View } from "react-native";
import { useAuth } from "@/context/AuthContext";
import { subscribeToUserBookings } from "@/services/bookings";
import { subscribeToUserProgress } from "@/services/progress";
import { colors } from "@/theme/colors";
import type { Booking, ProgressEntry } from "@/types";

export default function DashboardScreen() {
  const { user } = useAuth();
  const [bookings, setBookings] = useState<Booking[]>([]);
  const [progress, setProgress] = useState<ProgressEntry[]>([]);

  useEffect(() => {
    if (!user) return;
    const unsubBookings = subscribeToUserBookings(user.uid, setBookings);
    const unsubProgress = subscribeToUserProgress(user.uid, setProgress);
    return () => {
      unsubBookings();
      unsubProgress();
    };
  }, [user]);

  const nextBooking = bookings.find((b) => b.status !== "storniert" && b.status !== "abgeschlossen");
  const openProgress = progress.filter((p) => p.status !== "erledigt").length;

  return (
    <ScrollView style={styles.container} contentContainerStyle={styles.content}>
      <Text style={styles.greeting}>Hallo{user?.displayName ? `, ${user.displayName}` : ""} 👋</Text>
      <Text style={styles.subtitle}>Willkommen in deinem Kundenportal</Text>

      <View style={styles.card}>
        <Text style={styles.cardLabel}>Nächster Termin</Text>
        {nextBooking ? (
          <>
            <Text style={styles.cardValue}>{nextBooking.service}</Text>
            <Text style={styles.cardMeta}>
              {nextBooking.date} · {nextBooking.time} · {nextBooking.status}
            </Text>
          </>
        ) : (
          <Text style={styles.cardMeta}>Noch keine Termine gebucht</Text>
        )}
      </View>

      <View style={styles.card}>
        <Text style={styles.cardLabel}>Fortschritt der Zusammenarbeit</Text>
        <Text style={styles.cardValue}>{openProgress} offene Punkte</Text>
        <Text style={styles.cardMeta}>{progress.length} Einträge insgesamt</Text>
      </View>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: colors.background,
  },
  content: {
    padding: 20,
    gap: 16,
  },
  greeting: {
    color: colors.text,
    fontSize: 24,
    fontWeight: "700",
  },
  subtitle: {
    color: colors.textMuted,
    fontSize: 15,
    marginBottom: 8,
  },
  card: {
    backgroundColor: colors.surface,
    borderColor: colors.border,
    borderWidth: 1,
    borderRadius: 16,
    padding: 18,
    gap: 4,
  },
  cardLabel: {
    color: colors.textMuted,
    fontSize: 13,
    textTransform: "uppercase",
    letterSpacing: 0.5,
  },
  cardValue: {
    color: colors.text,
    fontSize: 20,
    fontWeight: "700",
  },
  cardMeta: {
    color: colors.textMuted,
    fontSize: 14,
  },
});
