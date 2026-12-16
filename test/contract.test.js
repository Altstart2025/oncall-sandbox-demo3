import assert from "node:assert/strict";
import { test } from "node:test";
import { ContractError, validateAdvisory } from "../src/contract.js";

const v2 = { id: "ADV-1001", region: "EU-EAST", risk_level: "elevated", alt_band: "FL200-FL300", issued_at: "2026-11-20T10:00:00Z" };

test("a v2 advisory passes the contract", () => {
  assert.deepEqual(validateAdvisory(v2), v2);
});

test("an advisory without risk_level is rejected", () => {
  const { risk_level, ...rest } = v2;
  assert.throws(() => validateAdvisory(rest), ContractError);
});

test("an advisory without alt_band is rejected", () => {
  const { alt_band, ...rest } = v2;
  assert.throws(() => validateAdvisory(rest), ContractError);
});

// Task 1: v3 severity.level normalisation
const v3base = { id: "ADV-1004", region: "EU-EAST", severity: { level: "high" }, alt_band: "FL200-FL300", issued_at: "2026-12-16T17:26:38Z" };

test("a v3 advisory with severity.level passes the contract", () => {
  const result = validateAdvisory(v3base);
  assert.equal(result.risk_level, "high");
});

test("a v3 advisory with invalid severity is rejected", () => {
  const bad = { ...v3base, severity: { level: "unknown" } };
  assert.throws(() => validateAdvisory(bad), ContractError);
});
