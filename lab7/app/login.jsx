import { Link } from "expo-router";
import { useRef, useState } from "react";
import { StyleSheet, Text, View } from "react-native";

import { AppButton } from "@/components/AppButton";
import { AuthHeader } from "@/components/AuthHeader";
import { FormField } from "@/components/FormField";
import { FormScreen } from "@/components/FormScreen";
import { Notice } from "@/components/Notice";
import { colors, spacing, student } from "@/constants/theme";
import { useAuth } from "@/context/AuthContext";
import { getErrorMessage } from "@/utils/supabaseErrors";
import { hasErrors, validateEmail } from "@/utils/validation";

export default function LoginScreen() {
  const { signIn } = useAuth();
  const passwordRef = useRef(null);

  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [errors, setErrors] = useState({});
  const [serverError, setServerError] = useState("");
  const [loading, setLoading] = useState(false);

  const onSubmit = async () => {
    const nextErrors = {
      email: validateEmail(email),
      password: password ? null : "Введіть пароль",
    };
    setErrors(nextErrors);
    setServerError("");
    if (hasErrors(nextErrors)) return;

    setLoading(true);
    const { error } = await signIn({ email, password });
    // Після успіху магазин відкриє Stack.Protected у app/_layout.jsx
    if (error) {
      setServerError(getErrorMessage(error));
      setLoading(false);
    }
  };

  return (
    <FormScreen centered>
      <AuthHeader title="TechShop" subtitle="Увійдіть, щоб переглядати каталог і робити замовлення" />

      <Notice type="error" message={serverError} />

      <FormField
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
        placeholder="Ваш пароль"
        value={password}
        onChangeText={setPassword}
        error={errors.password}
        secure
        autoCapitalize="none"
        autoComplete="current-password"
        returnKeyType="done"
        onSubmitEditing={onSubmit}
      />

      <AppButton
        title="Увійти"
        icon="log-in-outline"
        onPress={onSubmit}
        loading={loading}
        style={styles.submit}
      />

      <View style={styles.footerRow}>
        <Text style={styles.footerText}>Немає акаунта? </Text>
        <Link href="/register" style={styles.link}>
          Зареєструватися
        </Link>
      </View>

      <Text style={styles.student}>
        {student.fullName}, {student.group}
      </Text>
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
  student: {
    marginTop: spacing.xl,
    textAlign: "center",
    fontSize: 12,
    color: colors.textMuted,
  },
});
