import { NextResponse } from "next/server";
import { z } from "zod";

const HealthResponse = z.object({
  status: z.literal("ok"),
  time: z.string(),
});

export type HealthPayload = z.infer<typeof HealthResponse>;

export async function GET() {
  const payload: HealthPayload = {
    status: "ok",
    time: new Date().toISOString(),
  };
  return NextResponse.json(HealthResponse.parse(payload));
}
