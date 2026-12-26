import test from "node:test";
import assert from "node:assert/strict";
import { parseRevision, ownerOptions } from "@/lib/submissions/review";
import { loginDestination } from "@/lib/auth/identity";
import { submissionIntent } from "@/lib/submissions/intent";

const original = {
  tier: "free",
  official_url: "https://example.org",
  description: null,
};
function revision() {
  const form = new FormData();
  for (const [key, value] of Object.entries({
    name: "Editor",
    tagline: "Create and edit a video",
    contactEmail: "owner@example.com",
    officialUrl: original.official_url,
    category: "Video Editing",
    pricingModel: "Free",
    user_id: "forged",
    status: "approved",
    tier: "featured",
    intent_key: "forged",
    refund_review: "false",
  }))
    form.set(key, value);
  form.append("platforms", "Windows");
  form.append("platforms", "Web");
  return form;
}
test("revision validates listing fields and ignores client identity, plan and moderation data", () => {
  const form = revision();
  const { patch } = parseRevision(form, original);
  assert.deepEqual(patch.platforms, ["Windows", "Web"]);
  for (const name of [
    "user_id",
    "status",
    "tier",
    "intent_key",
    "refund_review",
  ])
    assert.equal(name in patch, false);
  form.set("logoUrl", "javascript:bad");
  assert.ok(parseRevision(form, original).error);
  form.delete("logoUrl");
  form.delete("platforms");
  assert.ok(parseRevision(form, original).error);
});
test("free website edits refresh duplicate detection, paid destinations stay fixed", () => {
  const form = revision();
  form.set("officialUrl", "https://new.example.org");
  assert.equal(
    parseRevision(form, original).patch.intent_key,
    submissionIntent("https://new.example.org", null),
  );
  for (const tier of ["featured", "fastpass", "sponsored"])
    assert.ok(parseRevision(form, { ...original, tier }).error);
});
test("sponsor edit retains the purchased duration and amount", () => {
  const form = revision();
  form.set("accent", "#ffffff");
  form.set("duration", "6m");
  const result = parseRevision(form, {
    ...original,
    tier: "sponsored",
    description: "1 Month ($99), Brand Accent: #123456",
  });
  assert.equal(
    result.patch.description,
    "1 Month ($99), Brand Accent: #ffffff",
  );
  form.set("accent", "invalid");
  assert.ok(parseRevision(form, { ...original, tier: "sponsored" }).error);
});
test("editorial decisions determine owner actions", () => {
  const options = (status, allow_resubmit = false, refund_review = false) =>
    ownerOptions({ status, allow_resubmit, refund_review });
  assert.deepEqual(options("approved"), {
    edit: false,
    withdraw: false,
    resubmit: false,
  });
  assert.equal(options("reviewing").edit, false);
  assert.equal(options("reviewing").withdraw, true);
  assert.equal(options("changes_requested").resubmit, true);
  assert.equal(options("rejected").edit, false);
  assert.equal(options("rejected", true).resubmit, true);
  assert.equal(options("withdrawn", true).resubmit, true);
  assert.equal(options("withdrawn", true, true).resubmit, false);
  assert.equal(loginDestination("/submissions/review"), "/submissions/review");
});
