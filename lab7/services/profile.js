import { supabase } from "@/lib/supabase";

export function fetchProfile(userId) {
  return supabase.from("profiles").select("id, username, phone").eq("id", userId).single();
}

export function updateProfile(userId, { username, phone }) {
  return supabase
    .from("profiles")
    .update({ username, phone })
    .eq("id", userId)
    .select("id, username, phone")
    .single();
}
