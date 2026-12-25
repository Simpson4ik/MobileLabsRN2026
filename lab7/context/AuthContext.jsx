import { createContext, useContext, useEffect, useState } from "react";

import { supabase } from "@/lib/supabase";

const AuthContext = createContext(null);

export function AuthProvider({ children }) {
  const [session, setSession] = useState(null);
  const [initializing, setInitializing] = useState(true);

  useEffect(() => {
    // Перша подія INITIAL_SESSION приходить після читання сесії з localStorage
    const { data } = supabase.auth.onAuthStateChange((_event, nextSession) => {
      setSession(nextSession);
      setInitializing(false);
    });
    return () => data.subscription.unsubscribe();
  }, []);

  // Методи повертають { data, error }: помилку перевіряє і показує екран
  const value = {
    session,
    user: session?.user ?? null,
    initializing,
    // username з options.data потрапляє в raw_user_meta_data, звідки його бере тригер
    signUp: ({ username, email, password }) =>
      supabase.auth.signUp({
        email: email.trim(),
        password,
        options: { data: { username: username.trim() } },
      }),
    signIn: ({ email, password }) => supabase.auth.signInWithPassword({ email: email.trim(), password }),
    signOut: () => supabase.auth.signOut(),
    changePassword: (password) => supabase.auth.updateUser({ password }),
  };

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export function useAuth() {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error("useAuth must be used inside AuthProvider");
  }
  return context;
}
