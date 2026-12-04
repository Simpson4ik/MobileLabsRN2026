import { Ionicons } from "@expo/vector-icons";
import { Alert, ScrollView, StyleSheet, Text, View } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";

import { AppButton } from "@/components/AppButton";
import { ScreenHeader } from "@/components/ScreenHeader";
import { colors, radius, spacing, student } from "@/constants/theme";
import { useAuth } from "@/context/AuthContext";
import { getErrorMessage } from "@/utils/firebaseErrors";

export default function ProfileScreen() {
  const { user, logout } = useAuth();

  const onLogout = () => {
    Alert.alert("Вихід", "Вийти з облікового запису?", [
      { text: "Скасувати", style: "cancel" },
      {
        text: "Вийти",
        style: "destructive",
        onPress: () => logout().catch((error) => Alert.alert("Помилка", getErrorMessage(error))),
      },
    ]);
  };

  return (
    <SafeAreaView style={styles.screen} edges={["top", "left", "right"]}>
      <ScrollView contentContainerStyle={styles.content}>
        <ScreenHeader title="Профіль" subtitle="Ви увійшли через Firebase Authentication" />

        <View style={styles.card}>
          <View style={styles.avatar}>
            <Ionicons name="person" size={30} color={colors.primary} />
          </View>
          <Text style={styles.email}>{user.email}</Text>
          <Text style={styles.uid}>UID: {user.uid}</Text>
        </View>

        <AppButton title="Вийти" icon="log-out-outline" variant="outline" onPress={onLogout} />

        <Text style={styles.footer}>
          {student.fullName}, {student.group}
        </Text>
      </ScrollView>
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
  card: {
    alignItems: "center",
    padding: spacing.xl,
    marginBottom: spacing.lg,
    borderRadius: radius.lg,
    backgroundColor: colors.card,
    borderWidth: 1,
    borderColor: colors.border,
  },
  avatar: {
    width: 64,
    height: 64,
    alignItems: "center",
    justifyContent: "center",
    marginBottom: spacing.md,
    borderRadius: radius.pill,
    backgroundColor: colors.primarySoft,
  },
  email: {
    fontSize: 18,
    fontWeight: "700",
    color: colors.text,
  },
  uid: {
    marginTop: spacing.xs,
    fontSize: 12,
    color: colors.textMuted,
  },
  footer: {
    marginTop: spacing.xl,
    textAlign: "center",
    fontSize: 12,
    color: colors.textMuted,
  },
});
