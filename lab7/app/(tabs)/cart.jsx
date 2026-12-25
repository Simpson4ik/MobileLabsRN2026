import { Ionicons } from "@expo/vector-icons";
import { Image } from "expo-image";
import { router } from "expo-router";
import { Alert, FlatList, Pressable, StyleSheet, Text, View } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";

import { AppButton } from "@/components/AppButton";
import { EmptyState } from "@/components/EmptyState";
import { QuantityStepper } from "@/components/QuantityStepper";
import { ScreenHeader } from "@/components/ScreenHeader";
import { colors, radius, spacing } from "@/constants/theme";
import { useCart } from "@/context/CartContext";
import { formatPrice } from "@/utils/format";

function CartItem({ item, onChangeQuantity, onRemove }) {
  return (
    <View style={styles.item}>
      <Image source={item.image_url} style={styles.image} contentFit="contain" />
      <View style={styles.itemBody}>
        <View style={styles.itemHeader}>
          <Text style={styles.itemTitle} numberOfLines={2}>
            {item.title}
          </Text>
          <Pressable
            onPress={onRemove}
            hitSlop={10}
            accessibilityRole="button"
            accessibilityLabel={`Видалити ${item.title}`}
          >
            <Ionicons name="trash-outline" size={20} color={colors.danger} />
          </Pressable>
        </View>
        <Text style={styles.itemPrice}>{formatPrice(item.price)} за шт.</Text>
        <View style={styles.itemFooter}>
          <QuantityStepper value={item.quantity} onChange={onChangeQuantity} />
          <Text style={styles.itemSum}>{formatPrice(item.price * item.quantity)}</Text>
        </View>
      </View>
    </View>
  );
}

export default function CartScreen() {
  const { items, count, total, setQuantity, removeItem } = useCart();

  const confirmRemove = (item) =>
    Alert.alert("Видалити товар?", item.title, [
      { text: "Скасувати", style: "cancel" },
      { text: "Видалити", style: "destructive", onPress: () => removeItem(item.product_id) },
    ]);

  return (
    <SafeAreaView style={styles.screen} edges={["top", "left", "right"]}>
      <View style={styles.header}>
        <ScreenHeader title="Кошик" subtitle={count > 0 ? `Товарів: ${count}` : undefined} />
      </View>

      <FlatList
        data={items}
        keyExtractor={(item) => String(item.product_id)}
        contentContainerStyle={styles.list}
        renderItem={({ item }) => (
          <CartItem
            item={item}
            onChangeQuantity={(quantity) => setQuantity(item.product_id, quantity)}
            onRemove={() => confirmRemove(item)}
          />
        )}
        ListEmptyComponent={
          <EmptyState
            icon="cart-outline"
            title="Кошик порожній"
            text="Додайте товари з каталогу."
            actionTitle="До каталогу"
            onAction={() => router.navigate("/")}
          />
        }
      />

      {items.length > 0 ? (
        <View style={styles.panel}>
          <View style={styles.totalRow}>
            <Text style={styles.totalLabel}>Разом</Text>
            <Text style={styles.total}>{formatPrice(total)}</Text>
          </View>
          <AppButton title="Оформити замовлення" icon="bag-check-outline" onPress={() => router.push("/checkout")} />
        </View>
      ) : null}
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  screen: {
    flex: 1,
    backgroundColor: colors.background,
  },
  header: {
    paddingHorizontal: spacing.lg,
  },
  list: {
    flexGrow: 1,
    paddingHorizontal: spacing.lg,
    paddingBottom: spacing.lg,
  },
  item: {
    flexDirection: "row",
    padding: spacing.md,
    marginBottom: spacing.md,
    borderRadius: radius.md,
    borderWidth: 1,
    borderColor: colors.border,
    backgroundColor: colors.card,
  },
  image: {
    width: 84,
    height: 84,
    marginRight: spacing.md,
  },
  itemBody: {
    flex: 1,
  },
  itemHeader: {
    flexDirection: "row",
    alignItems: "flex-start",
    gap: spacing.sm,
  },
  itemTitle: {
    flex: 1,
    fontSize: 15,
    lineHeight: 20,
    fontWeight: "600",
    color: colors.text,
  },
  itemPrice: {
    marginTop: 2,
    fontSize: 13,
    color: colors.textMuted,
  },
  itemFooter: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    marginTop: spacing.sm,
  },
  itemSum: {
    fontSize: 16,
    fontWeight: "800",
    color: colors.primary,
  },
  panel: {
    padding: spacing.lg,
    borderTopWidth: 1,
    borderTopColor: colors.border,
    backgroundColor: colors.card,
  },
  totalRow: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    marginBottom: spacing.md,
  },
  totalLabel: {
    fontSize: 16,
    color: colors.textMuted,
  },
  total: {
    fontSize: 22,
    fontWeight: "800",
    color: colors.text,
  },
});
