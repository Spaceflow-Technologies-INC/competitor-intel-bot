import { describe, expect, it } from "vitest";

import { findCompetitor } from "../../src/slack/competitor-status.js";
import type { Competitor } from "../../src/types.js";

function competitor(id: string, name: string, canonicalDomain: string): Competitor {
  return {
    id,
    name,
    canonicalDomain,
    status: "approved",
    category: "erp_procurement",
    similarityScore: 0.5,
    monitoringPriority: 1
  };
}

describe("findCompetitor", () => {
  const acmePro = competitor("1", "Acme Pro", "acmepro.com");
  const acme = competitor("2", "Acme", "acme.com");

  it("prefers an exact name match over an earlier partial name match", () => {
    expect(findCompetitor([acmePro, acme], "acme")).toBe(acme);
  });

  it("matches names case-insensitively and ignores surrounding whitespace", () => {
    expect(findCompetitor([acmePro, acme], "  ACME ")).toBe(acme);
  });

  it("prefers an exact domain match over an earlier partial name match", () => {
    const decoy = competitor("3", "Visit acme.com Today", "decoy.com");
    expect(findCompetitor([decoy, acme], "acme.com")).toBe(acme);
  });

  it("falls back to a partial name match when nothing is exact", () => {
    expect(findCompetitor([acmePro, acme], "pro")).toBe(acmePro);
  });

  it("returns undefined for empty or whitespace queries", () => {
    expect(findCompetitor([acmePro, acme], "")).toBeUndefined();
    expect(findCompetitor([acmePro, acme], "   ")).toBeUndefined();
  });
});
