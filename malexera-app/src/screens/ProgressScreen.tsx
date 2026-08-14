import { useEffect, useState } from "react";
import { FlatList, StyleSheet, Text, View } from "react-native";
import { useAuth } from "@/context/AuthContext";
import { subscribeToUserProgress } from "@/services/progress";
import { colors } from "@/theme/colors";
import type { ProgressEntry } from "@/types";

const STATUS_LABEL: Record<ProgressEntry["status"], string> = {
  offen: "Offen",
  in_arbeit: "In Arbeit",
  erledigt: "Erledigt",
};

const STATUS_COLOR: Record<ProgressEntry["status"], string> = {
  offen: colors.textMuted,
  in_arbeit: colors.warning,
  erledigt: colors.success,
};

export default function ProgressScreen() {
  const { user } = useAuth();
  const [entries, setEntries] = useState<ProgressEntry[]>([]);

  useEffect(() => {
    if (!user) return;
    return subscribeToUserProgress(user.uid, setEntries);
  }, [user]);

  return (
    <FlatList
      style={styles.container}
      contentContainerStyle={styles.content}
      data={entries}
      keyExtractor={(item) => item.id}
      ListHeaderComponent={<Text style={styles.title}>Fortschritt der Zusammenarbeit</Text>}
      renderItem={({ item }) => (
        <View style={styles.row}>
          <View style={{ flex: 1 }}>
            <Text style={styles.entryTitle}>{item.title}</Text>
            {item.description ? <Text style={styles.entryDesc}>{item.description}</Text> : null}
          </View>
          <View style={[styles.statusPill, { backgroundColor: STATUS_COLOR[item.status] }]}>
            <Text style={styles.statusText}>{STATUS_LABEL[item.status]}</Text>
          </View>
        </View>
      )}
      ListEmptyComponent={
        <Text style={styles.empty}>
          Hier siehst du Updates zu eurer Zusammenarbeit, sobald sie von Malexera eingetragen wurden.
        </Text>
      }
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
  title: {
    color: colors.text,
    fontSize: 22,
    fontWeight: "700",
    marginBottom: 8,
  },
  row: {
    flexDirection: "row",
    alignItems: "center",
    backgroundColor: colors.surface,
    borderColor: colors.border,
    borderWidth: 1,
    borderRadius: 12,
    padding: 14,
    gap: 10,
  },
  entryTitle: {
    color: colors.text,
    fontSize: 16,
    fontWeight: "600",
  },
  entryDesc: {
    color: colors.textMuted,
    fontSize: 13,
    marginTop: 4,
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
