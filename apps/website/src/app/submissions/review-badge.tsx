import {
  BadgeCheck,
  CircleDashed,
  CircleX,
  Clock3,
  FilePenLine,
  FileSearch,
  MessageSquareText,
  Undo2,
  type LucideIcon,
} from "lucide-react";
import { StatusBadge } from "@/components/account/product";

const muted = "bg-secondary-active text-ink-2";
const stages: Record<string, [string, LucideIcon, string]> = {
  draft: ["Draft", FilePenLine, muted],
  pending: ["Pending review", Clock3, "bg-warning-container text-warning-text"],
  reviewing: [
    "In review",
    FileSearch,
    "bg-sky-50 text-sky-800 dark:bg-sky-400/10 dark:text-sky-300",
  ],
  changes_requested: [
    "Changes requested",
    MessageSquareText,
    "bg-brand-50 text-link dark:bg-brand-500/10",
  ],
  approved: ["Approved", BadgeCheck, "bg-success-container text-success-text"],
  rejected: ["Rejected", CircleX, "bg-danger-container text-danger-text"],
  withdrawn: ["Withdrawn", Undo2, muted],
};
export function ReviewBadge({ status }: { status: string }) {
  const [label, icon, color] = stages[status] ?? [
    "Unknown",
    CircleDashed,
    muted,
  ];
  return <StatusBadge label={label} icon={icon} color={color} />;
}
