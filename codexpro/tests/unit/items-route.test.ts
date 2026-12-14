import { describe, it, expect, vi, beforeEach } from "vitest";

const { getSessionMock, createMock, listMock } = vi.hoisted(() => ({
  getSessionMock: vi.fn(),
  createMock: vi.fn(),
  listMock: vi.fn(),
}));

vi.mock("@/lib/session", () => ({ getSession: getSessionMock }));
vi.mock("@/lib/services/items", () => ({
  itemService: { create: createMock, list: listMock },
}));

import { NextRequest } from "next/server";
import { GET, POST } from "@/app/api/items/route";

function makeRequest(body: unknown, query = ""): NextRequest {
  return new NextRequest(`http://localhost/api/items${query}`, {
    method: body === undefined ? "GET" : "POST",
    headers: { "content-type": "application/json" },
    body: body === undefined ? undefined : JSON.stringify(body),
  });
}

const session = { user: { id: "u1", email: "u1@test.dev" } };
const item = { id: 1, name: "widget", quantity: 3, ownerId: "u1" };

beforeEach(() => {
  vi.resetAllMocks();
});

describe("POST /api/items", () => {
  it("returns 201 with the created item for a valid input", async () => {
    getSessionMock.mockResolvedValue(session);
    createMock.mockResolvedValue(item);

    const res = await POST(makeRequest({ name: "widget", quantity: 3 }) as never);
    expect(res.status).toBe(201);
    const body = await res.json();
    expect(body.data).toEqual({ id: 1, name: "widget", quantity: 3 });
    expect(createMock).toHaveBeenCalledWith({
      ownerId: "u1",
      name: "widget",
      quantity: 3,
    });
  });

  it("returns 401 when unauthenticated, before any parsing", async () => {
    getSessionMock.mockResolvedValue(null);
    const res = await POST(makeRequest({ name: "widget", quantity: 1 }) as never);
    expect(res.status).toBe(401);
    expect(createMock).not.toHaveBeenCalled();
  });

  it("returns 422 with field errors for invalid input", async () => {
    getSessionMock.mockResolvedValue(session);
    const res = await POST(makeRequest({ name: "", quantity: -1 }) as never);
    expect(res.status).toBe(422);
    const body = await res.json();
    expect(body.fields).toHaveProperty("name");
    expect(body.fields).toHaveProperty("quantity");
    expect(createMock).not.toHaveBeenCalled();
  });

  it("maps ConflictError to 409", async () => {
    getSessionMock.mockResolvedValue(session);
    createMock.mockRejectedValue(new (await import("@/lib/errors")).ConflictError());
    const res = await POST(makeRequest({ name: "widget", quantity: 1 }) as never);
    expect(res.status).toBe(409);
  });

  it("returns 500 and logs for unexpected errors", async () => {
    getSessionMock.mockResolvedValue(session);
    createMock.mockRejectedValue(new Error("boom"));
    const res = await POST(makeRequest({ name: "widget", quantity: 1 }) as never);
    expect(res.status).toBe(500);
    const body = await res.json();
    expect(body.error).toBe("Internal error");
    expect(body.error).not.toContain("boom");
  });
});

describe("GET /api/items", () => {
  it("returns 401 when unauthenticated", async () => {
    getSessionMock.mockResolvedValue(null);
    const res = await GET(makeRequest(undefined) as never);
    expect(res.status).toBe(401);
    expect(listMock).not.toHaveBeenCalled();
  });

  it("returns 200 with items for a valid query", async () => {
    getSessionMock.mockResolvedValue(session);
    listMock.mockResolvedValue([item]);
    const res = await GET(makeRequest(undefined, "?limit=10") as never);
    expect(res.status).toBe(200);
    const body = await res.json();
    expect(body.data).toEqual([{ id: 1, name: "widget", quantity: 3 }]);
  });

  it("returns 422 for an invalid limit", async () => {
    getSessionMock.mockResolvedValue(session);
    const res = await GET(makeRequest(undefined, "?limit=0") as never);
    expect(res.status).toBe(422);
    expect(listMock).not.toHaveBeenCalled();
  });
});
