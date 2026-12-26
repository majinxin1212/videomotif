import test from "node:test";
import assert from "node:assert/strict";
import { operate, workList, operationsPath } from "@/lib/payments/operations";
import { loginDestination } from "@/lib/auth/identity";
import { detectWaffoMode } from "@/lib/payments/providers/waffo-config";

const mode = detectWaffoMode();
const id = crypto.randomUUID();
const target = "order:" + id;
const staff = crypto.randomUUID();
function setup() {
  const detail = { target, order_id: id, revision: 2, stamp: "current" };
  const calls = [];
  let table;
  const db = {
    from(name) {
      table = name;
      calls.push(name);
      return this;
    },
    select() {
      return this;
    },
    eq(field, value) {
      if (field === "mode") assert.equal(value, mode);
      if (field === "target") assert.equal(value, detail.target);
      if (field === "user_id") this.user = value;
      return this;
    },
    maybeSingle() {
      return {
        data:
          table === "payment_operators"
            ? this.user === staff
              ? { user_id: staff }
              : null
            : detail,
      };
    },
    async rpc(name, body) {
      calls.push({ name, body });
      return { data: { outcome: "matched" } };
    },
  };
  const form = new FormData();
  for (const [k, v] of Object.entries({
    target,
    mode,
    revision: "2",
    stamp: "current",
    op: "check",
    reason: "Waffo case 104",
    amountCents: "1",
    snapshot: "untrusted",
    operator_id: "other",
  }))
    form.set(k, v);
  const adapter = {
    mode,
    id: "waffo",
    isConfigured: () => true,
    async lookupPayment(order) {
      assert.equal(order, id);
      calls.push("lookup");
      return { orderId: id, amountCents: 9900, mode };
    },
    async lookupCases() {
      return [];
    },
  };
  return { db, form, calls, adapter, detail };
}
test("operator privileges are independent and verified before selecting any work or calling Waffo", async () => {
  const { db, form, adapter, calls } = setup();
  assert.equal(loginDestination(operationsPath), operationsPath);
  assert.equal(await workList("reader", 1, "all", "", db), null);
  assert.equal(await operate("reader", form, db, adapter), "denied");
  assert.deepEqual(calls, ["payment_operators", "payment_operators"]);
});
test("stale, cross-mode and malformed requests never reach Waffo", async () => {
  for (const [field, value, reason] of [
    ["stamp", "old", "stale"],
    ["revision", "1", "stale"],
    ["mode", mode === "test" ? "prod" : "test", "invalid"],
    ["target", "order:invalid", "invalid"],
    ["op", "mark_paid", "invalid"],
    ["op", "note", "invalid"],
    ["op", "resolve", "invalid"],
    ["op", "reopen", "invalid"],
    ["reason", "   ", "invalid"],
  ]) {
    const { db, form, adapter, calls } = setup();
    form.set(field, value);
    assert.equal(await operate(staff, form, db, adapter), reason);
    assert.ok(
      !calls.includes("lookup") && calls.every((v) => typeof v === "string"),
    );
  }
});
test("only the server lookup supplies transaction data and operator identity", async () => {
  const { db, form, adapter, calls } = setup();
  assert.equal(await operate(staff, form, db, adapter), "matched");
  const { name, body } = calls.at(-1);
  assert.equal(name, "payment_operation");
  assert.equal(body.operator_id, staff);
  assert.equal(body.snapshot.amountCents, 9900);
  assert.equal(body.lookup_failed, false);
  assert.deepEqual(body.disputes, []);
});
test("lookup failures and case failures are distinguished from missing receipts", async () => {
  for (const fail of ["payment", "cases", "empty"]) {
    const { db, form, adapter, calls } = setup();
    if (fail === "payment")
      adapter.lookupPayment = async () => {
        throw Error("timeout");
      };
    if (fail === "cases")
      adapter.lookupCases = async () => {
        throw Error("timeout");
      };
    if (fail === "empty") adapter.lookupPayment = async () => null;
    await operate(staff, form, db, adapter);
    const body = calls.at(-1).body;
    assert.equal(body.lookup_failed, fail === "payment");
    assert.equal(body.disputes === null, fail === "cases");
    assert.equal(body.snapshot === null, fail !== "cases");
  }
});
test("retry uses the locked receipt and monotonic claim, never form data", async () => {
  const { db, form, adapter, detail } = setup();
  detail.target = "hook:" + crypto.randomUUID();
  form.set("target", detail.target);
  form.set("op", "retry");
  const event = {
    mode,
    provider: "waffo",
    kind: "ignored",
    rawEventType: "checkout.completed",
    eventId: "real",
  };
  let finished = false;
  db.rpc = async (name, body) => {
    if (name === "payment_operation")
      return { data: { outcome: "claimed", attempt: 9, event } };
    assert.equal(name, "finish_payment_hook");
    assert.equal(body.claim, 9);
    assert.equal(body.evt, event);
    finished = true;
    return { data: { updated: false } };
  };
  assert.equal(await operate(staff, form, db, adapter), "processed");
  assert.ok(finished);
});
