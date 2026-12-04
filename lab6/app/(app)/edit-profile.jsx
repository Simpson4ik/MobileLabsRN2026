import { router } from "expo-router";
import { useRef, useState } from "react";
import { Alert, StyleSheet } from "react-native";

import { AppButton } from "@/components/AppButton";
import { FormField } from "@/components/FormField";
import { FormScreen } from "@/components/FormScreen";
import { Notice } from "@/components/Notice";
import { spacing } from "@/constants/theme";
import { useAuth } from "@/context/AuthContext";
import { getErrorMessage } from "@/utils/firebaseErrors";
import { hasErrors } from "@/utils/validation";

function validate({ name, age, city }) {
  const ageNumber = Number(age);
  return {
    name: !name.trim() ? "Введіть ім'я" : name.trim().length > 50 ? "Не більше 50 символів" : null,
    age: !age.trim()
      ? "Введіть вік"
      : !/^\d+$/.test(age.trim()) || ageNumber < 1 || ageNumber > 120
        ? "Вік — ціле число від 1 до 120"
        : null,
    city: !city.trim() ? "Введіть місто" : city.trim().length > 60 ? "Не більше 60 символів" : null,
  };
}

export default function EditProfileScreen() {
  const { user, profile, updateProfile } = useAuth();
  const ageRef = useRef(null);
  const cityRef = useRef(null);

  const [name, setName] = useState(profile?.name ?? "");
  const [age, setAge] = useState(profile?.age ? String(profile.age) : "");
  const [city, setCity] = useState(profile?.city ?? "");
  const [errors, setErrors] = useState({});
  const [serverError, setServerError] = useState("");
  const [saving, setSaving] = useState(false);

  const onSave = async () => {
    const nextErrors = validate({ name, age, city });
    setErrors(nextErrors);
    setServerError("");
    if (hasErrors(nextErrors)) return;

    setSaving(true);
    try {
      await updateProfile({ name: name.trim(), age: Number(age), city: city.trim() });
      Alert.alert("Збережено", "Профіль оновлено у Cloud Firestore.");
      router.back();
    } catch (error) {
      setServerError(getErrorMessage(error));
      setSaving(false);
    }
  };

  return (
    <FormScreen edges={["bottom", "left", "right"]}>
      <Notice type="info" message={`Документ: users/${user.uid}`} />
      <Notice type="error" message={serverError} />

      <FormField
        label="Ім'я"
        icon="person-outline"
        placeholder="Наприклад, Олександр"
        value={name}
        onChangeText={setName}
        error={errors.name}
        autoCapitalize="words"
        maxLength={50}
        returnKeyType="next"
        onSubmitEditing={() => ageRef.current?.focus()}
      />
      <FormField
        ref={ageRef}
        label="Вік"
        icon="calendar-outline"
        placeholder="Наприклад, 20"
        value={age}
        onChangeText={(text) => setAge(text.replace(/[^\d]/g, ""))}
        error={errors.age}
        keyboardType="number-pad"
        maxLength={3}
        returnKeyType="next"
        onSubmitEditing={() => cityRef.current?.focus()}
      />
      <FormField
        ref={cityRef}
        label="Місто"
        icon="location-outline"
        placeholder="Наприклад, Житомир"
        value={city}
        onChangeText={setCity}
        error={errors.city}
        autoCapitalize="words"
        maxLength={60}
        returnKeyType="done"
        onSubmitEditing={onSave}
      />

      <AppButton title="Зберегти" icon="save-outline" onPress={onSave} loading={saving} style={styles.button} />
      <AppButton title="Скасувати" variant="outline" onPress={() => router.back()} style={styles.button} />
    </FormScreen>
  );
}

const styles = StyleSheet.create({
  button: {
    marginTop: spacing.sm,
  },
});
