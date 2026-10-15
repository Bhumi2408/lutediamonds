"use client";

import { useEffect, useRef, useState } from "react";
import { useCurrencyStore, CURRENCIES } from "@/store/useCurrencyStore";

/* render once in the Header — restores the saved currency and loads rates */
export function CurrencyLoader() {
  const setRates = useCurrencyStore((s) => s.setRates);

  useEffect(() => {
    useCurrencyStore.persist.rehydrate();
    fetch("/api/currency-rates")
      .then((r) => r.json())
      .then((d) => d?.rates && setRates(d.rates))
      .catch(() => {});
  }, [setRates]);

  return null;
}

export default function CurrencySwitcher({ compact = false, align = "right" }) {
  const currency = useCurrencyStore((s) => s.currency);
  const setCurrency = useCurrencyStore((s) => s.setCurrency);
  const [open, setOpen] = useState(false);
  const ref = useRef(null);

  useEffect(() => {
    if (!open) return;
    const onDown = (e) => {
      if (!ref.current?.contains(e.target)) setOpen(false);
    };
    document.addEventListener("mousedown", onDown);
    return () => document.removeEventListener("mousedown", onDown);
  }, [open]);

  const current = CURRENCIES.find((c) => c.code === currency) || CURRENCIES[0];

  return (
    <div ref={ref} className="notranslate relative" translate="no">
      <button
        type="button"
        onClick={() => setOpen((v) => !v)}
        aria-haspopup="listbox"
        aria-expanded={open}
        aria-label={`Currency: ${current.label}`}
        className="flex items-center gap-1 text-[#1B1B1B] transition-colors hover:text-[#BF9A3A]"
      >
        <span
          className={`flex items-center justify-center rounded-full border border-current font-semibold ${
            compact ? "h-[20px] w-[20px] text-[11px]" : "h-[22px] w-[22px] text-[12px]"
          }`}
        >
          {current.symbol}
        </span>
        {!compact && <span className="text-[12px] font-semibold tracking-[0.05em]">{current.code}</span>}
      </button>

      {open && (
        <ul
          role="listbox"
          className={`absolute ${align === "left" ? "left-0" : "right-0"} top-full z-[60] mt-3 w-52 overflow-hidden rounded-xl border border-black/10 bg-white py-1.5 shadow-[0_18px_40px_-20px_rgba(0,0,0,0.35)]`}
        >
          {CURRENCIES.map((c) => (
            <li key={c.code}>
              <button
                type="button"
                role="option"
                aria-selected={c.code === currency}
                onClick={() => {
                  setCurrency(c.code);
                  setOpen(false);
                }}
                className={`flex w-full items-center justify-between px-4 py-2 text-left text-[14px] transition-colors hover:bg-[#FAF8F4] ${
                  c.code === currency ? "font-medium text-[#BF9A3A]" : "text-[#1B1B1B]"
                }`}
              >
                <span>
                  {c.symbol} {c.code}
                </span>
                <span className="text-[11.5px] text-[#9A9A9A]">{c.label}</span>
              </button>
            </li>
          ))}
          <li className="mt-1 border-t border-black/[0.07] px-4 pb-1 pt-2 text-[11.5px] leading-snug text-[#8A8A8A]">
            Checkout is always charged in ZAR.
          </li>
        </ul>
      )}
    </div>
  );
}
