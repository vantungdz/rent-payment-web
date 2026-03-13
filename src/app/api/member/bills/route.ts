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
    const doc = m as unknown as { billId: ObjectId; _id: ObjectId; amount?: number; status?: string; userName?: string };
    const billId = doc.billId;
    const bill = billMap.get(String(billId)) as { title?: string } | undefined;
    return {
      billId: String(billId),
      billTitle: bill?.title ?? "Unknown",
      amount: doc.amount ?? 0,
      status: (doc.status ?? "pending") as "pending" | "waiting_confirmation" | "paid",
      billMemberId: String(doc._id),
      userName: doc.userName ?? "",
    };
  });

  return NextResponse.json(result);
}
