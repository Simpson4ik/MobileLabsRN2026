import { Image } from "expo-image";
import { Pressable, StyleSheet, Text, View } from "react-native";

import { getCategoryLabel } from "@/constants/shop";
import { colors, radius, spacing } from "@/constants/theme";
import { formatPrice } from "@/utils/format";

export function ProductCard({ product, onPress }) {
  const available = product.in_stock;

  return (
    <Pressable onPress={onPress} style={({ pressed }) => [styles.card, pressed && styles.pressed]}>
      <View>
        <Image
          source={product.image_url}
          style={[styles.image, !available && styles.imageMuted]}
          contentFit="contain"
          transition={150}
          recyclingKey={String(product.id)}
          accessibilityLabel={product.title}
        />
        {!available ? (
          <View style={styles.badge}>
            <Text style={styles.badgeText}>Немає в наявності</Text>
          </View>
        ) : null}
      </View>
      <Text style={styles.category}>{getCategoryLabel(product.category)}</Text>
      <Text style={styles.title} numberOfLines={2}>
        {product.title}
      </Text>
      <Text style={[styles.price, !available && styles.priceMuted]}>{formatPrice(product.price)}</Text>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  card: {
    // Не flex: 1 — інакше остання непарна картка розтягнулася б на всю ширину
    width: "48.5%",
    padding: spacing.md,
    borderRadius: radius.md,
    borderWidth: 1,
    borderColor: colors.border,
    backgroundColor: colors.card,
  },
  pressed: {
    opacity: 0.8,
  },
  image: {
    width: "100%",
    aspectRatio: 1,
    marginBottom: spacing.sm,
  },
  imageMuted: {
    opacity: 0.4,
  },
  badge: {
    position: "absolute",
    top: 0,
    left: 0,
    paddingVertical: 3,
    paddingHorizontal: spacing.sm,
    borderRadius: radius.pill,
    backgroundColor: colors.dangerSoft,
  },
  badgeText: {
    fontSize: 11,
    fontWeight: "700",
    color: colors.danger,
  },
  category: {
    fontSize: 12,
    color: colors.textMuted,
  },
  title: {
    minHeight: 38,
    marginTop: 2,
    fontSize: 14,
    lineHeight: 19,
    fontWeight: "600",
    color: colors.text,
  },
  price: {
    marginTop: spacing.xs,
    fontSize: 17,
    fontWeight: "800",
    color: colors.primary,
  },
  priceMuted: {
    color: colors.textMuted,
  },
});
