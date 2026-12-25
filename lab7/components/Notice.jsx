import { Ionicons } from "@expo/vector-icons";
import { StyleSheet, Text, View } from "react-native";

import { colors, radius, spacing } from "@/constants/theme";

const TYPES = {
  error: { icon: "alert-circle", color: colors.danger, bg: colors.dangerSoft },
  success: { icon: "checkmark-circle", color: colors.success, bg: colors.successSoft },
  info: { icon: "information-circle", color: colors.primary, bg: colors.primarySoft },
  warning: { icon: "warning", color: "#B76E00", bg: colors.accentSoft },
};

export function Notice({ type = "info", message, style }) {
  if (!message) return null;
  const palette = TYPES[type];

  return (
    <View style={[styles.box, { backgroundColor: palette.bg }, style]}>
      <Ionicons name={palette.icon} size={20} color={palette.color} />
      <Text style={[styles.text, { color: palette.color }]}>{message}</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  box: {
    flexDirection: "row",
    alignItems: "flex-start",
    gap: spacing.sm,
    padding: spacing.md,
    marginBottom: spacing.md,
    borderRadius: radius.sm,
  },
  text: {
    flex: 1,
    fontSize: 14,
    lineHeight: 20,
    fontWeight: "500",
  },
});
