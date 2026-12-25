import { Ionicons } from "@expo/vector-icons";
import { router } from "expo-router";
import { useMemo, useState } from "react";
import {
  ActivityIndicator,
  FlatList,
  Pressable,
  RefreshControl,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  View,
} from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";

import { AppButton } from "@/components/AppButton";
import { Chip } from "@/components/Chip";
import { EmptyState } from "@/components/EmptyState";
import { FilterModal } from "@/components/FilterModal";
import { Notice } from "@/components/Notice";
import { ProductCard } from "@/components/ProductCard";
import { CATEGORIES, DEFAULT_FILTERS } from "@/constants/shop";
import { colors, radius, spacing } from "@/constants/theme";
import { useDebouncedValue } from "@/hooks/useDebouncedValue";
import { useProducts } from "@/hooks/useProducts";
import { getErrorMessage } from "@/utils/supabaseErrors";

function countActiveFilters({ priceFrom, priceTo, inStockOnly, sort }) {
  return [priceFrom || priceTo, inStockOnly, sort !== DEFAULT_FILTERS.sort].filter(Boolean).length;
}

export default function CatalogScreen() {
  const [searchText, setSearchText] = useState("");
  const [filters, setFilters] = useState(DEFAULT_FILTERS);
  const [filtersVisible, setFiltersVisible] = useState(false);

  const search = useDebouncedValue(searchText.trim());
  const query = useMemo(() => ({ ...filters, search }), [filters, search]);
  const { products, count, status, error, loadMore, refresh, retry } = useProducts(query);

  const activeFilters = countActiveFilters(filters);

  const toggleCategory = (key) =>
    setFilters((prev) => ({
      ...prev,
      categories: prev.categories.includes(key)
        ? prev.categories.filter((item) => item !== key)
        : [...prev.categories, key],
    }));

  const resetAll = () => {
    setSearchText("");
    setFilters(DEFAULT_FILTERS);
  };

  const renderFooter = () => {
    if (status === "loadingMore") {
      return <ActivityIndicator color={colors.primary} style={styles.footer} />;
    }
    if (error && products.length > 0) {
      return (
        <View style={styles.footer}>
          <Notice type="error" message={getErrorMessage(error)} />
          <AppButton title="Спробувати ще раз" variant="outline" onPress={retry} />
        </View>
      );
    }
    return null;
  };

  const renderEmpty = () => {
    if (status === "loading") {
      return <ActivityIndicator size="large" color={colors.primary} style={styles.loader} />;
    }
    if (error) {
      return (
        <EmptyState
          icon="cloud-offline-outline"
          title="Не вдалося завантажити каталог"
          text={getErrorMessage(error)}
          actionTitle="Спробувати ще раз"
          onAction={retry}
        />
      );
    }
    return (
      <EmptyState
        icon="search-outline"
        title="Нічого не знайдено"
        text="Змініть пошуковий запит або фільтри."
        actionTitle="Скинути все"
        onAction={resetAll}
      />
    );
  };

  return (
    <SafeAreaView style={styles.screen} edges={["top", "left", "right"]}>
      <View style={styles.searchRow}>
        <View style={styles.searchBox}>
          <Ionicons name="search" size={20} color={colors.textMuted} />
          <TextInput
            style={styles.searchInput}
            placeholder="Пошук за назвою"
            placeholderTextColor={colors.textMuted}
            value={searchText}
            onChangeText={setSearchText}
            autoCorrect={false}
            returnKeyType="search"
          />
          {searchText ? (
            <Pressable
              onPress={() => setSearchText("")}
              hitSlop={10}
              accessibilityRole="button"
              accessibilityLabel="Очистити пошук"
            >
              <Ionicons name="close-circle" size={20} color={colors.textMuted} />
            </Pressable>
          ) : null}
        </View>
        <Pressable
          onPress={() => setFiltersVisible(true)}
          accessibilityRole="button"
          accessibilityLabel="Фільтри"
          style={[styles.filterButton, activeFilters > 0 && styles.filterButtonActive]}
        >
          <Ionicons name="options-outline" size={22} color={activeFilters > 0 ? "#FFFFFF" : colors.primary} />
          {activeFilters > 0 ? (
            <View style={styles.filterBadge}>
              <Text style={styles.filterBadgeText}>{activeFilters}</Text>
            </View>
          ) : null}
        </Pressable>
      </View>

      <ScrollView
        horizontal
        showsHorizontalScrollIndicator={false}
        style={styles.categories}
        contentContainerStyle={styles.categoriesContent}
        keyboardShouldPersistTaps="handled"
      >
        {CATEGORIES.map((category) => (
          <Chip
            key={category.key}
            label={category.label}
            selected={filters.categories.includes(category.key)}
            onPress={() => toggleCategory(category.key)}
          />
        ))}
      </ScrollView>

      <FlatList
        data={status === "loading" ? [] : products}
        keyExtractor={(item) => String(item.id)}
        numColumns={2}
        columnWrapperStyle={styles.column}
        contentContainerStyle={styles.list}
        renderItem={({ item }) => (
          <ProductCard
            product={item}
            onPress={() => router.push({ pathname: "/product/[id]", params: { id: item.id } })}
          />
        )}
        ListHeaderComponent={
          status !== "loading" && products.length > 0 ? (
            <Text style={styles.count}>
              Показано {products.length} з {count}
            </Text>
          ) : null
        }
        ListEmptyComponent={renderEmpty()}
        ListFooterComponent={renderFooter()}
        onEndReached={loadMore}
        onEndReachedThreshold={0.4}
        keyboardShouldPersistTaps="handled"
        refreshControl={
          <RefreshControl refreshing={status === "refreshing"} onRefresh={refresh} colors={[colors.primary]} />
        }
      />

      <FilterModal
        visible={filtersVisible}
        filters={filters}
        onApply={(next) => {
          setFilters(next);
          setFiltersVisible(false);
        }}
        onClose={() => setFiltersVisible(false)}
      />
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  screen: {
    flex: 1,
    backgroundColor: colors.background,
  },
  searchRow: {
    flexDirection: "row",
    gap: spacing.sm,
    paddingHorizontal: spacing.lg,
    paddingTop: spacing.md,
  },
  searchBox: {
    flex: 1,
    flexDirection: "row",
    alignItems: "center",
    gap: spacing.sm,
    minHeight: 48,
    paddingHorizontal: spacing.md,
    borderRadius: radius.sm,
    borderWidth: 1,
    borderColor: colors.border,
    backgroundColor: colors.card,
  },
  searchInput: {
    flex: 1,
    paddingVertical: spacing.sm,
    fontSize: 16,
    color: colors.text,
  },
  filterButton: {
    width: 48,
    height: 48,
    alignItems: "center",
    justifyContent: "center",
    borderRadius: radius.sm,
    borderWidth: 1,
    borderColor: colors.border,
    backgroundColor: colors.card,
  },
  filterButtonActive: {
    borderColor: colors.primary,
    backgroundColor: colors.primary,
  },
  filterBadge: {
    position: "absolute",
    top: -5,
    right: -5,
    minWidth: 20,
    height: 20,
    alignItems: "center",
    justifyContent: "center",
    borderRadius: radius.pill,
    backgroundColor: colors.accent,
  },
  filterBadgeText: {
    fontSize: 11,
    fontWeight: "800",
    color: "#FFFFFF",
  },
  categories: {
    flexGrow: 0,
    flexShrink: 0,
  },
  categoriesContent: {
    gap: spacing.sm,
    paddingHorizontal: spacing.lg,
    paddingVertical: spacing.md,
  },
  list: {
    flexGrow: 1,
    paddingHorizontal: spacing.lg,
    paddingBottom: spacing.lg,
  },
  column: {
    justifyContent: "space-between",
    marginBottom: spacing.md,
  },
  count: {
    marginBottom: spacing.sm,
    fontSize: 13,
    color: colors.textMuted,
  },
  loader: {
    flex: 1,
  },
  footer: {
    marginVertical: spacing.lg,
  },
});
