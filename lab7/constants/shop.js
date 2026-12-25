import { colors } from "@/constants/theme";

export const PAGE_SIZE = 10;
export const MAX_QUANTITY = 99;

// Ключі збігаються з обмеженням check у таблиці products
export const CATEGORIES = [
  { key: "smartphones", label: "Смартфони" },
  { key: "laptops", label: "Ноутбуки" },
  { key: "tablets", label: "Планшети" },
  { key: "audio", label: "Аудіо" },
  { key: "watches", label: "Годинники" },
  { key: "accessories", label: "Аксесуари" },
];

export const SORT_OPTIONS = [
  { key: "newest", label: "Спочатку нові", column: "created_at", ascending: false },
  { key: "price_asc", label: "Від дешевих", column: "price", ascending: true },
  { key: "price_desc", label: "Від дорогих", column: "price", ascending: false },
];

export const DEFAULT_FILTERS = {
  categories: [],
  priceFrom: "",
  priceTo: "",
  inStockOnly: false,
  sort: "newest",
};

// Ключі збігаються з обмеженням check у таблиці orders
export const ORDER_STATUSES = {
  new: { label: "Нове", color: colors.primary, bg: colors.primarySoft },
  confirmed: { label: "Підтверджено", color: "#1864AB", bg: "#E7F2FB" },
  shipped: { label: "Відправлено", color: colors.accent, bg: colors.accentSoft },
  done: { label: "Виконано", color: colors.success, bg: colors.successSoft },
  cancelled: { label: "Скасовано", color: colors.danger, bg: colors.dangerSoft },
};

export function getCategoryLabel(key) {
  return CATEGORIES.find((category) => category.key === key)?.label ?? key;
}
