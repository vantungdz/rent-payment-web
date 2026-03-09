import bcrypt from "bcrypt";
import { ObjectId } from "mongodb";
import { getDB } from "@/lib/db";

export const dynamic = "force-dynamic";

function mapDoc(doc: { _id?: unknown; createdAt?: unknown; password?: unknown; [key: string]: unknown }) {
  const { _id, password: _p, ...rest } = doc;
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

  let body: { name?: string; email?: string; role?: string; password?: string };
  try {
    body = await request.json();
  } catch {
    return Response.json({ error: "Invalid JSON body" }, { status: 400 });
  }

  const validRoles = ["admin", "member"];
  const update: { name?: string; email?: string; role?: string; password?: string } = {};
  if (body.name !== undefined) {
    if (typeof body.name !== "string" || body.name.trim() === "") {
      return Response.json({ error: "name must be a non-empty string" }, { status: 400 });
    }
    update.name = body.name.trim();
  }
  if (body.email !== undefined) update.email = typeof body.email === "string" ? body.email.trim().toLowerCase() : "";
  if (body.role !== undefined) {
    if (!validRoles.includes(body.role)) {
      return Response.json({ error: "role must be admin or member" }, { status: 400 });
    }
    update.role = body.role;
  }
  if (body.password !== undefined && typeof body.password === "string" && body.password.length > 0) {
    if (body.password.length < 6) {
      return Response.json({ error: "password must be at least 6 characters" }, { status: 400 });
    }
    update.password = await bcrypt.hash(body.password, 10);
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

  return Response.json(mapDoc(result as { _id?: unknown; createdAt?: unknown; password?: unknown; [key: string]: unknown }));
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
