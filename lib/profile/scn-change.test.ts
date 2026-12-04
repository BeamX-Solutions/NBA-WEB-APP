import assert from "node:assert/strict";
import test from "node:test";
import { parseScnChange, validateScnChange } from "./scn-change.ts";

test("a request row is read with its status, the SCN asked for and any rejection reason", () => {
  assert.deepEqual(parseScnChange({ status: "rejected", requested_scn: " SCN/1 ", rejection_reason: "Not on our roll" }), { status: "rejected", requestedScn: "SCN/1", rejectionReason: "Not on our roll" });
  assert.deepEqual(parseScnChange({ status: "pending", requested_scn: "SCN/1", rejection_reason: null }), { status: "pending", requestedScn: "SCN/1", rejectionReason: null });
  for (const value of [null, {}, { status: "unknown", requested_scn: "SCN/1" }, { status: "pending", requested_scn: "  " }]) assert.equal(parseScnChange(value), null);
});

test("a request needs a new SCN that differs from the current one, and a reason", () => {
  assert.deepEqual(validateScnChange({ scn: "SCN/2", reason: "Mistyped", currentScn: "SCN/1" }), {});
  assert.ok(validateScnChange({ scn: "", reason: "Mistyped", currentScn: "SCN/1" }).scn);
  assert.ok(validateScnChange({ scn: " scn/1 ", reason: "Mistyped", currentScn: "SCN/1" }).scn);
  assert.ok(validateScnChange({ scn: "SCN/2", reason: "  ", currentScn: "SCN/1" }).reason);
});
