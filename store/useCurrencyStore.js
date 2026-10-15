// store/useCurrencyStore.js
// Display currency only — all prices are stored and charged in ZAR.
import { create } from "zustand";
import { persist } from "zustand/middleware";

export const CURRENCIES = [
  { code: "ZAR", label: "South African Rand", symbol: "R", locale: "en-ZA" },
  { code: "USD", label: "US Dollar", symbol: "$", locale: "en-US" },
  { code: "EUR", label: "Euro", symbol: "€", locale: "en-IE" },
  { code: "GBP", label: "British Pound", symbol: "£", locale: "en-GB" },
];

export const useCurrencyStore = create(
  persist(
    (set) => ({
      currency: "ZAR",
      rates: { ZAR: 1 },
      setCurrency: (currency) => set({ currency }),
      setRates: (rates) => set({ rates }),
    }),
    {
      name: "currency-storage",
      // Rehydrated manually after mount (see CurrencyLoader) so the first
      // client render matches the server-rendered ZAR prices.
      skipHydration: true,
    }
  )
);

export function formatMoney(amountZAR, currency, rates) {
  const info = CURRENCIES.find((c) => c.code === currency);
  const rate = rates?.[currency];
  // no rate yet → show the real ZAR price rather than a wrong number
  const code = info && rate ? currency : "ZAR";
  const meta = CURRENCIES.find((c) => c.code === code);
  const value = (amountZAR || 0) * (code === "ZAR" ? 1 : rate);
  return new Intl.NumberFormat(meta.locale, { style: "currency", currency: code }).format(value);
}
