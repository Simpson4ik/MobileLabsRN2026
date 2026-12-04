import { Redirect, Stack } from "expo-router";

import { LoadingScreen } from "@/components/LoadingScreen";
import { colors } from "@/constants/theme";
import { useAuth } from "@/context/AuthContext";

export default function AppLayout() {
  const { user, initializing } = useAuth();

  if (initializing) {
    return <LoadingScreen text="Перевірка сесії..." />;
  }

  // Захищена група: без авторизації — на екран входу
  if (!user) {
    return <Redirect href="/login" />;
  }

  return (
    <Stack
      screenOptions={{
        headerStyle: { backgroundColor: colors.card },
        headerTintColor: colors.text,
        headerTitleStyle: { fontWeight: "700" },
        headerShadowVisible: false,
        contentStyle: { backgroundColor: colors.background },
      }}
    >
      <Stack.Screen name="index" options={{ headerShown: false }} />
      <Stack.Screen name="edit-profile" options={{ title: "Редагування профілю" }} />
      <Stack.Screen name="delete-account" options={{ presentation: "modal", title: "Видалення акаунта" }} />
    </Stack>
  );
}
