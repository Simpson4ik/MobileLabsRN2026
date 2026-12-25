import { router } from "expo-router";
import { useRef, useState } from "react";
import { StyleSheet } from "react-native";

import { AppButton } from "@/components/AppButton";
import { EmptyState } from "@/components/EmptyState";
import { FormField } from "@/components/FormField";
import { FormScreen } from "@/components/FormScreen";
import { LoadingScreen } from "@/components/LoadingScreen";
import { Notice } from "@/components/Notice";
import { spacing } from "@/constants/theme";
import { useProfile } from "@/hooks/useProfile";
import { updateProfile } from "@/services/profile";
import { getErrorMessage } from "@/utils/supabaseErrors";
import { hasErrors, validatePhone, validateUsername } from "@/utils/validation";

function ProfileForm({ profile }) {
  const phoneRef = useRef(null);
  const [username, setUsername] = useState(profile.username);
  const [phone, setPhone] = useState(profile.phone ?? "");
  const [errors, setErrors] = useState({});
  const [serverError, setServerError] = useState("");
  const [saving, setSaving] = useState(false);

  const onSave = async () => {
    const nextErrors = {
      username: validateUsername(username),
      // У профілі телефон необов'язковий
      phone: phone.trim() ? validatePhone(phone) : null,
    };
    setErrors(nextErrors);
    setServerError("");
    if (hasErrors(nextErrors)) return;

    setSaving(true);
    const { error } = await updateProfile(profile.id, {
      username: username.trim(),
      phone: phone.trim() || null,
    });
    if (error) {
      setServerError(getErrorMessage(error));
      setSaving(false);
      return;
    }
    router.back();
  };

  return (
    <FormScreen edges={["bottom", "left", "right"]}>
      <Notice type="error" message={serverError} />

      <FormField
        label="Ім'я"
        icon="person-outline"
        placeholder="Ваше ім'я"
        value={username}
        onChangeText={setUsername}
        error={errors.username}
        autoCapitalize="words"
        maxLength={50}
        returnKeyType="next"
        onSubmitEditing={() => phoneRef.current?.focus()}
      />
      <FormField
        ref={phoneRef}
        label="Телефон"
        icon="call-outline"
        placeholder="+380XXXXXXXXX"
        value={phone}
        onChangeText={setPhone}
        error={errors.phone}
        hint="Підставляється під час оформлення замовлення"
        keyboardType="phone-pad"
        maxLength={20}
        returnKeyType="done"
        onSubmitEditing={onSave}
      />

      <AppButton title="Зберегти" icon="save-outline" onPress={onSave} loading={saving} style={styles.button} />
      <AppButton title="Скасувати" variant="outline" onPress={() => router.back()} style={styles.button} />
    </FormScreen>
  );
}

export default function EditProfileScreen() {
  const { profile, error, reload } = useProfile();

  if (profile) {
    return <ProfileForm profile={profile} />;
  }
  if (error) {
    return (
      <EmptyState
        icon="alert-circle-outline"
        title="Не вдалося завантажити профіль"
        text={getErrorMessage(error)}
        actionTitle="Спробувати ще раз"
        onAction={reload}
      />
    );
  }
  return <LoadingScreen />;
}

const styles = StyleSheet.create({
  button: {
    marginTop: spacing.sm,
  },
});
