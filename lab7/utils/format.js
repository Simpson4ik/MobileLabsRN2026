export function formatPrice(value) {
  return `${Number(value).toLocaleString("uk-UA", { maximumFractionDigits: 2 })} ₴`;
}

export function formatDate(value) {
  return new Date(value).toLocaleString("uk-UA", {
    day: "2-digit",
    month: "2-digit",
    year: "numeric",
    hour: "2-digit",
    minute: "2-digit",
  });
}
