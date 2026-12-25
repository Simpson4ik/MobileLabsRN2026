import { Ionicons } from "@expo/vector-icons";
import { useState } from "react";
import { KeyboardAvoidingView, Modal, Pressable, ScrollView, StyleSheet, Switch, Text, View } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";

import { AppButton } from "@/components/AppButton";
import { Chip } from "@/components/Chip";
import { FormField } from "@/components/FormField";
import { DEFAULT_FILTERS, SORT_OPTIONS } from "@/constants/shop";
import { colors, radius, spacing } from "@/constants/theme";

const onlyDigits = (text) => text.replace(/\D/g, "");

// Чернетка фільтрів: запит виконується лише після «Застосувати»
function FilterForm({ filters, onApply, onClose }) {
  const insets = useSafeAreaInsets();
  const [draft, setDraft] = useState(filters);
  const [error, setError] = useState(null);

  const change = (patch) => {
    setError(null);
    setDraft((prev) => ({ ...prev, ...patch }));
  };

  const apply = () => {
    if (draft.priceFrom && draft.priceTo && Number(draft.priceFrom) > Number(draft.priceTo)) {
      setError("Ціна «від» більша за ціну «до»");
      return;
    }
    onApply(draft);
  };

  const reset = () => onApply({ ...DEFAULT_FILTERS, categories: filters.categories });

  return (
    <View style={[styles.sheet, { paddingBottom: insets.bottom + spacing.lg }]}>
      <View style={styles.header}>
        <Text style={styles.title}>Фільтри</Text>
        <Pressable onPress={onClose} hitSlop={10} accessibilityRole="button" accessibilityLabel="Закрити фільтри">
          <Ionicons name="close" size={26} color={colors.textMuted} />
        </Pressable>
      </View>

      <ScrollView keyboardShouldPersistTaps="handled" style={styles.scroll}>
        <Text style={styles.section}>Сортування</Text>
        <View style={styles.chips}>
          {SORT_OPTIONS.map((option) => (
            <Chip
              key={option.key}
              label={option.label}
              selected={draft.sort === option.key}
              onPress={() => change({ sort: option.key })}
            />
          ))}
        </View>

        <Text style={styles.section}>Ціна, ₴</Text>
        <View style={styles.priceRow}>
          <View style={styles.priceField}>
            <FormField
              placeholder="Від"
              value={draft.priceFrom}
              onChangeText={(text) => change({ priceFrom: onlyDigits(text) })}
              keyboardType="number-pad"
              maxLength={7}
              error={error}
            />
          </View>
          <View style={styles.priceField}>
            <FormField
              placeholder="До"
              value={draft.priceTo}
              onChangeText={(text) => change({ priceTo: onlyDigits(text) })}
              keyboardType="number-pad"
              maxLength={7}
            />
          </View>
        </View>

        <View style={styles.switchRow}>
          <Text style={styles.switchLabel}>Лише в наявності</Text>
          <Switch
            value={draft.inStockOnly}
            onValueChange={(value) => change({ inStockOnly: value })}
            trackColor={{ true: colors.primary, false: colors.border }}
            thumbColor="#FFFFFF"
          />
        </View>
      </ScrollView>

      <View style={styles.actions}>
        <AppButton title="Скинути" variant="outline" onPress={reset} style={styles.action} />
        <AppButton title="Застосувати" onPress={apply} style={styles.action} />
      </View>
    </View>
  );
}

export function FilterModal({ visible, filters, onApply, onClose }) {
  return (
    <Modal
      visible={visible}
      transparent
      statusBarTranslucent
      navigationBarTranslucent
      animationType="slide"
      onRequestClose={onClose}
    >
      <KeyboardAvoidingView behavior="padding" style={styles.overlay}>
        <Pressable style={styles.backdrop} onPress={onClose} />
        {visible ? <FilterForm filters={filters} onApply={onApply} onClose={onClose} /> : null}
      </KeyboardAvoidingView>
    </Modal>
  );
}

const styles = StyleSheet.create({
  overlay: {
    flex: 1,
    justifyContent: "flex-end",
    backgroundColor: "rgba(20, 33, 31, 0.45)",
  },
  backdrop: {
    flex: 1,
  },
  sheet: {
    flexShrink: 1,
    padding: spacing.lg,
    borderTopLeftRadius: radius.lg,
    borderTopRightRadius: radius.lg,
    backgroundColor: colors.card,
  },
  scroll: {
    flexGrow: 0,
  },
  header: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
  },
  title: {
    fontSize: 20,
    fontWeight: "800",
    color: colors.text,
  },
  section: {
    marginTop: spacing.lg,
    marginBottom: spacing.sm,
    fontSize: 14,
    fontWeight: "700",
    color: colors.textMuted,
  },
  chips: {
    flexDirection: "row",
    flexWrap: "wrap",
    gap: spacing.sm,
  },
  priceRow: {
    flexDirection: "row",
    gap: spacing.md,
  },
  priceField: {
    flex: 1,
  },
  switchRow: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
  },
  switchLabel: {
    fontSize: 16,
    fontWeight: "600",
    color: colors.text,
  },
  actions: {
    flexDirection: "row",
    gap: spacing.md,
    marginTop: spacing.lg,
  },
  action: {
    flex: 1,
  },
});
