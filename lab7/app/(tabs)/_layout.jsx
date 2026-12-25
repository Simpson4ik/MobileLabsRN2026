import { Ionicons } from "@expo/vector-icons";
import { Tabs } from "expo-router";

import { colors } from "@/constants/theme";
import { useCart } from "@/context/CartContext";

const tabIcon = (active, inactive) =>
  function TabIcon({ color, focused, size }) {
    return <Ionicons name={focused ? active : inactive} size={size} color={color} />;
  };

export default function TabsLayout() {
  const { count } = useCart();

  return (
    <Tabs
      screenOptions={{
        headerShown: false,
        tabBarActiveTintColor: colors.primary,
        tabBarInactiveTintColor: colors.textMuted,
        tabBarStyle: { backgroundColor: colors.card, borderTopColor: colors.border },
        tabBarLabelStyle: { fontSize: 12, fontWeight: "600" },
        sceneStyle: { backgroundColor: colors.background },
      }}
    >
      <Tabs.Screen name="index" options={{ title: "Каталог", tabBarIcon: tabIcon("grid", "grid-outline") }} />
      <Tabs.Screen
        name="cart"
        options={{
          title: "Кошик",
          tabBarIcon: tabIcon("cart", "cart-outline"),
          tabBarBadge: count > 0 ? count : undefined,
          tabBarBadgeStyle: { backgroundColor: colors.accent, color: "#FFFFFF" },
        }}
      />
      <Tabs.Screen
        name="orders"
        options={{ title: "Замовлення", tabBarIcon: tabIcon("receipt", "receipt-outline") }}
      />
      <Tabs.Screen name="profile" options={{ title: "Профіль", tabBarIcon: tabIcon("person", "person-outline") }} />
    </Tabs>
  );
}
