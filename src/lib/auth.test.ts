import assert from "node:assert/strict";
import {
  createSessionToken,
  hashPassword,
  verifyPassword,
  verifySessionToken,
} from "./auth";

const hash = hashPassword("koptan123");
assert.equal(verifyPassword("koptan123", hash), true);
assert.equal(verifyPassword("salah123", hash), false);

const token = createSessionToken({
  id: "u1",
  email: "pengurus@koptan.id",
  name: "H. Ahmad",
  role: "PENGURUS",
});

const verified = verifySessionToken(token);
assert.ok(verified);
assert.equal(verified.email, "pengurus@koptan.id");
assert.equal(verified.role, "PENGURUS");

// Tampered token must fail
assert.equal(verifySessionToken(token + "x"), null);

console.log("Semua self-check auth lolos!");
