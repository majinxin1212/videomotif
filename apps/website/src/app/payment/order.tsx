import { AccountFrame } from "@/components/account/frame";
import { PlanProduct, StatusBadge } from "@/components/account/product";
export { control, panel } from "@/components/account/frame";
export { dateText } from "@/components/account/product";
import type { ReactNode } from "react";
import {
  CheckCircle2,
  CircleDashed,
  CircleX,
  Clock3,
  FileClock,
  History,
  RotateCcw,
  ShieldAlert,
  TimerOff,
} from "lucide-react";
import { orderProduct } from "@/lib/payments/order-view";
import type { PaymentSku } from "@/lib/payments/types";
import { closingLabels, type paymentStatus } from "@/lib/payments/status";

export { paymentStatus } from "@/lib/payments/status";

type Status = ReturnType<typeof paymentStatus>;
const waiting = "bg-warning-container text-warning-text";
const neutral = "bg-secondary-active text-ink-2";
const refund = "bg-sky-50 text-sky-800 dark:bg-sky-400/10 dark:text-sky-300";
const statuses = {
  paid: ["Paid", CheckCircle2, "bg-success-container text-success-text"],
  pending: ["Awaiting payment", Clock3, waiting],
  confirming: ["Confirming payment", FileClock, waiting],
  withdrawing: [closingLabels.withdrawing, FileClock, waiting],
  canceling: [closingLabels.canceling, FileClock, waiting],
  switching: [closingLabels.switching, FileClock, waiting],
  review: ["Under review", ShieldAlert, waiting],
  expired: ["Expired", TimerOff, neutral],
  canceled: ["Canceled", CircleX, neutral],
  refunded: ["Refunded", RotateCcw, refund],
  partially_refunded: ["Partially refunded", History, refund],
  unknown: ["Unconfirmed", CircleDashed, neutral],
} as const;

export function Badge({ status }: { status: Status }) {
  const [label, Icon, color] = statuses[status];
  return <StatusBadge label={label} icon={Icon} color={color} />;
}

export function money(cents: number, currency: string) {
  return new Intl.NumberFormat("en-US", { style: "currency", currency }).format(
    cents / 100,
  );
}
export function Product({
  sku,
  item,
  large = false,
}: {
  sku: PaymentSku;
  item: string;
  large?: boolean;
}) {
  return <PlanProduct {...orderProduct(sku, item)} sku={sku} large={large} />;
}

export function OrderFrame({
  back,
  title,
  status,
  reference,
  children,
}: {
  back?: string;
  title: string;
  status?: Status;
  reference?: string;
  children: ReactNode;
}) {
  return (
    <AccountFrame
      section="orders"
      title={title}
      reference={reference}
      back={back}
      badge={status && <Badge status={status} />}
    >
      {children}
    </AccountFrame>
  );
}
