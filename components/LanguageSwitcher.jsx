"use client";

// Custom dropdown on top of Google Translate. The whole site (database
// content included) gets translated; the choice is kept in the `googtrans`
// cookie so the language persists across pages.
import { useEffect, useRef, useState, useSyncExternalStore } from "react";

export const LANGUAGES = [
  { code: "en", label: "English", short: "EN" },
  { code: "de", label: "German", short: "DE" },
  { code: "fr", label: "French", short: "FR" },
  { code: "it", label: "Italian", short: "IT" },
  { code: "tr", label: "Turkish", short: "TR" },
  { code: "es", label: "Spanish", short: "ES" },
];

const noopSubscribe = () => () => {};

function readLang() {
  const m = document.cookie.match(/(?:^|;\s*)googtrans=\/[^/]+\/([^;]+)/);
  return m ? decodeURIComponent(m[1]) : "en";
}

function writeLang(code) {
  const host = window.location.hostname;
  // set/clear on both the host and the parent domain — Google reads both
  const domains = ["", host.includes(".") ? `; domain=.${host.replace(/^www\./, "")}` : ""];
  for (const d of domains) {
    if (code === "en") {
      document.cookie = `googtrans=; expires=Thu, 01 Jan 1970 00:00:00 GMT; path=/${d}`;
    } else {
      document.cookie = `googtrans=/en/${code}; path=/${d}`;
    }
  }
}

/* render once in the Header — loads the script + hidden widget */
export function GoogleTranslateLoader() {
  useEffect(() => {
    if (window.__luteTranslateLoaded) return;
    window.__luteTranslateLoaded = true;

    // Google wraps text nodes in <font>; keep React from crashing when it
    // later tries to remove them
    const origRemove = Node.prototype.removeChild;
    Node.prototype.removeChild = function (child) {
      if (child.parentNode !== this) return child;
      return origRemove.call(this, child);
    };
    const origInsert = Node.prototype.insertBefore;
    Node.prototype.insertBefore = function (node, ref) {
      if (ref && ref.parentNode !== this) return origInsert.call(this, node, null);
      return origInsert.call(this, node, ref);
    };

    window.googleTranslateElementInit = () => {
      new window.google.translate.TranslateElement(
        {
          pageLanguage: "en",
          includedLanguages: LANGUAGES.map((l) => l.code).join(","),
          autoDisplay: false,
        },
        "google_translate_element"
      );
    };

    const s = document.createElement("script");
    s.src = "https://translate.google.com/translate_a/element.js?cb=googleTranslateElementInit";
    s.async = true;
    document.body.appendChild(s);
  }, []);

  return (
    <>
      <div id="google_translate_element" className="hidden" aria-hidden="true" />
      <style>{`
        body > .skiptranslate, .goog-te-banner-frame, iframe.skiptranslate,
        .VIpgJd-ZVi9od-ORHb-OEVmcd, #goog-gt-tt, .goog-te-balloon-frame,
        .VIpgJd-ZVi9od-aZ2wEe-wOHMyf, .VIpgJd-ZVi9od-aZ2wEe-OiiCO { display: none !important; }
        body { top: 0 !important; position: static !important; }
        .goog-text-highlight { background: none !important; box-shadow: none !important; }
      `}</style>
    </>
  );
}

const GlobeIcon = (p) => (
  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true" {...p}>
    <circle cx="12" cy="12" r="9" />
    <path d="M3 12h18M12 3c2.5 2.6 3.8 5.6 3.8 9s-1.3 6.4-3.8 9c-2.5-2.6-3.8-5.6-3.8-9S9.5 5.6 12 3z" />
  </svg>
);

export default function LanguageSwitcher({ compact = false, align = "right" }) {
  // always "en" on the server, from the cookie in the browser
  const lang = useSyncExternalStore(noopSubscribe, readLang, () => "en");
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

  function choose(code) {
    setOpen(false);
    if (code === lang) return;
    writeLang(code);
    window.location.reload();
  }

  const current = LANGUAGES.find((l) => l.code === lang) || LANGUAGES[0];

  return (
    <div ref={ref} className="notranslate relative" translate="no">
      <button
        type="button"
        onClick={() => setOpen((v) => !v)}
        aria-haspopup="listbox"
        aria-expanded={open}
        aria-label={`Language: ${current.label}`}
        className="flex items-center gap-1 text-[#1B1B1B] transition-colors hover:text-[#BF9A3A]"
      >
        <GlobeIcon className={compact ? "h-[22px] w-[22px]" : "h-[24px] w-[24px]"} />
        {!compact && <span className="text-[12px] font-semibold tracking-[0.05em]">{current.short}</span>}
      </button>

      {open && (
        <ul
          role="listbox"
          className={`absolute ${align === "left" ? "left-0" : "right-0"} top-full z-[60] mt-3 w-40 overflow-hidden rounded-xl border border-black/10 bg-white py-1.5 shadow-[0_18px_40px_-20px_rgba(0,0,0,0.35)]`}
        >
          {LANGUAGES.map((l) => (
            <li key={l.code}>
              <button
                type="button"
                role="option"
                aria-selected={l.code === lang}
                onClick={() => choose(l.code)}
                className={`flex w-full items-center justify-between px-4 py-2 text-left text-[14px] transition-colors hover:bg-[#FAF8F4] ${
                  l.code === lang ? "font-medium text-[#BF9A3A]" : "text-[#1B1B1B]"
                }`}
              >
                {l.label}
                <span className="text-[11px] text-[#9A9A9A]">{l.short}</span>
              </button>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
