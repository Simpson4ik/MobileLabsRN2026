import { Stack } from "expo-router";
import { StatusBar } from "expo-status-bar";
import { StyleSheet, Text } from "react-native";
import { SafeAreaProvider, SafeAreaView } from "react-native-safe-area-context";

import { LoadingScreen } from "@/components/LoadingScreen";
import { colors, spacing } from "@/constants/theme";
import { AuthProvider, useAuth } from "@/context/AuthContext";
import { CartProvider } from "@/context/CartContext";
import { isSupabaseConfigured } from "@/lib/supabase";

function MissingConfig() {
  return (
    <SafeAreaView style={styles.screen}>
      <Text style={styles.title}>Supabase не налаштовано</Text>
      <Text style={styles.text}>
        Створіть файл .env.local зі змінними EXPO_PUBLIC_SUPABASE_URL та EXPO_PUBLIC_SUPABASE_PUBLISHABLE_KEY і
        перезапустіть сервер командою npx expo start --clear.
      </Text>
    </SafeAreaView>
  );
}

function RootNavigator() {
  const { session, initializing } = useAuth();

  if (initializing) {
    return <LoadingScreen text="Перевірка сесії..." />;
  }

  return (
    <Stack
      screenOptions={{
        headerStyle: { backgroundColor: colors.background },
        headerTintColor: colors.text,
        headerTitleStyle: { fontWeight: "700" },
        headerShadowVisible: false,
        headerBackButtonDisplayMode: "minimal",
        contentStyle: { backgroundColor: colors.background },
      }}
    >
      <Stack.Protected guard={Boolean(session)}>
        <Stack.Screen name="(tabs)" options={{ headerShown: false }} />
        <Stack.Screen name="product/[id]" options={{ title: "Товар" }} />
        <Stack.Screen name="checkout" options={{ title: "Оформлення замовлення" }} />
        <Stack.Screen name="edit-profile" options={{ title: "Редагування профілю" }} />
        <Stack.Screen name="change-password" options={{ title: "Зміна пароля" }} />
      </Stack.Protected>

      <Stack.Protected guard={!session}>
        <Stack.Screen name="login" options={{ headerShown: false }} />
        <Stack.Screen name="register" options={{ title: "" }} />
      </Stack.Protected>
    </Stack>
  );
}

export default function RootLayout() {
  return (
    <SafeAreaProvider>
      <StatusBar style="dark" />
      {isSupabaseConfigured ? (
        <AuthProvider>
          <CartProvider>
            <RootNavigator />
          </CartProvider>
        </AuthProvider>
      ) : (
        <MissingConfig />
      )}
    </SafeAreaProvider>
  );
}

const styles = StyleSheet.create({
  screen: {
    flex: 1,
    justifyContent: "center",
    padding: spacing.xl,
    backgroundColor: colors.background,
  },
  title: {
    fontSize: 22,
    fontWeight: "800",
    color: colors.text,
    marginBottom: spacing.sm,
  },
  text: {
    fontSize: 15,
    lineHeight: 22,
    color: colors.textMuted,
  },
});
