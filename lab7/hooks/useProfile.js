import { useFocusEffect } from "expo-router";
import { useCallback, useState } from "react";

import { useAuth } from "@/context/AuthContext";
import { fetchProfile } from "@/services/profile";

export function useProfile() {
  const { user } = useAuth();
  const userId = user?.id;
  const [profile, setProfile] = useState(null);
  const [error, setError] = useState(null);

  const reload = useCallback(async () => {
    if (!userId) return;
    const result = await fetchProfile(userId);
    setError(result.error);
    if (!result.error) setProfile(result.data);
  }, [userId]);

  // Після редагування на іншому екрані профіль перечитується під час повернення
  useFocusEffect(
    useCallback(() => {
      reload();
    }, [reload]),
  );

  return { profile, error, loading: !profile && !error, reload };
}
