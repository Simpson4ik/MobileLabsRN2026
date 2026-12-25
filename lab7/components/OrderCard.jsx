import { Ionicons } from "@expo/vector-icons";
import { StyleSheet, Text, View } from "react-native";

import { ORDER_STATUSES } from "@/constants/shop";
import { colors, radius, spacing } from "@/constants/theme";
import { formatDate, formatPrice } from "@/utils/format";

export function OrderCard({ order }) {
  const status = ORDER_STATUSES[order.status] ?? ORDER_STATUSES.new;

  return (
    <View style={styles.card}>
      <View style={styles.header}>
        <View>
          <Text style={styles.number}>Замовлення №{order.id}</Text>
          <Text style={styles.date}>{formatDate(order.created_at)}</Text>
        </View>
        <View style={[styles.status, { backgroundColor: status.bg }]}>
          <Text style={[styles.statusText, { color: status.color }]}>{status.label}</Text>
        </View>
      </View>

      <View style={styles.items}>
        {order.items.map((item) => (
          <View key={item.product_id} style={styles.row}>
            <Text style={styles.name} numberOfLines={1}>
              {item.title}
            </Text>
            <Text style={styles.quantity}>
              {item.quantity} × {formatPrice(item.price)}
            </Text>
          </View>
        ))}
      </View>

      <View style={styles.delivery}>
        <Ionicons name="location-outline" size={16} color={colors.textMuted} />
        <Text style={styles.deliveryText}>
          {order.address}, {order.phone}
        </Text>
      </View>

      <View style={styles.footer}>
        <Text style={styles.totalLabel}>Сума</Text>
        <Text style={styles.total}>{formatPrice(order.total)}</Text>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  card: {
    padding: spacing.lg,
    marginBottom: spacing.md,
    borderRadius: radius.md,
    borderWidth: 1,
    borderColor: colors.border,
    backgroundColor: colors.card,
  },
  header: {
    flexDirection: "row",
    alignItems: "flex-start",
    justifyContent: "space-between",
  },
  number: {
    fontSize: 16,
    fontWeight: "700",
    color: colors.text,
  },
  date: {
    marginTop: 2,
    fontSize: 13,
    color: colors.textMuted,
  },
  status: {
    paddingVertical: spacing.xs,
    paddingHorizontal: spacing.md,
    borderRadius: radius.pill,
  },
  statusText: {
    fontSize: 12,
    fontWeight: "700",
  },
  items: {
    paddingVertical: spacing.sm,
    marginTop: spacing.md,
    borderTopWidth: 1,
    borderBottomWidth: 1,
    borderColor: colors.border,
  },
  row: {
    flexDirection: "row",
    alignItems: "center",
    gap: spacing.sm,
    paddingVertical: spacing.xs,
  },
  name: {
    flex: 1,
    fontSize: 14,
    color: colors.text,
  },
  quantity: {
    fontSize: 14,
    color: colors.textMuted,
  },
  delivery: {
    flexDirection: "row",
    gap: spacing.xs,
    marginTop: spacing.md,
  },
  deliveryText: {
    flex: 1,
    fontSize: 13,
    lineHeight: 18,
    color: colors.textMuted,
  },
  footer: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    marginTop: spacing.md,
  },
  totalLabel: {
    fontSize: 15,
    color: colors.textMuted,
  },
  total: {
    fontSize: 18,
    fontWeight: "800",
    color: colors.primary,
  },
});
