import test from "node:test";
import assert from "node:assert/strict";
import { validateClaim, validateLogin, validateRegistration, validateReport } from "./validation.js";

test("rejects weak registration", () => {
  const errors = validateRegistration({ name: "", email: "bad", password: "123", studentId: "" });
  assert.ok(errors.length >= 3);
});

test("accepts a valid report", () => {
  const errors = validateReport({
    type: "lost",
    itemName: "Wallet",
    category: "Wallet",
    description: "Brown leather wallet with college ID",
    date: new Date().toISOString(),
    location: "Central Library",
    contactPreference: "in-app",
  });
  assert.deepEqual(errors, []);
});

test("login requires email and password", () => {
  assert.ok(validateLogin({}).length >= 2);
});

test("claim requires verification text", () => {
  assert.ok(validateClaim({ message: "", ownershipProof: "" }).length >= 2);
});
