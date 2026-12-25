import { PAGE_SIZE, SORT_OPTIONS } from "@/constants/shop";
import { supabase } from "@/lib/supabase";

// Символи % і _ у LIKE — шаблони, тому в тексті користувача їх екрануємо
function escapeLike(text) {
  return text.replace(/[\\%_]/g, "\\$&");
}

export function fetchProducts({ search, categories, priceFrom, priceTo, inStockOnly, sort }, from) {
  let query = supabase
    .from("products")
    .select("id, title, price, category, image_url, in_stock", { count: "exact" });

  if (search) query = query.ilike("title", `%${escapeLike(search)}%`);
  if (categories.length > 0) query = query.in("category", categories);
  if (priceFrom !== "") query = query.gte("price", Number(priceFrom));
  if (priceTo !== "") query = query.lte("price", Number(priceTo));
  if (inStockOnly) query = query.eq("in_stock", true);

  const { column, ascending } = SORT_OPTIONS.find((option) => option.key === sort) ?? SORT_OPTIONS[0];

  // Другий order() за id: без нього товари з однаковою ціною могли б повторитися на різних сторінках
  return query
    .order(column, { ascending })
    .order("id", { ascending: false })
    .range(from, from + PAGE_SIZE - 1);
}

export function fetchProduct(id) {
  return supabase.from("products").select("*").eq("id", id).single();
}
