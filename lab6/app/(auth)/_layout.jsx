import { Redirect, Stack } from "expo-router";

import { LoadingScreen } from "@/components/LoadingScreen";
import { colors } from "@/constants/theme";
import { useAuth } from "@/context/AuthContext";

export default function AuthLayout() {
  const { user, initializing } = useAuth();

  if (initializing) {
    return <LoadingScreen text="Перевірка сесії..." />;
  }

  // Авторизований користувач не повинен бачити екрани входу
  if (user) {
    return <Redirect href="/" />;
  }

  return (
    <Stack
      screenOptions={{
        headerStyle: { backgroundColor: colors.background },
        headerTintColor: colors.text,
        headerTitleStyle: { fontWeight: "700" },
        headerShadowVisible: false,
        contentStyle: { backgroundColor: colors.background },
      }}
    >
      <Stack.Screen name="login" options={{ headerShown: false }} />
      <Stack.Screen name="register" options={{ title: "" }} />
      <Stack.Screen name="forgot-password" options={{ title: "" }} />
    </Stack>
  );
}
