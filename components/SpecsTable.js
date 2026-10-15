const iconProps = {
  viewBox: "0 0 24 24",
  fill: "none",
  stroke: "currentColor",
  strokeWidth: 1.4,
  strokeLinecap: "round",
  strokeLinejoin: "round",
  "aria-hidden": true,
};

const GemIcon = (p) => (
  <svg {...iconProps} {...p}>
    <path d="M6.5 4h11L21 9l-9 11L3 9z" />
    <path d="M3 9h18M9.5 4 8 9l4 11 4-11-1.5-5" />
  </svg>
);
const SparkIcon = (p) => (
  <svg {...iconProps} {...p}>
    <path d="M12 3v4M12 17v4M3 12h4M17 12h4M6 6l2.5 2.5M15.5 15.5 18 18M6 18l2.5-2.5M15.5 8.5 18 6" />
  </svg>
);
const RingIcon = (p) => (
  <svg {...iconProps} {...p}>
    <circle cx="12" cy="14" r="6.5" />
    <path d="m9.5 4 2.5 3.5L14.5 4z" />
  </svg>
);
const ScaleIcon = (p) => (
  <svg {...iconProps} {...p}>
    <path d="M12 4v16M7 20h10M5 8h14M5 8l-2.5 6a2.5 2.5 0 0 0 5 0zM19 8l-2.5 6a2.5 2.5 0 0 0 5 0z" />
  </svg>
);
const RulerIcon = (p) => (
  <svg {...iconProps} {...p}>
    <rect x="3" y="8" width="18" height="8" rx="1.5" />
    <path d="M7 8v3M11 8v3M15 8v3M19 8v3" />
  </svg>
);
const BadgeIcon = (p) => (
  <svg {...iconProps} {...p}>
    <circle cx="12" cy="9.5" r="5.5" />
    <path d="m9 14.5-1.5 6 4.5-2.5 4.5 2.5-1.5-6" />
  </svg>
);

const SPECS = [
  { key: "centerStone", label: "Center Stone", Icon: GemIcon },
  { key: "accentStones", label: "Accent Stones", Icon: SparkIcon },
  { key: "metal", label: "Metal", Icon: RingIcon },
  { key: "totalCarats", label: "Total Carats", Icon: GemIcon },
  { key: "totalWeight", label: "Total Weight", Icon: ScaleIcon },
  { key: "size", label: "Size", Icon: RulerIcon },
  { key: "certificate", label: "Certificate", Icon: BadgeIcon },
];

export default function SpecsTable({ specs }) {
  const rows = SPECS.filter(({ key }) => String(specs?.[key] || "").trim());
  if (!rows.length) return null;

  return (
    <dl className="grid grid-cols-1 gap-px overflow-hidden rounded-2xl border border-black/[0.08] bg-black/[0.08] sm:grid-cols-2">
      {rows.map(({ key, label, Icon }, i) => {
        // last tile spans both columns when the count is odd
        const wide = rows.length % 2 === 1 && i === rows.length - 1;
        return (
          <div
            key={key}
            className={`flex items-start gap-3.5 bg-white px-4 py-4 sm:px-5 ${wide ? "sm:col-span-2" : ""}`}
          >
            <span className="mt-0.5 flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-[#FAF6EC] text-[#BF9A3A]">
              <Icon className="h-[18px] w-[18px]" />
            </span>
            <div className="min-w-0">
              <dt className="text-[11px] font-semibold uppercase tracking-[0.14em] text-[#9A9A9A]">
                {label}
              </dt>
              <dd className="mt-1 break-words text-[14.5px] font-medium leading-snug text-[#141414]">
                {specs[key]}
              </dd>
            </div>
          </div>
        );
      })}
    </dl>
  );
}
