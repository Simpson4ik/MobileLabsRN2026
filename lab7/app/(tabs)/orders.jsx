import { router, useFocusEffect } from "expo-router";
import { useCallback, useState } from "react";
import { ActivityIndicator, FlatList, RefreshControl, StyleSheet, View } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";

import { EmptyState } from "@/components/EmptyState";
import { Notice } from "@/components/Notice";
import { OrderCard } from "@/components/OrderCard";
import { ScreenHeader } from "@/components/ScreenHeader";
import { colors, spacing } from "@/constants/theme";
import { fetchOrders } from "@/services/orders";
import { getErrorMessage } from "@/utils/supabaseErrors";

export default function OrdersScreen() {
  const [orders, setOrders] = useState(null);
  const [error, setError] = useState(null);
  const [refreshing, setRefreshing] = useState(false);

  const load = useCallback(async () => {
    const result = await fetchOrders();
    setError(result.error);
    if (!result.error) setOrders(result.data);
  }, []);

  useFocusEffect(
    useCallback(() => {
      load();
    }, [load]),
  );

  const onRefresh = async () => {
    setRefreshing(true);
    await load();
    setRefreshing(false);
  };

  const renderEmpty = () => {
    if (error) return null;
    if (!orders) return <ActivityIndicator size="large" color={colors.primary} style={styles.loader} />;
    return (
      <EmptyState
        icon="receipt-outline"
        title="Замовлень ще немає"
        text="Тут з'явиться історія ваших покупок."
        actionTitle="До каталогу"
        onAction={() => router.navigate("/")}
      />
    );
  };

  return (
    <SafeAreaView style={styles.screen} edges={["top", "left", "right"]}>
      <FlatList
        data={orders ?? []}
        keyExtractor={(item) => String(item.id)}
        contentContainerStyle={styles.list}
        renderItem={({ item }) => <OrderCard order={item} />}
        ListHeaderComponent={
          <View>
            <ScreenHeader title="Замовлення" subtitle="Новіші зверху" />
            <Notice type="error" message={getErrorMessage(error)} />
          </View>
        }
        ListEmptyComponent={renderEmpty()}
        refreshControl={<RefreshControl refreshing={refreshing} onRefresh={onRefresh} colors={[colors.primary]} />}
      />
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  screen: {
    flex: 1,
    backgroundColor: colors.background,
  },
  list: {
    flexGrow: 1,
    paddingHorizontal: spacing.lg,
    paddingBottom: spacing.lg,
  },
  loader: {
    flex: 1,
  },
});
