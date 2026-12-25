import { Image } from "expo-image";
import { router, useLocalSearchParams } from "expo-router";
import { useCallback, useEffect, useState } from "react";
import { ScrollView, StyleSheet, Text, View } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";

import { AppButton } from "@/components/AppButton";
import { EmptyState } from "@/components/EmptyState";
import { LoadingScreen } from "@/components/LoadingScreen";
import { QuantityStepper } from "@/components/QuantityStepper";
import { getCategoryLabel } from "@/constants/shop";
import { colors, radius, spacing } from "@/constants/theme";
import { useCart } from "@/context/CartContext";
import { fetchProduct } from "@/services/products";
import { formatPrice } from "@/utils/format";
import { getErrorMessage } from "@/utils/supabaseErrors";

export default function ProductScreen() {
  const { id } = useLocalSearchParams();
  const { items, addItem } = useCart();
  const [product, setProduct] = useState(null);
  const [error, setError] = useState(null);
  const [quantity, setQuantity] = useState(1);

  const load = useCallback(async () => {
    const result = await fetchProduct(id);
    setError(result.error);
    if (!result.error) setProduct(result.data);
  }, [id]);

  useEffect(() => {
    load();
  }, [load]);

  if (error) {
    return (
      <EmptyState
        icon="alert-circle-outline"
        title="Не вдалося відкрити товар"
        text={getErrorMessage(error)}
        actionTitle="Спробувати ще раз"
        onAction={load}
      />
    );
  }

  if (!product) {
    return <LoadingScreen />;
  }

  const inCart = items.find((item) => item.product_id === product.id)?.quantity ?? 0;

  const onAdd = () => {
    addItem(product, quantity);
    setQuantity(1);
  };

  return (
    <SafeAreaView style={styles.screen} edges={["bottom", "left", "right"]}>
      <ScrollView contentContainerStyle={styles.content}>
        <View style={styles.imageBox}>
          <Image source={product.image_url} style={styles.image} contentFit="contain" transition={150} />
        </View>

        <Text style={styles.category}>{getCategoryLabel(product.category)}</Text>
        <Text style={styles.title}>{product.title}</Text>
        <View style={styles.priceRow}>
          <Text style={styles.price}>{formatPrice(product.price)}</Text>
          <View style={[styles.stock, !product.in_stock && styles.stockEmpty]}>
            <Text style={[styles.stockText, !product.in_stock && styles.stockTextEmpty]}>
              {product.in_stock ? "В наявності" : "Немає в наявності"}
            </Text>
          </View>
        </View>
        <Text style={styles.description}>{product.description}</Text>
      </ScrollView>

      <View style={styles.panel}>
        {product.in_stock ? (
          <View style={styles.quantityRow}>
            <Text style={styles.quantityLabel}>Кількість</Text>
            <QuantityStepper value={quantity} onChange={setQuantity} />
            <Text style={styles.sum}>{formatPrice(product.price * quantity)}</Text>
          </View>
        ) : null}
        <AppButton
          title={product.in_stock ? "Додати в кошик" : "Немає в наявності"}
          icon="cart-outline"
          onPress={onAdd}
          disabled={!product.in_stock}
        />
        {inCart > 0 ? (
          <AppButton
            title={`У кошику: ${inCart} шт. Перейти`}
            variant="outline"
            onPress={() => router.dismissTo("/cart")}
            style={styles.toCart}
          />
        ) : null}
      </View>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  screen: {
    flex: 1,
    backgroundColor: colors.background,
  },
  content: {
    padding: spacing.lg,
  },
  imageBox: {
    padding: spacing.lg,
    marginBottom: spacing.lg,
    borderRadius: radius.lg,
    borderWidth: 1,
    borderColor: colors.border,
    backgroundColor: colors.card,
  },
  image: {
    width: "100%",
    aspectRatio: 1.1,
  },
  category: {
    fontSize: 14,
    color: colors.textMuted,
  },
  title: {
    marginTop: spacing.xs,
    fontSize: 24,
    fontWeight: "800",
    color: colors.text,
  },
  priceRow: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    marginTop: spacing.md,
  },
  price: {
    fontSize: 24,
    fontWeight: "800",
    color: colors.primary,
  },
  stock: {
    paddingVertical: spacing.xs,
    paddingHorizontal: spacing.md,
    borderRadius: radius.pill,
    backgroundColor: colors.successSoft,
  },
  stockEmpty: {
    backgroundColor: colors.dangerSoft,
  },
  stockText: {
    fontSize: 13,
    fontWeight: "700",
    color: colors.success,
  },
  stockTextEmpty: {
    color: colors.danger,
  },
  description: {
    marginTop: spacing.lg,
    fontSize: 16,
    lineHeight: 24,
    color: colors.text,
  },
  panel: {
    padding: spacing.lg,
    borderTopWidth: 1,
    borderTopColor: colors.border,
    backgroundColor: colors.card,
  },
  quantityRow: {
    flexDirection: "row",
    alignItems: "center",
    marginBottom: spacing.md,
  },
  quantityLabel: {
    marginRight: spacing.md,
    fontSize: 15,
    color: colors.textMuted,
  },
  sum: {
    flex: 1,
    textAlign: "right",
    fontSize: 18,
    fontWeight: "800",
    color: colors.text,
  },
  toCart: {
    marginTop: spacing.sm,
  },
});
