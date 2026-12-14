import { describe, it, expect } from "vitest";
import { GET } from "@/app/api/health/route";
import { HealthPayload } from "@/app/api/health/route";

describe("GET /api/health", () => {
  it("returns 200 with a valid health payload", async () => {
    const res = await GET();
    expect(res.status).toBe(200);
    const body = (await res.json()) as HealthPayload;
    expect(body.status).toBe("ok");
    expect(typeof body.time).toBe("string");
  });
});
