import { Link } from "expo-router";
import { useRef, useState } from "react";
import { StyleSheet, Text, View } from "react-native";

import { AppButton } from "@/components/AppButton";
import { AuthHeader } from "@/components/AuthHeader";
import { FormField } from "@/components/FormField";
import { FormScreen } from "@/components/FormScreen";
import { Notice } from "@/components/Notice";
import { colors, spacing } from "@/constants/theme";
import { useAuth } from "@/context/AuthContext";
import { getErrorMessage } from "@/utils/supabaseErrors";
import {
  hasErrors,
  MIN_PASSWORD_LENGTH,
  validateEmail,
  validatePassword,
  validateUsername,
} from "@/utils/validation";

export default function RegisterScreen() {
  const { signUp } = useAuth();
  const emailRef = useRef(null);
  const passwordRef = useRef(null);
  const confirmRef = useRef(null);

  const [username, setUsername] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [confirm, setConfirm] = useState("");
  const [errors, setErrors] = useState({});
  const [serverError, setServerError] = useState("");
  const [info, setInfo] = useState("");
  const [loading, setLoading] = useState(false);

  const onSubmit = async () => {
    const nextErrors = {
      username: validateUsername(username),
      email: validateEmail(email),
      password: validatePassword(password),
      confirm: confirm === password ? null : "Паролі не збігаються",
    };
    setErrors(nextErrors);
    setServerError("");
    setInfo("");
    if (hasErrors(nextErrors)) return;

    setLoading(true);
    const { data, error } = await signUp({ username, email, password });
    if (error) {
      setServerError(getErrorMessage(error));
      setLoading(false);
    } else if (!data.session) {
      // Так буває, якщо в проєкті не вимкнено Confirm email
      setInfo("Акаунт створено. Підтвердьте пошту за посиланням з листа й увійдіть.");
      setLoading(false);
    }
  };

  return (
    <FormScreen edges={["bottom", "left", "right"]}>
      <AuthHeader icon="person-add" title="Реєстрація" subtitle="Створіть акаунт покупця" />

      <Notice type="error" message={serverError} />
      <Notice type="info" message={info} />

      <FormField
        label="Ім'я"
        icon="person-outline"
        placeholder="Наприклад, Олександр"
        value={username}
        onChangeText={setUsername}
        error={errors.username}
        autoCapitalize="words"
        autoComplete="name"
        maxLength={50}
        returnKeyType="next"
        onSubmitEditing={() => emailRef.current?.focus()}
      />
      <FormField
        ref={emailRef}
        label="Email"
        icon="mail-outline"
        placeholder="name@example.com"
        value={email}
        onChangeText={setEmail}
        error={errors.email}
        autoCapitalize="none"
        autoComplete="email"
        keyboardType="email-address"
        returnKeyType="next"
        onSubmitEditing={() => passwordRef.current?.focus()}
      />
      <FormField
        ref={passwordRef}
        label="Пароль"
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
        onSubmitEditing={onSubmit}
      />

      <AppButton
        title="Зареєструватися"
        icon="person-add-outline"
        onPress={onSubmit}
        loading={loading}
        style={styles.submit}
      />

      <View style={styles.footerRow}>
        <Text style={styles.footerText}>Вже маєте акаунт? </Text>
        <Link href="/login" dismissTo style={styles.link}>
          Увійти
        </Link>
      </View>
    </FormScreen>
  );
}

const styles = StyleSheet.create({
  submit: {
    marginTop: spacing.sm,
  },
  footerRow: {
    flexDirection: "row",
    justifyContent: "center",
    marginTop: spacing.xl,
  },
  footerText: {
    fontSize: 15,
    color: colors.textMuted,
  },
  link: {
    fontSize: 15,
    fontWeight: "700",
    color: colors.primary,
  },
});
