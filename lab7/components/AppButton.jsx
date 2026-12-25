import { Ionicons } from "@expo/vector-icons";
import { ActivityIndicator, Pressable, StyleSheet, Text } from "react-native";

import { colors, radius, spacing } from "@/constants/theme";

const VARIANTS = {
  primary: { bg: colors.primary, pressed: colors.primaryDark, text: "#FFFFFF", border: colors.primary },
  outline: { bg: colors.card, pressed: colors.primarySoft, text: colors.primary, border: colors.border },
  danger: { bg: colors.danger, pressed: "#C92A2A", text: "#FFFFFF", border: colors.danger },
  dangerOutline: { bg: colors.card, pressed: colors.dangerSoft, text: colors.danger, border: "#F5C2C2" },
};

export function AppButton({ title, onPress, variant = "primary", icon, loading = false, disabled = false, style }) {
  const palette = VARIANTS[variant];
  const inactive = disabled || loading;

  return (
    <Pressable
      onPress={onPress}
      disabled={inactive}
      style={({ pressed }) => [
        styles.button,
        { backgroundColor: pressed ? palette.pressed : palette.bg, borderColor: palette.border },
        inactive && styles.inactive,
        style,
      ]}
    >
      {loading ? (
        <ActivityIndicator color={palette.text} />
      ) : (
        <>
          {icon ? <Ionicons name={icon} size={19} color={palette.text} style={styles.icon} /> : null}
          <Text style={[styles.title, { color: palette.text }]}>{title}</Text>
        </>
      )}
    </Pressable>
  );
}

const styles = StyleSheet.create({
  button: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    minHeight: 50,
    paddingHorizontal: spacing.lg,
    borderRadius: radius.sm,
    borderWidth: 1.5,
  },
  inactive: {
    opacity: 0.6,
  },
  icon: {
    marginRight: spacing.sm,
  },
  title: {
    fontSize: 16,
    fontWeight: "700",
  },
});
