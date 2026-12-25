export const FIELD_CLASS =
  "mt-1 h-10 w-full rounded-lg border bg-elevated px-3 text-sm font-normal text-foreground transition-[border-color,box-shadow] duration-150 placeholder:text-muted-foreground focus:border-primary focus:ring-[3px] focus:ring-brand-500/15 focus:outline-none";

export const LABEL_CLASS =
  "block text-xs tracking-[0.2px] font-semibold text-foreground";

const planStyles = {
  neutral: {
    border: "border-[#e7e8ec]",
    opacity: 0.2,
    overlay:
      "linear-gradient(rgba(255,255,255,.9),rgba(247,247,248,.85),rgba(247,247,248,.95))",
    bar: "bg-[#e7e8ec]/80",
    badge: "border border-[#e7e8ec] bg-[#f7f7f8] text-[#3f4451]",
  },
  gold: {
    border: "border-[#fde68a] hover:border-[#fbbf24]",
    opacity: 0.35,
    overlay:
      "linear-gradient(rgba(255,255,255,.9),rgba(255,251,235,.8),rgba(254,243,199,.75))",
    bar: "bg-linear-to-r/srgb from-[#fcd34d]/80 to-[#fbbf24]/80",
    badge: "border border-[#fde68a] bg-[#fffbeb] text-[#92400e]",
  },
  peach: {
    border: "border-brand-200 hover:border-brand-500",
    opacity: 0.55,
    overlay:
      "linear-gradient(rgba(255,255,255,.85),rgba(255,246,237,.85),rgba(255,232,210,.9))",
    bar: "bg-linear-to-r/srgb from-brand-300 to-brand-400",
    badge: "border border-brand-200 bg-brand-100 text-brand-700",
  },
  orange: {
    border: "border-brand-300 hover:border-brand-500",
    opacity: 0.8,
    overlay:
      "linear-gradient(rgba(255,246,237,.85),rgba(255,232,210,.85),rgba(255,208,166,.9))",
    bar: "bg-linear-to-r/srgb from-brand-500 to-[#ff9138]",
    badge:
      "bg-linear-to-r/srgb from-brand-500 to-[#ff9138] text-white shadow-sm",
  },
};

export function PlanCard({
  tone,
  tag,
  name,
  price,
  note,
  active,
  onSelect,
}: {
  tone: keyof typeof planStyles;
  tag: string;
  name: string;
  price: string;
  note: string;
  active: boolean;
  onSelect: () => void;
}) {
  const t = planStyles[tone];
  return (
    <button
      aria-pressed={active}
      type="button"
      onClick={onSelect}
      className={`relative isolate flex min-h-[132px] flex-col justify-between gap-2.5 overflow-hidden rounded-3xl border bg-white p-3 pt-4 text-left text-[#101217] transition-shadow dark:brightness-90 ${active ? "border-brand-500 shadow-md ring-2 ring-brand-500/20" : t.border + " shadow-sm"}`}
    >
      <span
        aria-hidden
        className={`absolute inset-x-0 top-0 -z-10 h-1 ${t.bar}`}
      />
      <span
        aria-hidden
        className="absolute inset-0 -z-10 bg-[url('/submit-silk.jpg')] bg-cover bg-bottom"
        style={{ opacity: t.opacity }}
      />
      <span
        aria-hidden
        className="absolute inset-0 -z-10"
        style={{ backgroundImage: t.overlay }}
      />
      <span className="flex w-full flex-col gap-2">
        <span className="flex w-full items-center justify-between">
          <span
            className={`rounded-full px-1.5 py-0.5 font-mono text-[10px] leading-[15px] font-semibold uppercase tracking-wide ${t.badge}`}
          >
            {tag}
          </span>
          <span
            aria-hidden
            className={`size-3.5 rounded-full bg-white ${active ? "border-4 border-brand-500" : "border border-[#d3d6df]"}`}
          />
        </span>
        <span className="flex flex-col gap-0.5 text-sm font-semibold leading-[18px]">
          {name}
          <span
            className={`text-[22px] font-bold leading-tight tabular-nums ${tone === "orange" ? "text-brand-700" : ""}`}
          >
            {price}
          </span>
        </span>
      </span>
      <span
        className={`w-full pt-2 text-[13px] leading-5 ${tone === "orange" ? "border-brand-500/15 text-[#3e0500]" : "border-black/[0.06] text-[#3f4451]"}`}
      >
        {note}
      </span>
    </button>
  );
}
