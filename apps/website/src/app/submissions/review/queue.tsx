export const queueHelp = {
  review: "",
  live: "Taking a submission offline removes its profile and ad. Refunds are handled in Waffo.",
  refund:
    "Review these payments in the payment provider dashboard. No refund is issued from this page.",
  eligibility:
    "These payments require verification. Check delivery and refund eligibility. No refund is issued from this page.",
};

export function TestNotice() {
  return (
    <p className="mt-3 text-[13px] leading-5 text-warning-text">
      Test payments only. Test approvals stay private. Approve shared free
      listings in production.
    </p>
  );
}
