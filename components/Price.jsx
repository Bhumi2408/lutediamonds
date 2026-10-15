"use client";

// Shows a ZAR amount in the visitor's chosen display currency.
import { useCurrencyStore, formatMoney } from "@/store/useCurrencyStore";

export default function Price({ amount, className = "" }) {
  const currency = useCurrencyStore((s) => s.currency);
  const rates = useCurrencyStore((s) => s.rates);

  return (
    <span className={`notranslate ${className}`} translate="no">
      {formatMoney(amount, currency, rates)}
    </span>
  );
}

/* Shown only when a non-ZAR currency is selected. */
export function CurrencyNote({ className = "" }) {
  const currency = useCurrencyStore((s) => s.currency);
  const rates = useCurrencyStore((s) => s.rates);
  if (currency === "ZAR" || !rates[currency]) return null;

  return (
    <p className={className}>
      Prices in {currency} are approximate. Payment is charged in South African Rand (ZAR).
    </p>
  );
}

/* Checkout: the charge is always ZAR; show an estimate in the chosen currency. */
export function ZarChargeNote({ total, className = "" }) {
  const currency = useCurrencyStore((s) => s.currency);
  const rates = useCurrencyStore((s) => s.rates);
  const showEstimate = currency !== "ZAR" && rates[currency];

  return (
    <p className={className}>
      Payment is processed in South African Rand (ZAR).
      {showEstimate && (
        <>
          {" "}
          Approx.{" "}
          <span className="notranslate font-medium" translate="no">
            {formatMoney(total, currency, rates)}
          </span>{" "}
          at today&apos;s rate — your bank sets the final conversion.
        </>
      )}
    </p>
  );
}
