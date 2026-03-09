import { ObjectId } from "mongodb";
import { getDB } from "@/lib/db";

export const dynamic = "force-dynamic";

function mapDoc(doc: { _id?: unknown; createdAt?: unknown; [key: string]: unknown }) {
  const { _id, ...rest } = doc;
  const mapped = { ...rest, id: _id != null ? String(_id) : undefined };
  if (mapped.createdAt instanceof Date) {
    mapped.createdAt = mapped.createdAt.toISOString();
  }
  return mapped;
}

export async function PATCH(
  request: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  const { id } = await params;
  if (!id || !ObjectId.isValid(id)) {
    return Response.json({ error: "Invalid user ID" }, { status: 400 });
  }

  let body: { name?: string; email?: string; role?: string };
  try {
    body = await request.json();
  } catch {
    return Response.json({ error: "Invalid JSON body" }, { status: 400 });
  }

  const validRoles = ["admin", "member"];
  const update: { name?: string; email?: string; role?: string } = {};
  if (body.name !== undefined) {
    if (typeof body.name !== "string" || body.name.trim() === "") {
      return Response.json({ error: "name must be a non-empty string" }, { status: 400 });
    }
    update.name = body.name.trim();
  }
  if (body.email !== undefined) update.email = typeof body.email === "string" ? body.email.trim() : "";
  if (body.role !== undefined) {
    if (!validRoles.includes(body.role)) {
      return Response.json({ error: "role must be admin or member" }, { status: 400 });
    }
    update.role = body.role;
  }

  if (Object.keys(update).length === 0) {
    return Response.json({ error: "No fields to update" }, { status: 400 });
  }

  const db = await getDB();
  const result = await db.collection("users").findOneAndUpdate(
    { _id: new ObjectId(id) },
    { $set: update },
    { returnDocument: "after" }
  );

  if (!result) {
    return Response.json({ error: "User not found" }, { status: 404 });
  }

  return Response.json(mapDoc(result as { _id?: unknown; createdAt?: unknown; [key: string]: unknown }));
}

export async function DELETE(
  _request: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  const { id } = await params;
  if (!id || !ObjectId.isValid(id)) {
    return Response.json({ error: "Invalid user ID" }, { status: 400 });
  }

  const db = await getDB();
  const result = await db.collection("users").deleteOne({ _id: new ObjectId(id) });

  if (result.deletedCount === 0) {
    return Response.json({ error: "User not found" }, { status: 404 });
  }

  return Response.json({ success: true });
}
