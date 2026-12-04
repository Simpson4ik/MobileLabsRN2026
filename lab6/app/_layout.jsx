import { Slot } from "expo-router";
import { StatusBar } from "expo-status-bar";
import { StyleSheet, Text } from "react-native";
import { SafeAreaProvider, SafeAreaView } from "react-native-safe-area-context";

import { colors, spacing } from "@/constants/theme";
import { isFirebaseConfigured } from "@/config/firebase";
import { AuthProvider } from "@/context/AuthContext";

function MissingConfig() {
  return (
    <SafeAreaView style={styles.screen}>
      <Text style={styles.title}>Firebase не налаштовано</Text>
      <Text style={styles.text}>
        Скопіюйте файл .env.example у .env, вставте конфігурацію веб-застосунку з Firebase Console і
        перезапустіть сервер командою npx expo start --clear.
      </Text>
    </SafeAreaView>
  );
}

export default function RootLayout() {
  return (
    <SafeAreaProvider>
      <StatusBar style="dark" />
      {isFirebaseConfigured ? (
        <AuthProvider>
          <Slot />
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
