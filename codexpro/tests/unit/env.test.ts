import { describe, it, expect } from "vitest";
import { env } from "@/lib/env";

describe("env", () => {
  it("parses DATABASE_URL and defaults LOG_LEVEL", () => {
    expect(env.DATABASE_URL.length).toBeGreaterThan(0);
    expect(["debug", "info", "warn", "error"]).toContain(env.LOG_LEVEL);
  });
});
