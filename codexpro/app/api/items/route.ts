import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";
import { getSession } from "@/lib/session";
import { itemService } from "@/lib/services/items";
import { logger, redactError } from "@/lib/logger";
import { ConflictError, ForbiddenError, NotFoundError } from "@/lib/errors";

const CreateItemInput = z.object({
  name: z.string().trim().min(1).max(200),
  quantity: z.number().int().positive(),
});

const ListItemsQuery = z.object({
  limit: z.coerce.number().int().min(1).max(100).default(50),
});

const ItemResponse = z.object({
  id: z.number(),
  name: z.string(),
  quantity: z.number(),
});

type ErrorBody = {
  error: string;
  fields?: Record<string, string[] | undefined>;
};

function fail(status: number, body: ErrorBody) {
  return NextResponse.json(body, { status });
}

export async function GET(req: NextRequest) {
  const session = await getSession();
  if (!session) {
    return fail(401, { error: "Unauthorized" });
  }

  const query = ListItemsQuery.safeParse(
    Object.fromEntries(req.nextUrl.searchParams),
  );
  if (!query.success) {
    return fail(422, { error: "Invalid query", fields: query.error.flatten().fieldErrors });
  }

  try {
    const rows = await itemService.list(session.user.id);
    const data = rows.slice(0, query.data.limit).map((row) => ItemResponse.parse(row));
    return NextResponse.json({ data });
  } catch (err) {
    if (err instanceof ForbiddenError) {
      return fail(403, { error: "Forbidden" });
    }
    if (err instanceof NotFoundError) {
      return fail(404, { error: "Not found" });
    }
    logger.error("list items failed", { err: redactError(err), userId: session.user.id });
    return fail(500, { error: "Internal error" });
  }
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
    if (err instanceof ConflictError) {
      return fail(409, { error: "Conflict" });
    }
    logger.error("create item failed", { err: redactError(err), userId: session.user.id });
    return fail(500, { error: "Internal error" });
  }
}
