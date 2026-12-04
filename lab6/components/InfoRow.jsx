import { Ionicons } from "@expo/vector-icons";
import { StyleSheet, Text, View } from "react-native";

import { colors, radius, spacing } from "@/constants/theme";

export function InfoRow({ icon, label, value, last = false, mono = false }) {
  const empty = value === null || value === undefined || value === "";

  return (
    <View style={[styles.row, !last && styles.divider]}>
      <View style={styles.iconBox}>
        <Ionicons name={icon} size={18} color={colors.primary} />
      </View>
      <View style={styles.texts}>
        <Text style={styles.label}>{label}</Text>
        <Text style={[styles.value, empty && styles.empty, mono && styles.mono]} numberOfLines={1}>
          {empty ? "не вказано" : String(value)}
        </Text>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  row: {
    flexDirection: "row",
    alignItems: "center",
    paddingVertical: spacing.md,
  },
  divider: {
    borderBottomWidth: 1,
    borderBottomColor: colors.border,
  },
  iconBox: {
    width: 36,
    height: 36,
    alignItems: "center",
    justifyContent: "center",
    marginRight: spacing.md,
    borderRadius: radius.sm,
    backgroundColor: colors.primarySoft,
  },
  texts: {
    flex: 1,
  },
  label: {
    fontSize: 12,
    fontWeight: "600",
    color: colors.textMuted,
    textTransform: "uppercase",
    letterSpacing: 0.4,
  },
  value: {
    marginTop: 2,
    fontSize: 16,
    fontWeight: "600",
    color: colors.text,
  },
  empty: {
    fontStyle: "italic",
    fontWeight: "400",
    color: colors.textMuted,
  },
  mono: {
    fontSize: 13,
    fontFamily: "monospace",
  },
});
