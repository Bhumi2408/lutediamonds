// app/api/currency-rates/route.js
// ZAR-based exchange rates for display only. Checkout is always charged in ZAR.
import { NextResponse } from "next/server";

const TTL_MS = 12 * 60 * 60 * 1000; // refresh twice a day
const CURRENCIES = ["USD", "EUR", "GBP"];

// Used only if the rates API is unreachable and nothing is cached yet.
const FALLBACK = { ZAR: 1, USD: 0.055, EUR: 0.05, GBP: 0.043 };

let cache = null; // { rates, updatedAt, fetchedAt }

async function loadRates() {
  if (cache && Date.now() - cache.fetchedAt < TTL_MS) return cache;

  try {
    const res = await fetch("https://open.er-api.com/v6/latest/ZAR", { cache: "no-store" });
    const data = await res.json();
    if (data?.result !== "success") throw new Error("Bad rates response");

    const rates = { ZAR: 1 };
    for (const c of CURRENCIES) {
      if (typeof data.rates?.[c] !== "number") throw new Error(`Missing ${c} rate`);
      rates[c] = data.rates[c];
    }
    cache = {
      rates,
      updatedAt: data.time_last_update_utc || new Date().toUTCString(),
      fetchedAt: Date.now(),
    };
  } catch (err) {
    console.error("Currency rates fetch failed:", err.message);
    // keep serving stale rates if we have them; retry in 10 minutes
    cache = cache
      ? { ...cache, fetchedAt: Date.now() - TTL_MS + 10 * 60 * 1000 }
      : { rates: FALLBACK, updatedAt: null, fetchedAt: Date.now() - TTL_MS + 10 * 60 * 1000 };
  }
  return cache;
}

export async function GET() {
  const { rates, updatedAt } = await loadRates();
  return NextResponse.json(
    { base: "ZAR", rates, updatedAt },
    { headers: { "Cache-Control": "public, max-age=3600" } }
  );
}
