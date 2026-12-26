import Link from "next/link";
import { ArrowLeft, ClipboardCheck } from "lucide-react";
import { AccountFrame, control, panel } from "@/components/account/frame";

export default function ReviewNotFound() {
  return (
    <AccountFrame
      section="review"
      title="Review unavailable"
      mobileTitle="Unavailable"
    >
      <div
        className={
          panel + " flex flex-col items-center gap-4 px-5 py-14 text-center"
        }
      >
        <ClipboardCheck aria-hidden className="text-ink-2" size={32} />
        <p className="max-w-md leading-6 text-ink-2">
          Check the link and make sure you’re signed in with a reviewer account.
        </p>
        <Link href="/submissions" prefetch={false} className={control}>
          <ArrowLeft size={16} aria-hidden />
          My submissions
        </Link>
      </div>
    </AccountFrame>
  );
}
