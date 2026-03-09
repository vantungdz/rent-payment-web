import { getDB } from "./db";
import type { Bill, BillMember, User } from "@/types";

function mapDoc<T>(doc: { _id?: unknown; [key: string]: unknown }): T {
  const { _id, ...rest } = doc;
  const mapped: Record<string, unknown> = { ...rest, id: _id != null ? String(_id) : undefined };
  if (mapped.createdAt instanceof Date) {
    mapped.createdAt = mapped.createdAt.toISOString();
  }
  if (mapped.paidAt instanceof Date) {
    mapped.paidAt = mapped.paidAt.toISOString();
  }
  if (mapped.billId && typeof mapped.billId === "object" && "toString" in mapped.billId) {
    mapped.billId = (mapped.billId as { toString(): string }).toString();
  }
  if (mapped.userId && typeof mapped.userId === "object" && "toString" in mapped.userId) {
    mapped.userId = (mapped.userId as { toString(): string }).toString();
  }
  return mapped as T;
}

export async function getBillsFromDB(): Promise<Bill[]> {
  const db = await getDB();
  const bills = await db.collection("bills").find().toArray();
  return bills.map((doc) => mapDoc<Bill>(doc));
}

export async function getBillMembersFromDB(): Promise<BillMember[]> {
  const db = await getDB();
  const members = await db.collection("bill_members").find().toArray();
  return members.map((doc) => mapDoc<BillMember>(doc));
}

/** @deprecated Use getBillMembersFromDB */
export async function getSplitsFromDB(): Promise<BillMember[]> {
  return getBillMembersFromDB();
}

export async function getUsersFromDB(): Promise<User[]> {
  const db = await getDB();
  const users = await db.collection("users").find().toArray();
  return users.map((doc) => mapDoc<User>(doc));
}
