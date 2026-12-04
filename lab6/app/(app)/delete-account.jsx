import { router } from "expo-router";
import { useState } from "react";
import { Alert, StyleSheet, Text, View } from "react-native";

import { AppButton } from "@/components/AppButton";
import { AuthHeader } from "@/components/AuthHeader";
import { FormField } from "@/components/FormField";
import { FormScreen } from "@/components/FormScreen";
import { Notice } from "@/components/Notice";
import { colors, radius, spacing } from "@/constants/theme";
import { useAuth } from "@/context/AuthContext";
import { getErrorMessage } from "@/utils/firebaseErrors";

const CONSEQUENCES = [
  "обліковий запис Firebase Authentication",
  "документ профілю у колекції users",
  "збережену сесію на цьому пристрої",
];

export default function DeleteAccountScreen() {
  const { user, deleteAccount } = useAuth();

  const [password, setPassword] = useState("");
  const [error, setError] = useState(null);
  const [serverError, setServerError] = useState("");
  const [deleting, setDeleting] = useState(false);

  const onDelete = async () => {
    setServerError("");
    if (!password) {
      setError("Введіть поточний пароль");
      return;
    }
    setError(null);

    setDeleting(true);
    try {
      await deleteAccount(password);
      // Після deleteUser спрацює onAuthStateChanged, а Redirect у (app)/_layout.jsx відкриє вхід
      Alert.alert("Акаунт видалено", "Обліковий запис і дані профілю успішно видалено.");
    } catch (err) {
      setServerError(getErrorMessage(err));
      setDeleting(false);
    }
  };

  return (
    <FormScreen edges={["bottom", "left", "right"]}>
      <AuthHeader icon="lock-closed" title="Підтвердіть пароль" subtitle={user?.email} />

      <View style={styles.box}>
        <Text style={styles.boxTitle}>Буде видалено:</Text>
        {CONSEQUENCES.map((item) => (
          <Text key={item} style={styles.boxItem}>
            • {item}
          </Text>
        ))}
      </View>

      <Notice type="error" message={serverError} />

      <FormField
        label="Поточний пароль"
        icon="key-outline"
        placeholder="Введіть пароль для повторного входу"
        value={password}
        onChangeText={setPassword}
        error={error}
        secure
        autoCapitalize="none"
        autoFocus
        returnKeyType="done"
        onSubmitEditing={onDelete}
      />

      <AppButton
        title="Видалити назавжди"
        icon="trash-outline"
        variant="danger"
        onPress={onDelete}
        loading={deleting}
        style={styles.button}
      />
      <AppButton
        title="Скасувати"
        variant="outline"
        onPress={() => router.back()}
        disabled={deleting}
        style={styles.button}
      />
    </FormScreen>
  );
}

const styles = StyleSheet.create({
  box: {
    padding: spacing.lg,
    marginBottom: spacing.lg,
    borderRadius: radius.md,
    backgroundColor: colors.dangerSoft,
  },
  boxTitle: {
    marginBottom: spacing.xs,
    fontSize: 15,
    fontWeight: "700",
    color: colors.danger,
  },
  boxItem: {
    fontSize: 14,
    lineHeight: 22,
    color: colors.text,
  },
  button: {
    marginTop: spacing.sm,
  },
});
