import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";

// Starter route handler. Copy into app/<segment>/route.ts and replace the
// placeholder helpers (getSession, itemService, logger, redact, ForbiddenError,
// NotFoundError) with this project's lib/ modules.

const CreateItemInput = z.object({
  name: z.string().trim().min(1).max(200),
  quantity: z.number().int().positive(),
});

const ItemResponse = z.object({
  id: z.string(),
  name: z.string(),
  quantity: z.number().int(),
});

type ErrorBody = {
  error: string;
  fields?: Record<string, string[] | undefined>;
};

function fail(status: number, body: ErrorBody) {
  return NextResponse.json(body, { status });
}

export async function POST(req: NextRequest) {
  const session = await getSession();
  if (!session) {
    return fail(401, { error: "Unauthorized" });
  }

  const input = CreateItemInput.safeParse(await req.json().catch(() => null));
  if (!input.success) {
    return fail(422, { error: "Invalid input", fields: input.error.flatten().fieldErrors });
  }

  try {
    const item = await itemService.create({ ownerId: session.user.id, ...input.data });
    return NextResponse.json({ data: ItemResponse.parse(item) }, { status: 201 });
  } catch (err) {
    if (err instanceof ForbiddenError) {
      return fail(403, { error: "Forbidden" });
    }
    if (err instanceof NotFoundError) {
      return fail(404, { error: "Not found" });
    }
    logger.error("create item failed", { err: redact(err), userId: session.user.id });
    return fail(500, { error: "Internal error" });
  }
}
