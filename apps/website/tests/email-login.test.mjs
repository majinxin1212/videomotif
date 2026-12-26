import assert from "node:assert/strict";
import test from "node:test";
import { emailSignIn } from "@/lib/auth/email-login";

const email = "buyer+qa@example.org";
const code = "012345";
const password = "  Test passphrase  ";
const user = { id: "buyer", email, email_confirmed_at: "2026-01-02T00:00:00Z" };
const verified = { data: { user, session: { user } }, error: null };
const failed = { data: {}, error: { status: 400, message: "private detail" } };

async function login(intent, fields = {}, responses = {}) {
  const form = new FormData();
  for (const [key, value] of Object.entries({ intent, email, ...fields }))
    form.set(key, value);

  const calls = [];
  const auth = {};
  for (const [method, response] of Object.entries({
    signInWithOtp: { data: { user: null, session: null }, error: null },
    verifyOtp: verified,
    signInWithPassword: verified,
    updateUser: { data: { user }, error: null },
    signOut: { error: null },
    ...responses,
  })) {
    auth[method] = async (args) => {
      calls.push([method, args]);
      return response;
    };
  }
  const result = await emailSignIn(auth, form);
  assert.doesNotMatch(
    JSON.stringify(result),
    /private detail|012345|Test passphrase/,
  );
  return { result, calls };
}

test("requesting a code normalizes the address without signing in", async () => {
  const { result, calls } = await login("send", {
    email: "  Buyer+QA@Example.org  ",
  });
  assert.equal(result.sent, email);
  assert.ok(!result.signedIn);
  assert.equal(calls.length, 1);
  assert.equal(calls[0][0], "signInWithOtp");
  assert.equal(calls[0][1].email, email);
});

test("invalid email, intent, code or password never consumes a code", async () => {
  for (const [intent, fields] of [
    ["send", { email: "missing-domain@" }],
    ["unknown", { code, password }],
    ["verify", { code: "12345" }],
    ["verify", { code: "1234567" }],
    ["verify", { code: "12345a" }],
    ["password", { password: "" }],
    ["set-password", { password, signedIn: "true" }],
    ["set-password", { code, password: "1234567" }],
  ]) {
    const { result, calls } = await login(intent, fields);
    assert.ok(result.error);
    assert.ok(!result.signedIn);
    assert.deepEqual(calls, []);
  }
});

test("email verification keeps leading zeroes and never sets a password", async () => {
  const { result, calls } = await login("verify", { code, password });
  assert.deepEqual(calls, [
    ["verifyOtp", { email, token: code, type: "email" }],
  ]);
  assert.equal(result.signedIn, true);
});

test("an invalid code or missing session cannot complete sign-in", async () => {
  for (const verifyOtp of [failed, { data: { user, session: null } }]) {
    const { result } = await login("verify", { code }, { verifyOtp });
    assert.ok(result.error);
    assert.ok(!result.signedIn);
  }
});

test("password sign-in uses the password verbatim and never registers on failure", async () => {
  for (const response of [verified, failed]) {
    const { result, calls } = await login(
      "password",
      { password },
      {
        signInWithPassword: response,
      },
    );
    assert.deepEqual(calls, [["signInWithPassword", { email, password }]]);
    if (response.error) {
      assert.ok(result.error);
      assert.ok(!result.signedIn);
    } else assert.equal(result.signedIn, true);
  }
});

test("setting a password requires fresh verification in the same request", async () => {
  const { result, calls } = await login("set-password", { code, password });
  assert.deepEqual(calls, [
    ["verifyOtp", { email, token: code, type: "email" }],
    ["updateUser", { password }],
  ]);
  assert.equal(result.signedIn, true);
});

test("only a matching, confirmed user and session can change a password", async () => {
  for (const verifyOtp of [
    failed,
    { data: { user, session: null } },
    { data: { user, session: { user: { ...user, id: "other" } } } },
    ...[
      { ...user, email: "other@example.org" },
      { ...user, email_confirmed_at: null },
      { ...user, is_anonymous: true },
    ].map((account) => ({
      data: { user: account, session: { user: account } },
    })),
  ]) {
    const { result, calls } = await login(
      "set-password",
      { code, password },
      { verifyOtp },
    );
    assert.ok(result.error);
    assert.ok(!result.signedIn);
    assert.ok(!calls.some(([method]) => method === "updateUser"));
  }
});

test("a failed password update discards only the temporary session", async () => {
  for (const updateUser of [
    failed,
    { data: { user: { ...user, id: "other" } }, error: null },
  ]) {
    const { result, calls } = await login(
      "set-password",
      { code, password },
      { updateUser },
    );
    assert.ok(result.error);
    assert.ok(!result.signedIn);
    assert.deepEqual(calls.at(-1), ["signOut", { scope: "local" }]);
  }
});

test("rate limiting gives retry guidance without exposing the provider error", async () => {
  const { result } = await login(
    "send",
    {},
    {
      signInWithOtp: { error: { status: 429, message: "private detail" } },
    },
  );
  assert.match(result.error, /wait|later|minute|too many/i);
  assert.ok(!result.sent);
});
