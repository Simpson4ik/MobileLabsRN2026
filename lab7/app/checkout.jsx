import { router } from "expo-router";
import { useEffect, useRef, useState } from "react";
import { Alert, StyleSheet, Text, View } from "react-native";

import { AppButton } from "@/components/AppButton";
import { EmptyState } from "@/components/EmptyState";
import { FormField } from "@/components/FormField";
import { FormScreen } from "@/components/FormScreen";
import { Notice } from "@/components/Notice";
import { colors, radius, spacing } from "@/constants/theme";
import { useAuth } from "@/context/AuthContext";
import { useCart } from "@/context/CartContext";
import { createOrder } from "@/services/orders";
import { fetchProfile } from "@/services/profile";
import { formatPrice } from "@/utils/format";
import { getErrorMessage } from "@/utils/supabaseErrors";
import { hasErrors, validateAddress, validatePhone } from "@/utils/validation";

export default function CheckoutScreen() {
  const { user } = useAuth();
  const { items, total, clearCart } = useCart();
  const addressRef = useRef(null);

  const [phone, setPhone] = useState("");
  const [address, setAddress] = useState("");
  const [errors, setErrors] = useState({});
  const [profileError, setProfileError] = useState("");
  const [serverError, setServerError] = useState("");
  const [sending, setSending] = useState(false);

  // Телефон з профілю підставляємо, якщо користувач ще нічого не ввів
  const userId = user?.id;
  useEffect(() => {
    if (!userId) return;
    fetchProfile(userId).then(({ data, error }) => {
      if (error) {
        setProfileError("Не вдалося підставити телефон з профілю, введіть його вручну.");
      } else if (data.phone) {
        setPhone((current) => current || data.phone);
      }
    });
  }, [userId]);

  const onSubmit = async () => {
    const nextErrors = { phone: validatePhone(phone), address: validateAddress(address) };
    setErrors(nextErrors);
    setServerError("");
    if (hasErrors(nextErrors)) return;

    setSending(true);
    const { data, error } = await createOrder({
      items,
      total,
      phone: phone.trim(),
      address: address.trim(),
    });
    if (error) {
      setServerError(getErrorMessage(error));
      setSending(false);
      return;
    }

    router.dismissTo("/orders");
    clearCart();
    Alert.alert("Замовлення оформлено", `Номер замовлення: ${data.id}`);
  };

  if (items.length === 0) {
    return <EmptyState icon="cart-outline" title="Кошик порожній" />;
  }

  return (
    <FormScreen edges={["bottom", "left", "right"]}>
      <View style={styles.card}>
        <Text style={styles.cardTitle}>Ваше замовлення</Text>
        {items.map((item) => (
          <View key={item.product_id} style={styles.row}>
            <Text style={styles.name} numberOfLines={1}>
              {item.title}
            </Text>
            <Text style={styles.quantity}>× {item.quantity}</Text>
            <Text style={styles.sum}>{formatPrice(item.price * item.quantity)}</Text>
          </View>
        ))}
        <View style={[styles.row, styles.totalRow]}>
          <Text style={styles.totalLabel}>До сплати</Text>
          <Text style={styles.total}>{formatPrice(total)}</Text>
        </View>
      </View>

      <Notice type="warning" message={profileError} />
      <Notice type="error" message={serverError} />

      <FormField
        label="Телефон"
        icon="call-outline"
        placeholder="+380XXXXXXXXX"
        value={phone}
        onChangeText={setPhone}
        error={errors.phone}
        keyboardType="phone-pad"
        autoComplete="tel"
        maxLength={20}
        returnKeyType="next"
        onSubmitEditing={() => addressRef.current?.focus()}
      />
      <FormField
        ref={addressRef}
        label="Адреса доставки"
        icon="location-outline"
        placeholder="Місто, вулиця, будинок або відділення"
        value={address}
        onChangeText={setAddress}
        error={errors.address}
        maxLength={200}
        returnKeyType="done"
        onSubmitEditing={onSubmit}
      />

      <AppButton
        title="Підтвердити замовлення"
        icon="checkmark-circle-outline"
        onPress={onSubmit}
        loading={sending}
        style={styles.button}
      />
    </FormScreen>
  );
}

const styles = StyleSheet.create({
  card: {
    padding: spacing.lg,
    marginBottom: spacing.lg,
    borderRadius: radius.md,
    borderWidth: 1,
    borderColor: colors.border,
    backgroundColor: colors.card,
  },
  cardTitle: {
    marginBottom: spacing.xs,
    fontSize: 16,
    fontWeight: "700",
    color: colors.text,
  },
  row: {
    flexDirection: "row",
    alignItems: "center",
    paddingVertical: spacing.xs + 2,
  },
  name: {
    flex: 1,
    fontSize: 15,
    color: colors.text,
  },
  quantity: {
    marginHorizontal: spacing.sm,
    fontSize: 14,
    color: colors.textMuted,
  },
  sum: {
    fontSize: 15,
    fontWeight: "600",
    color: colors.text,
  },
  totalRow: {
    justifyContent: "space-between",
    paddingTop: spacing.md,
    marginTop: spacing.xs,
    borderTopWidth: 1,
    borderTopColor: colors.border,
  },
  totalLabel: {
    fontSize: 15,
    color: colors.textMuted,
  },
  total: {
    fontSize: 20,
    fontWeight: "800",
    color: colors.primary,
  },
  button: {
    marginTop: spacing.sm,
  },
});
