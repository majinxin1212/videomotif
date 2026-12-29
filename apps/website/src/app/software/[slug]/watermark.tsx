import type { SoftwareEditor } from "@/data/software";
type Watermark = SoftwareEditor["watermark"];
export function watermarkLabel(value: Watermark) {
  return {
    "Not verified": "Watermark not verified",
    None: "No watermark",
    "No logo in MP4 encoder": "No logo in MP4 encoder",
    "None in sample": "No watermark in sample",
    Conditional: "Conditional watermark",
    "Always on free": "Watermark on free",
    "Trial only": "Trial watermark",
  }[value];
}
export function Status({ value }: { value: Watermark }) {
  if (value === "Not verified") return null;
  const color =
    value === "None"
      ? "border-success/20 bg-success-container text-success-text"
      : value === "Always on free"
        ? "border-danger/20 bg-danger-container text-danger-text"
        : "border-warning/20 bg-warning-container text-warning-text";
  return (
    <span className={`rounded-full border px-2.5 py-0.5 ${color}`}>
      {watermarkLabel(value)}
    </span>
  );
}
