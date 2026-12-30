import { watermarkPill } from "@/components/directory/software-card";
import type { WatermarkStatus } from "@/data/software";

export function watermarkLabel(value: WatermarkStatus) {
  if (value === "Not applicable") return "Not applicable";
  if (value === "Not verified") return "Watermark not verified";
  return watermarkPill(value).label;
}

export function Status({ value }: { value: WatermarkStatus }) {
  const { label, styles } = watermarkPill(value);
  if (!label) return null;
  return (
    <span className={`rounded-full px-2.5 py-0.5 ${styles}`}>
      {label}
    </span>
  );
}
