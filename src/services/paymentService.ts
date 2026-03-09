import { ObjectId } from "mongodb";
import { getDB } from "@/lib/db";

export async function requestConfirmation(billMemberId: string): Promise<boolean> {
  const db = await getDB();
  const id = ObjectId.isValid(billMemberId) ? new ObjectId(billMemberId) : null;
  if (!id) return false;

  const member = await db.collection("bill_members").findOne({ _id: id });
  if (!member) return false;
  const m = member as { status?: string };
  if (m.status !== "pending") return false;

  await db.collection("bill_members").updateOne(
    { _id: id },
    { $set: { status: "waiting_confirmation" } }
  );
  return true;
}

export async function confirmPayment(billMemberId: string): Promise<boolean> {
  const db = await getDB();
  const id = ObjectId.isValid(billMemberId) ? new ObjectId(billMemberId) : null;
  if (!id) return false;

  const member = await db.collection("bill_members").findOne({ _id: id });
  if (!member) return false;
  const m = member as unknown as { status?: string; billId: ObjectId; userId: ObjectId; amount: number };
  if (m.status !== "waiting_confirmation") return false;

  const billId = m.billId;
  const userId = m.userId;
  const amount = m.amount;

  await db.collection("bill_members").updateOne(
    { _id: id },
    { $set: { status: "paid", paidAt: new Date() } }
  );

  await db.collection("payments").insertOne({
    billId,
    billMemberId: id,
    userId,
    amount,
    method: "bank_transfer",
    note: "",
    createdAt: new Date(),
  });

  return true;
}

export async function rejectPayment(billMemberId: string): Promise<boolean> {
  const db = await getDB();
  const id = ObjectId.isValid(billMemberId) ? new ObjectId(billMemberId) : null;
  if (!id) return false;

  const member = await db.collection("bill_members").findOne({ _id: id });
  if (!member) return false;
  const m = member as { status?: string };
  if (m.status !== "waiting_confirmation") return false;

  await db.collection("bill_members").updateOne(
    { _id: id },
    { $set: { status: "pending" } }
  );
  return true;
}
