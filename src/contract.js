// The v2 advisory contract. A record that does not match is rejected (fail closed).
export const RISK_LEVELS = new Set(["low", "elevated", "high"]);

export class ContractError extends Error {
  constructor(message) {
    super(message);
    this.name = "ContractError";
  }
}

// Normalise a raw advisory record to the internal v2 shape before validation.
// Maps v3 field names (severity.level, altitude) to v2 equivalents (risk_level, alt_band).
// Returns a new object; never mutates the input.
export function normalizeAdvisory(raw) {
  const out = { ...raw };
  if (out.risk_level === undefined && raw.severity?.level !== undefined) {
    out.risk_level = raw.severity.level;
  }
  if (out.alt_band === undefined && raw.altitude != null && typeof raw.altitude === "object") {
    const { from, to, unit } = raw.altitude;
    out.alt_band = unit === "FL" ? `FL${from}-FL${to}` : `${from}-${to}`;
  }
  return out;
}

export function validateAdvisory(advisory) {
  const a = normalizeAdvisory(advisory);
  if (typeof a?.id !== "string") throw new ContractError("id missing");
  if (!RISK_LEVELS.has(a.risk_level)) {
    throw new ContractError(`risk_level missing or invalid on ${a.id}`);
  }
  if (typeof a.alt_band !== "string") throw new ContractError(`alt_band missing on ${a.id}`);
  return a;
}
