import bcrypt from "bcrypt";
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

export async function GET() {
  const db = await getDB();
  const users = await db.collection("users").find().toArray();
  return Response.json(users.map((u) => mapDoc(u as { _id?: unknown; createdAt?: unknown; password?: unknown; [key: string]: unknown })));
}

export async function POST(request: Request) {
  let body: { name?: string; email?: string; password?: string; role?: string };
  try {
    body = await request.json();
  } catch {
    return Response.json({ error: "Invalid JSON body" }, { status: 400 });
  }

  const { name, email, password, role } = body;

  if (!name || typeof name !== "string" || name.trim() === "") {
    return Response.json({ error: "name is required" }, { status: 400 });
  }

  const plainPassword = typeof password === "string" ? password.trim() : "";
  if (!plainPassword || plainPassword.length < 6) {
    return Response.json({ error: "password is required (min 6 characters)" }, { status: 400 });
  }

  const validRoles = ["admin", "member"];
  const roleValue = role && validRoles.includes(role) ? role : "member";
  const emailStr = typeof email === "string" ? email.trim().toLowerCase() : "";
  const hashedPassword = await bcrypt.hash(plainPassword, 10);

  const doc = {
    name: name.trim(),
    email: emailStr,
    password: hashedPassword,
    role: roleValue,
    createdAt: new Date(),
  };

  const db = await getDB();
  if (emailStr) {
    const existing = await db.collection("users").findOne({ email: emailStr });
    if (existing) {
      return Response.json({ error: "User with this email already exists" }, { status: 400 });
    }
  }

  const result = await db.collection("users").insertOne(doc);
  const inserted = await db.collection("users").findOne({ _id: result.insertedId });
  return Response.json(mapDoc(inserted as { _id?: unknown; createdAt?: unknown; password?: unknown; [key: string]: unknown }));
}
