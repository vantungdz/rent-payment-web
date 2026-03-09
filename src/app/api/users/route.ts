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

export async function GET() {
  const db = await getDB();
  const users = await db.collection("users").find().toArray();
  return Response.json(users.map(mapDoc));
}

export async function POST(request: Request) {
  let body: { name?: string; email?: string; role?: string };
  try {
    body = await request.json();
  } catch {
    return Response.json({ error: "Invalid JSON body" }, { status: 400 });
  }

  const { name, email, role } = body;

  if (!name || typeof name !== "string" || name.trim() === "") {
    return Response.json({ error: "name is required" }, { status: 400 });
  }

  const validRoles = ["admin", "member"];
  const roleValue = role && validRoles.includes(role) ? role : "member";

  const doc = {
    name: name.trim(),
    email: typeof email === "string" ? email.trim() : "",
    role: roleValue,
    createdAt: new Date(),
  };

  const db = await getDB();
  const result = await db.collection("users").insertOne(doc);
  const inserted = await db.collection("users").findOne({ _id: result.insertedId });
  return Response.json(mapDoc(inserted as { _id?: unknown; createdAt?: unknown; [key: string]: unknown }));
}
