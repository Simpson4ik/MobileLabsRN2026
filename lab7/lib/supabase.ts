import "expo-sqlite/localStorage/install";

import { createClient } from "@supabase/supabase-js";
import { AppState, Platform } from "react-native";

const supabaseUrl = process.env.EXPO_PUBLIC_SUPABASE_URL;
const supabasePublishableKey = process.env.EXPO_PUBLIC_SUPABASE_PUBLISHABLE_KEY;

export const isSupabaseConfigured = Boolean(supabaseUrl && supabasePublishableKey);

// Єдиний клієнт на весь застосунок. Без .env.local createClient() кинув би помилку,
// тому підставляємо заглушку, а _layout.jsx показує екран з підказкою.
export const supabase = createClient(
  supabaseUrl || "http://localhost",
  supabasePublishableKey || "not-configured",
  {
    auth: {
      storage: localStorage,
      autoRefreshToken: true,
      persistSession: true,
      detectSessionInUrl: false,
    },
    // Без автоповторів помилка з'являється одразу, а повторити запит можна кнопкою
    db: { retry: false },
  },
);

// Токен оновлюється лише поки застосунок на екрані
if (isSupabaseConfigured && Platform.OS !== "web") {
  AppState.addEventListener("change", (state) => {
    if (state === "active") {
      supabase.auth.startAutoRefresh();
    } else {
      supabase.auth.stopAutoRefresh();
    }
  });
}
