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

// Task 2: v3 altitude object normalisation
const v3full = { id: "ADV-1005", region: "EU-WEST", severity: { level: "elevated" }, altitude: { from: 200, to: 300, unit: "FL" }, issued_at: "2026-12-16T17:30:00Z" };

test("a v3 advisory with altitude FL unit is normalised to FL<from>-FL<to> alt_band", () => {
  const result = validateAdvisory(v3full);
  assert.equal(result.alt_band, "FL200-FL300");
});

test("a v3 advisory with altitude non-FL unit is normalised to <from>-<to> alt_band", () => {
  const rec = { ...v3full, altitude: { from: 0, to: 100, unit: "ft" } };
  const result = validateAdvisory(rec);
  assert.equal(result.alt_band, "0-100");
});

test("a v3 advisory with neither alt_band nor altitude is rejected", () => {
  const rec = { ...v3full };
  delete rec.altitude;
  assert.throws(() => validateAdvisory(rec), ContractError);
});
