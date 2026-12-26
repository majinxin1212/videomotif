import assert from "node:assert/strict";
import test from "node:test";
import { closingLabels, paymentStatus } from "@/lib/payments/status";
import { submissionPresentation } from "@/lib/submissions/presentation";

const draft = (order, tier = "fastpass") =>
  submissionPresentation({ tier, status: "draft", orders: [order] });

test("a pending buyer instruction replaces payment prompts across order and submission views", () => {
  for (const [action, expected] of [
    ["withdraw", "withdrawing"],
    ["cancel", "canceling"],
    ["free", "switching"],
  ]) {
    const order = {
      sku: "submit:fastpass",
      status: "pending",
      closeAction: action,
    };
    const view = draft(order);
    assert.equal(view.status, expected);
    assert.equal(paymentStatus(order), expected);
    assert.equal(view.closeAction, action);
    assert.equal(view.paymentLabel, closingLabels[expected]);
    assert.equal(view.canSwitchToFree, false);
    assert.equal(draft(order, "free").upgradePending, false);
  }
});

test("an overdue sponsor withdrawal stays visible until reconciliation resolves it", () => {
  const order = {
    sku: "sponsor:1m",
    status: "pending",
    expires_at: "2025-01-01T00:00:00Z",
    closeAction: "withdraw",
  };
  assert.equal(
    draft(order, "sponsored").paymentLabel,
    closingLabels.withdrawing,
  );
  const expired = draft({ ...order, status: "expired" }, "sponsored");
  assert.equal(expired.closeAction, "withdraw");
  assert.equal(expired.status, "withdrawing");
  for (const status of ["paid", "canceled", "refunded"]) {
    const view = draft({ ...order, status }, "sponsored");
    assert.equal(view.status, status);
    assert.equal(view.closeAction, null);
  }
});
