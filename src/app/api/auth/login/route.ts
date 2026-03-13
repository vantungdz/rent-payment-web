import { NextResponse } from "next/server";
import bcrypt from "bcrypt";
import { ObjectId } from "mongodb";
import { getDB } from "@/lib/db";
import { generateToken } from "@/lib/auth";

export const dynamic = "force-dynamic";

export async function POST(request: Request) {
  let body: { email?: string; password?: string };
  try {
    body = await request.json();
  } catch {
    return NextResponse.json(
      { error: "Invalid JSON body" },
      { status: 400 }
    );
  }

  const { email, password } = body;

  if (!email || typeof email !== "string" || !password || typeof password !== "string") {
    return NextResponse.json(
      { error: "email and password are required" },
      { status: 400 }
    );
  }

  const db = await getDB();
  const user = await db.collection("users").findOne({
    email: email.trim().toLowerCase(),
  });

  if (!user) {
    return NextResponse.json(
      { error: "Invalid email or password" },
      { status: 401 }
    );
  }

  const hashedPassword = (user as { password?: string }).password;
  if (!hashedPassword) {
    return NextResponse.json(
      { error: "Invalid email or password" },
      { status: 401 }
    );
  }

  const match = await bcrypt.compare(password, hashedPassword);
  if (!match) {
    return NextResponse.json(
      { error: "Invalid email or password" },
      { status: 401 }
    );
  }

  const userId = (user as { _id: ObjectId })._id.toString();
  const name = (user as { name?: string }).name ?? "";
  const role = ((user as { role?: string }).role === "admin" ? "admin" : "member") as "admin" | "member";

  const token = generateToken(userId, role);

  const maxAge = 7 * 24 * 60 * 60; // 7 days
  const cookie = `token=${token}; Path=/; Max-Age=${maxAge}; SameSite=Lax`;

  return NextResponse.json(
    {
      token,
      user: {
        id: userId,
        name,
        role,
      },
    },
    {
      headers: {
        "Set-Cookie": cookie,
      },
    }
  );
}
