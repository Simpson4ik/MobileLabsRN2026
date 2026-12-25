import { router } from "expo-router";
import { useRef, useState } from "react";
import { Alert, StyleSheet } from "react-native";

import { AppButton } from "@/components/AppButton";
import { FormField } from "@/components/FormField";
import { FormScreen } from "@/components/FormScreen";
import { Notice } from "@/components/Notice";
import { spacing } from "@/constants/theme";
import { useAuth } from "@/context/AuthContext";
import { getErrorMessage } from "@/utils/supabaseErrors";
import { hasErrors, MIN_PASSWORD_LENGTH, validatePassword } from "@/utils/validation";

export default function ChangePasswordScreen() {
  const { changePassword } = useAuth();
  const confirmRef = useRef(null);
  const [password, setPassword] = useState("");
  const [confirm, setConfirm] = useState("");
  const [errors, setErrors] = useState({});
  const [serverError, setServerError] = useState("");
  const [saving, setSaving] = useState(false);

  const onSave = async () => {
    const nextErrors = {
      password: validatePassword(password),
      confirm: confirm === password ? null : "Паролі не збігаються",
    };
    setErrors(nextErrors);
    setServerError("");
    if (hasErrors(nextErrors)) return;

    setSaving(true);
    const { error } = await changePassword(password);
    if (error) {
      setServerError(getErrorMessage(error));
      setSaving(false);
      return;
    }
    router.back();
    Alert.alert("Пароль змінено", "Під час наступного входу використовуйте новий пароль.");
  };

  return (
    <FormScreen edges={["bottom", "left", "right"]}>
      <Notice type="error" message={serverError} />

      <FormField
        label="Новий пароль"
        icon="lock-closed-outline"
        placeholder="Придумайте пароль"
        value={password}
        onChangeText={setPassword}
        error={errors.password}
        hint={`Не менше ${MIN_PASSWORD_LENGTH} символів`}
        secure
        autoCapitalize="none"
        autoComplete="new-password"
        returnKeyType="next"
        onSubmitEditing={() => confirmRef.current?.focus()}
      />
      <FormField
        ref={confirmRef}
        label="Підтвердження пароля"
        icon="shield-checkmark-outline"
        placeholder="Повторіть пароль"
        value={confirm}
        onChangeText={setConfirm}
        error={errors.confirm}
        secure
        autoCapitalize="none"
        returnKeyType="done"
        onSubmitEditing={onSave}
      />

      <AppButton title="Змінити пароль" icon="key-outline" onPress={onSave} loading={saving} style={styles.button} />
    </FormScreen>
  );
}

const styles = StyleSheet.create({
  button: {
    marginTop: spacing.sm,
  },
});
