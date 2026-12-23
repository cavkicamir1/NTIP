const priceFormatter = new Intl.NumberFormat("bs-BA", {
  minimumFractionDigits: 2,
  maximumFractionDigits: 2,
});

const dateFormatter = new Intl.DateTimeFormat("bs-BA", {
  dateStyle: "medium",
  timeStyle: "short",
  timeZone: "Europe/Sarajevo",
});

const dayFormatter = new Intl.DateTimeFormat("bs-BA", {
  weekday: "short",
  day: "numeric",
  month: "numeric",
  timeZone: "Europe/Sarajevo",
});

/** 109.9 -> "109,90 KM" */
export function formatPrice(value: number) {
  return `${priceFormatter.format(value)} KM`;
}

/** ISO datum s API-ja -> "22. dec 2026. u 22:38" */
export function formatDate(iso: string) {
  return dateFormatter.format(new Date(iso));
}

/** "2026-12-23" (dan prognoze) -> npr. "sri, 23. 12." */
export function formatDay(date: string) {
  return dayFormatter.format(new Date(`${date}T12:00:00`));
}
