import { router } from "expo-router";
import { useState } from "react";
import { ActivityIndicator, Alert, RefreshControl, ScrollView, StyleSheet, Text, View } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";

import { AppButton } from "@/components/AppButton";
import { InfoRow } from "@/components/InfoRow";
import { Notice } from "@/components/Notice";
import { ScreenHeader } from "@/components/ScreenHeader";
import { colors, radius, spacing, student } from "@/constants/theme";
import { useAuth } from "@/context/AuthContext";
import { useProfile } from "@/hooks/useProfile";
import { getErrorMessage } from "@/utils/supabaseErrors";

export default function ProfileScreen() {
  const { user, signOut } = useAuth();
  const { profile, error, loading, reload } = useProfile();
  const [refreshing, setRefreshing] = useState(false);

  const onRefresh = async () => {
    setRefreshing(true);
    await reload();
    setRefreshing(false);
  };

  const onSignOut = () =>
    Alert.alert("Вихід", "Вийти з облікового запису? Кошик буде очищено.", [
      { text: "Скасувати", style: "cancel" },
      {
        text: "Вийти",
        style: "destructive",
        onPress: async () => {
          const result = await signOut();
          if (result.error) Alert.alert("Помилка", getErrorMessage(result.error));
        },
      },
    ]);

  return (
    <SafeAreaView style={styles.screen} edges={["top", "left", "right"]}>
      <ScrollView
        contentContainerStyle={styles.content}
        refreshControl={<RefreshControl refreshing={refreshing} onRefresh={onRefresh} colors={[colors.primary]} />}
      >
        <ScreenHeader title="Профіль" />
        <Notice type="error" message={getErrorMessage(error)} />

        <View style={styles.card}>
          {loading ? (
            <ActivityIndicator color={colors.primary} style={styles.loader} />
          ) : (
            <>
              <InfoRow icon="person-outline" label="Ім'я" value={profile?.username} />
              <InfoRow icon="call-outline" label="Телефон" value={profile?.phone} />
            </>
          )}
          <InfoRow icon="mail-outline" label="Email" value={user?.email} last />
        </View>

        <AppButton
          title="Редагувати профіль"
          icon="create-outline"
          onPress={() => router.push("/edit-profile")}
          disabled={!profile}
        />
        <AppButton
          title="Змінити пароль"
          icon="key-outline"
          variant="outline"
          onPress={() => router.push("/change-password")}
          style={styles.button}
        />
        <AppButton
          title="Вийти"
          icon="log-out-outline"
          variant="dangerOutline"
          onPress={onSignOut}
          style={styles.button}
        />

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
    paddingHorizontal: spacing.lg,
    paddingBottom: spacing.xl,
  },
  card: {
    paddingHorizontal: spacing.lg,
    marginBottom: spacing.lg,
    borderRadius: radius.md,
    borderWidth: 1,
    borderColor: colors.border,
    backgroundColor: colors.card,
  },
  loader: {
    marginVertical: spacing.xl,
  },
  button: {
    marginTop: spacing.sm,
  },
  footer: {
    marginTop: spacing.xl,
    textAlign: "center",
    fontSize: 12,
    color: colors.textMuted,
  },
});
