import { supabase } from "@/lib/supabase";

// user_id не передаємо: його підставляє база (default auth.uid())
export function createOrder({ items, total, phone, address }) {
  return supabase.from("orders").insert({ items, total, phone, address }).select("id").single();
}

// Фільтра за користувачем немає навмисно: чужі рядки відкидає політика RLS
export function fetchOrders() {
  return supabase
    .from("orders")
    .select("id, items, total, phone, address, status, created_at")
    .order("created_at", { ascending: false });
}
