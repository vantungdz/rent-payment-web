import { NextResponse } from "next/server";
import { ObjectId } from "mongodb";
import { getDB } from "@/lib/db";
import { verifyToken } from "@/lib/auth";

export const dynamic = "force-dynamic";

export async function GET(request: Request) {
  const authHeader = request.headers.get("authorization");
  const token = authHeader?.startsWith("Bearer ") ? authHeader.slice(7) : null;

  if (!token) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const payload = verifyToken(token);
  if (!payload || payload.role !== "member") {
    return NextResponse.json({ error: "Forbidden" }, { status: 403 });
  }

  const userId = new ObjectId(payload.userId);
  const db = await getDB();

  const members = await db
    .collection("bill_members")
    .find({ userId })
    .toArray();

  const bills = await db.collection("bills").find().toArray();
  const billMap = new Map(bills.map((b) => [String((b as { _id: ObjectId })._id), b]));

  const result = members.map((m) => {
    const billId = (m as { billId: ObjectId }).billId;
    const bill = billMap.get(String(billId)) as { title?: string } | undefined;
    return {
      billId: String(billId),
      billTitle: bill?.title ?? "Unknown",
      amount: (m as { amount?: number }).amount ?? 0,
      status: ((m as { status?: string }).status ?? "pending") as "pending" | "waiting_confirmation" | "paid",
      billMemberId: String((m as { _id: ObjectId })._id),
      userName: (m as { userName?: string }).userName ?? "",
    };
  });

  return NextResponse.json(result);
}
