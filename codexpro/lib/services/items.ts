import { eq } from "drizzle-orm";
import { db } from "@/db/client";
import { items } from "@/db/schema";
import { ConflictError, ForbiddenError, NotFoundError } from "@/lib/errors";

export type Item = {
  id: number;
  name: string;
  quantity: number;
  ownerId: string;
};

export const itemService = {
  async create(input: { ownerId: string; name: string; quantity: number }): Promise<Item> {
    const [row] = await db
      .insert(items)
      .values({ name: input.name, quantity: input.quantity, ownerId: input.ownerId })
      .onConflictDoNothing()
      .returning();

    if (!row) {
      throw new ConflictError(`item "${input.name}" already exists`);
    }
    return row;
  },

  async list(ownerId: string): Promise<Item[]> {
    return db.select().from(items).where(eq(items.ownerId, ownerId));
  },

  async get(ownerId: string, id: number): Promise<Item> {
    const [row] = await db.select().from(items).where(eq(items.id, id)).limit(1);
    if (!row) {
      throw new NotFoundError(`item ${id} not found`);
    }
    if (row.ownerId !== ownerId) {
      throw new ForbiddenError();
    }
    return row;
  },
};
