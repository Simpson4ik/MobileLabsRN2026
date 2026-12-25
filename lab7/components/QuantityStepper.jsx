import { Ionicons } from "@expo/vector-icons";
import { Pressable, StyleSheet, Text, View } from "react-native";

import { MAX_QUANTITY } from "@/constants/shop";
import { colors, radius } from "@/constants/theme";

function StepButton({ icon, label, onPress, disabled }) {
  return (
    <Pressable
      onPress={onPress}
      disabled={disabled}
      hitSlop={6}
      accessibilityRole="button"
      accessibilityLabel={label}
      style={({ pressed }) => [styles.button, pressed && styles.pressed, disabled && styles.disabled]}
    >
      <Ionicons name={icon} size={18} color={colors.primary} />
    </Pressable>
  );
}

export function QuantityStepper({ value, onChange }) {
  return (
    <View style={styles.row}>
      <StepButton
        icon="remove"
        label="Зменшити кількість"
        onPress={() => onChange(value - 1)}
        disabled={value <= 1}
      />
      <Text style={styles.value}>{value}</Text>
      <StepButton
        icon="add"
        label="Збільшити кількість"
        onPress={() => onChange(value + 1)}
        disabled={value >= MAX_QUANTITY}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  row: {
    flexDirection: "row",
    alignItems: "center",
  },
  button: {
    width: 34,
    height: 34,
    alignItems: "center",
    justifyContent: "center",
    borderRadius: radius.sm,
    backgroundColor: colors.primarySoft,
  },
  pressed: {
    opacity: 0.6,
  },
  disabled: {
    opacity: 0.35,
  },
  value: {
    minWidth: 38,
    textAlign: "center",
    fontSize: 16,
    fontWeight: "700",
    color: colors.text,
  },
});
