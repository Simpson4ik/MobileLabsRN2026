import { router } from "expo-router";
import { useState } from "react";
import { StyleSheet } from "react-native";

import { AppButton } from "@/components/AppButton";
import { AuthHeader } from "@/components/AuthHeader";
import { FormField } from "@/components/FormField";
import { FormScreen } from "@/components/FormScreen";
import { Notice } from "@/components/Notice";
import { spacing } from "@/constants/theme";
import { useAuth } from "@/context/AuthContext";
import { getErrorMessage } from "@/utils/firebaseErrors";
import { validateEmail } from "@/utils/validation";

export default function ForgotPasswordScreen() {
  const { resetPassword } = useAuth();

  const [email, setEmail] = useState("");
  const [error, setError] = useState(null);
  const [serverError, setServerError] = useState("");
  const [sentTo, setSentTo] = useState("");
  const [loading, setLoading] = useState(false);

  const onSubmit = async () => {
    const emailError = validateEmail(email);
    setError(emailError);
    setServerError("");
    if (emailError) return;

    setLoading(true);
    try {
      await resetPassword(email);
      setSentTo(email.trim());
    } catch (err) {
      setServerError(getErrorMessage(err));
    } finally {
      setLoading(false);
    }
  };

  return (
    <FormScreen edges={["bottom", "left", "right"]}>
      <AuthHeader
        icon="key"
        title="Відновлення пароля"
        subtitle="Введіть email акаунта — Firebase надішле лист із посиланням для створення нового пароля"
      />

      <Notice type="error" message={serverError} />
      <Notice
        type="success"
        message={
          sentTo
            ? `Якщо акаунт ${sentTo} існує, на нього надіслано лист для скидання пароля. Перевірте також папку «Спам».`
            : ""
        }
      />

      <FormField
        label="Email"
        icon="mail-outline"
        placeholder="name@example.com"
        value={email}
        onChangeText={setEmail}
        error={error}
        autoCapitalize="none"
        autoComplete="email"
        keyboardType="email-address"
        returnKeyType="send"
        onSubmitEditing={onSubmit}
      />

      <AppButton
        title={sentTo ? "Надіслати ще раз" : "Надіслати лист"}
        icon="paper-plane-outline"
        onPress={onSubmit}
        loading={loading}
        style={styles.button}
      />
      <AppButton title="Повернутися до входу" variant="outline" onPress={() => router.back()} style={styles.button} />
    </FormScreen>
  );
}

const styles = StyleSheet.create({
  button: {
    marginTop: spacing.sm,
  },
});
