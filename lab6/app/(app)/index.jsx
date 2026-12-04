import { Ionicons } from "@expo/vector-icons";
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
import { isProfileFilled } from "@/services/userService";
import { getErrorMessage } from "@/utils/firebaseErrors";

function getInitials(name, email) {
  const source = name?.trim() || email || "?";
  return source
    .split(/\s+/)
    .slice(0, 2)
    .map((part) => part[0]?.toUpperCase())
    .join("");
}

export default function ProfileScreen() {
  const { user, profile, profileLoading, profileError, reloadProfile, logout } = useAuth();
  const [refreshing, setRefreshing] = useState(false);

  const onRefresh = async () => {
    setRefreshing(true);
    await reloadProfile();
    setRefreshing(false);
  };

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

  const onDelete = () => {
    Alert.alert(
      "Видалити акаунт?",
      "Обліковий запис і всі дані профілю буде видалено без можливості відновлення. Для підтвердження потрібно ввести пароль.",
      [
        { text: "Скасувати", style: "cancel" },
        { text: "Продовжити", style: "destructive", onPress: () => router.push("/delete-account") },
      ],
    );
  };

  const filled = isProfileFilled(profile);

  return (
    <SafeAreaView style={styles.screen} edges={["top", "left", "right"]}>
      <ScrollView
        contentContainerStyle={styles.content}
        refreshControl={<RefreshControl refreshing={refreshing} onRefresh={onRefresh} colors={[colors.primary]} />}
      >
        <ScreenHeader title="Профіль" subtitle="Дані зберігаються у Cloud Firestore" />

        <View style={styles.hero}>
          <View style={styles.avatar}>
            <Text style={styles.initials}>{getInitials(profile?.name, user.email)}</Text>
          </View>
          <View style={styles.heroTexts}>
            <Text style={styles.name} numberOfLines={1}>
              {profile?.name || "Новий користувач"}
            </Text>
            <Text style={styles.email} numberOfLines={1}>
              {user.email}
            </Text>
          </View>
        </View>

        <Notice type="error" message={profileError ? getErrorMessage(profileError) : ""} />
        {!profileLoading && profile && !filled ? (
          <Notice type="warning" message="Профіль ще не заповнено. Додайте ім'я, вік і місто." />
        ) : null}

        <View style={styles.card}>
          <View style={styles.cardHeader}>
            <Text style={styles.cardTitle}>Особисті дані</Text>
            {profileLoading ? <ActivityIndicator size="small" color={colors.primary} /> : null}
          </View>
          <InfoRow icon="person-outline" label="Ім'я" value={profile?.name} />
          <InfoRow icon="calendar-outline" label="Вік" value={profile?.age} />
          <InfoRow icon="location-outline" label="Місто" value={profile?.city} last />
        </View>

        <AppButton
          title={filled ? "Редагувати профіль" : "Заповнити профіль"}
          icon="create-outline"
          onPress={() => router.push("/edit-profile")}
          disabled={profileLoading || !profile}
        />

        <View style={[styles.card, styles.cardSpaced]}>
          <Text style={styles.cardTitle}>Обліковий запис</Text>
          <InfoRow icon="mail-outline" label="Email" value={user.email} />
          <InfoRow icon="finger-print-outline" label="UID" value={user.uid} mono />
          <InfoRow icon="document-text-outline" label="Документ Firestore" value={`users/${user.uid}`} mono last />
        </View>

        <AppButton title="Вийти" icon="log-out-outline" variant="outline" onPress={onLogout} />

        <View style={styles.dangerZone}>
          <View style={styles.dangerHeader}>
            <Ionicons name="warning-outline" size={18} color={colors.danger} />
            <Text style={styles.dangerTitle}>Небезпечна зона</Text>
          </View>
          <Text style={styles.dangerText}>Видалення акаунта також видаляє документ профілю з колекції users.</Text>
          <AppButton title="Видалити акаунт" icon="trash-outline" variant="dangerOutline" onPress={onDelete} />
        </View>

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
    paddingBottom: spacing.xl,
  },
  hero: {
    flexDirection: "row",
    alignItems: "center",
    padding: spacing.lg,
    marginBottom: spacing.lg,
    borderRadius: radius.lg,
    backgroundColor: colors.primary,
  },
  avatar: {
    width: 60,
    height: 60,
    alignItems: "center",
    justifyContent: "center",
    marginRight: spacing.md,
    borderRadius: radius.pill,
    backgroundColor: "rgba(255,255,255,0.2)",
  },
  initials: {
    fontSize: 22,
    fontWeight: "800",
    color: "#FFFFFF",
  },
  heroTexts: {
    flex: 1,
  },
  name: {
    fontSize: 20,
    fontWeight: "800",
    color: "#FFFFFF",
  },
  email: {
    marginTop: 2,
    fontSize: 14,
    color: "rgba(255,255,255,0.85)",
  },
  card: {
    paddingHorizontal: spacing.lg,
    paddingTop: spacing.md,
    paddingBottom: spacing.xs,
    marginBottom: spacing.md,
    borderRadius: radius.md,
    borderWidth: 1,
    borderColor: colors.border,
    backgroundColor: colors.card,
  },
  cardSpaced: {
    marginTop: spacing.xl,
  },
  cardHeader: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
  },
  cardTitle: {
    fontSize: 13,
    fontWeight: "700",
    color: colors.textMuted,
    textTransform: "uppercase",
    letterSpacing: 0.5,
  },
  dangerZone: {
    marginTop: spacing.xl,
    padding: spacing.lg,
    borderRadius: radius.md,
    borderWidth: 1,
    borderColor: "#F5C2C2",
    backgroundColor: "#FFF8F8",
  },
  dangerHeader: {
    flexDirection: "row",
    alignItems: "center",
    gap: spacing.xs + 2,
  },
  dangerTitle: {
    fontSize: 15,
    fontWeight: "700",
    color: colors.danger,
  },
  dangerText: {
    marginTop: spacing.xs,
    marginBottom: spacing.md,
    fontSize: 14,
    lineHeight: 20,
    color: colors.textMuted,
  },
  footer: {
    marginTop: spacing.xl,
    textAlign: "center",
    fontSize: 12,
    color: colors.textMuted,
  },
});
