import assert from "node:assert/strict";
import test from "node:test";
import { createClient } from "@supabase/supabase-js";
import {
  verifiedEmail,
  loginDestination,
  orderDestination,
} from "@/lib/auth/identity";
import {
  orderHistory,
  pageNumber,
  readAccountOrder,
  pageSize,
} from "@/lib/payments/history";
import { detectWaffoMode } from "@/lib/payments/providers/waffo-config";
import { historyUrl, orderFilters } from "@/lib/payments/order-links";
import {
  orderProduct,
  paymentAmounts,
  paymentSummary,
} from "@/lib/payments/order-view";

const id = "11111111-1111-4111-8111-111111111111";
const orderNo = "VM-20261226-ABCDEF";
const email = "owner@example.com";

function database(rows, inspect) {
  return createClient("https://example.invalid", "test", {
    auth: { persistSession: false, autoRefreshToken: false },
    global: {
      fetch: async (input) => {
        const url = new URL(input);
        assert.equal(url.pathname, "/rest/v1/orders");
        assert.equal(url.searchParams.get("mode"), "eq." + detectWaffoMode());
        inspect(url.searchParams);
        return Response.json(rows);
      },
    },
  });
}

test("only the verified, non-anonymous Auth email identifies the buyer", () => {
  const account = {
    email: "Owner@Example.com",
    user_metadata: { email: "someone@example.com", email_verified: true },
  };
  assert.equal(verifiedEmail(null), null);
  assert.equal(verifiedEmail(account), null);
  account.email_confirmed_at = "2026-01-01T01:02:03Z";
  assert.equal(verifiedEmail(account), email);
  assert.equal(verifiedEmail({ ...account, is_anonymous: true }), null);
});

test("login only returns to local pages and normalized order links", () => {
  const destination = orderDestination(id, orderNo);
  assert.equal(destination, `/payment/success?id=${id}&orderNo=${orderNo}`);
  assert.equal(loginDestination(destination + "&other=1"), destination);
  assert.equal(loginDestination("/payment?page=2"), "/payment?page=2");
  for (const path of [
    "//example.com",
    "https://example.com",
    "/\\example.com",
    "/login",
    "/payment/success?id=oops",
    "/payment?page=-1",
    ["/submit"],
  ]) {
    assert.equal(loginDestination(path), "/payment");
  }
});

test("history paginates only the signed-in account, newest first", async () => {
  const rows = Array.from({ length: pageSize + 1 }, () => ({
    user_id: id,
  }));
  const db = database(rows, (params) => {
    assert.equal(params.get("user_id"), "eq." + id);
    assert.equal(params.get("offset"), String(pageSize));
    assert.equal(params.get("limit"), String(pageSize + 1));
    assert.equal(params.get("order"), "created_at.desc,id.desc");
  });
  const result = await orderHistory(db, id, 2);
  assert.equal(result.hasNext, true);
  assert.equal(result.orders.length, pageSize);
  assert.equal(pageNumber("2"), 2);
  for (const input of ["0", "-1", "1e9", undefined, ["5"]])
    assert.equal(pageNumber(input), 1);
});

test("detail requires the order pair and user ID, even if another account knows the link", async () => {
  const db = database([{ user_id: id, buyer_email: email, id }], (params) => {
    assert.equal(params.get("id"), "eq." + id);
    assert.equal(params.get("order_no"), "eq." + orderNo);
    assert.equal(params.get("user_id"), "eq.other");
  });
  assert.equal(await readAccountOrder(db, "other", id, orderNo), null);
  await assert.rejects(() => orderHistory(db, "", 1));
});

test("mailbox changes cannot broaden or remove access", async () => {
  const db = database(
    [
      { user_id: id, buyer_email: "old@example.com" },
      { user_id: "other", buyer_email: email },
    ],
    (params) => {
      assert.equal(params.get("user_id"), "eq." + id);
      assert.equal(params.has("buyer_email"), false);
    },
  );
  assert.equal((await orderHistory(db, id, 1)).orders.length, 1);
});

test("order search and pagination survive sign-in and the trip back from details", () => {
  const filters = orderFilters({ group: "listing", q: "  Film & Studio  " });
  const list = historyUrl(filters, 3);
  assert.equal(list, "/payment?group=listing&q=Film+%26+Studio&page=3");
  assert.equal(loginDestination(list + "&extra=1"), list);
  const link = orderDestination(id, orderNo, {
    filters,
    page: 3,
    returned: true,
  });
  assert.equal(loginDestination(link + "&extra=1"), link);
  const params = Object.fromEntries(
    new URL(link, "https://example.org").searchParams,
  );
  assert.equal(params.returned, "1");
  assert.equal(historyUrl(orderFilters(params), pageNumber(params.page)), list);
  assert.equal(
    historyUrl(orderFilters({ group: "invalid", q: ["repeat"] })),
    "/payment",
  );
  assert.equal(orderFilters({ q: "a".repeat(120) }).q.length, 80);
});

test("tool and order number search is scoped to the user, mode and selected product type", async () => {
  for (const [group, sku] of [
    ["listing", "submit"],
    ["sponsor", "sponsor"],
  ]) {
    const db = database([{ user_id: id }, { user_id: "other" }], (params) => {
      assert.equal(params.get("user_id"), "eq." + id);
      assert.equal(params.get("sku"), "like." + sku + ":%");
      assert.equal(
        params.get("or"),
        '(item_name.ilike."%Clip, \\"Pro\\" \\\\_50\\\\%%",order_no.ilike."%Clip, \\"Pro\\" \\\\_50\\\\%%")',
      );
    });
    const result = await orderHistory(db, id, 1, {
      group,
      q: 'Clip, "Pro" _50%',
    });
    assert.deepEqual(result.orders, [{ user_id: id }]);
  }
});

test("tool names retain punctuation and legacy orders fall back to a plan name", () => {
  assert.deepEqual(
    orderProduct(
      "submit:featured",
      "VideoMotif Featured Listing (30 Days) — Lens — Pro",
    ),
    {
      title: "Lens — Pro",
      subtitle: "Featured Listing · 30 Days",
    },
  );
  assert.deepEqual(orderProduct("sponsor:3m", null), {
    title: "Sponsor Slot · 3 Months",
    subtitle: "VideoMotif",
  });
});

test("order amounts distinguish the plan price from the charge and refund", () => {
  const price = (charged_cents, refunded_cents = 0) =>
    paymentAmounts({
      amount_cents: 24900,
      charged_cents,
      refunded_cents,
    });
  assert.deepEqual(price(null), {
    charged: null,
    refund: 0,
    total: 24900,
    label: "Order total",
  });
  assert.equal(price(20900).total, 20900);
  assert.equal(price(20900).label, "Amount paid");
  assert.deepEqual(price(20900, 5000), {
    charged: 20900,
    refund: 5000,
    total: 15900,
    label: "Net paid",
  });
  assert.equal(price(24900, 24900).total, 0);
});

test("summary only itemizes differences from the displayed total", () => {
  const summary = (charged_cents, refunded_cents = 0) =>
    paymentSummary({ amount_cents: 4900, charged_cents, refunded_cents });
  assert.deepEqual(summary(null).items, []);
  assert.deepEqual(summary(4900).items, []);
  const plan = { name: "Plan price", amount: 4900 };
  assert.deepEqual(summary(4100), {
    items: [plan],
    label: "Amount paid",
    total: 4100,
  });
  assert.deepEqual(summary(4100, 1200), {
    items: [
      plan,
      { name: "Charged", amount: 4100 },
      { name: "Refunded", amount: -1200 },
    ],
    label: "Net paid",
    total: 2900,
  });
  assert.deepEqual(summary(4900, 4900), {
    items: [plan, { name: "Refunded", amount: -4900 }],
    label: "Net paid",
    total: 0,
  });
});
