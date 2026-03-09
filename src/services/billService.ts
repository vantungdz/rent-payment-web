import { ObjectId } from "mongodb";
import { getDB } from "@/lib/db";

type DocWithId = { _id?: unknown; [key: string]: unknown };

function mapDoc<T>(doc: DocWithId, dateFields: string[] = []): T {
  const { _id, ...rest } = doc;
  const mapped: Record<string, unknown> = {
    ...rest,
    id: _id != null ? String(_id) : undefined,
  };
  for (const key of dateFields) {
    if (mapped[key] instanceof Date) {
      mapped[key] = (mapped[key] as Date).toISOString();
    }
  }
  return mapped as T;
}

async function ensureBillMembersIndex() {
  const db = await getDB();
  await db.collection("bill_members").createIndex({ billId: 1 }).catch(() => {});
}

export async function createBill(
  title: string,
  totalAmount: number,
  userIds: string[],
  createdByUserId: string
) {
  const db = await getDB();
  const validIds = userIds.filter((id) => typeof id === "string" && /^[a-f\d]{24}$/i.test(id));
  if (validIds.length === 0) throw new Error("No valid user IDs");

  const users = await db
    .collection("users")
    .find({ _id: { $in: validIds.map((id) => new ObjectId(id)) } })
    .toArray();

  if (users.length !== validIds.length) throw new Error("Some users not found");

  const memberCount = users.length;
  const amountPerUser = Math.floor(totalAmount / memberCount);
  const createdBy = new ObjectId(createdByUserId);

  const billResult = await db.collection("bills").insertOne({
    title: title.trim(),
    totalAmount,
    memberCount,
    amountPerUser,
    status: "active",
    createdBy,
    createdAt: new Date(),
  });

  const billId = billResult.insertedId;

  await ensureBillMembersIndex();

  await db.collection("bill_members").insertMany(
    users.map((user: { _id: ObjectId; name?: string }) => {
      const isCreator = createdBy.equals(user._id);
      return {
        billId,
        userId: user._id,
        userName: (user.name as string) ?? "Unknown",
        amount: amountPerUser,
        status: isCreator ? "paid" : "pending",
        paidAt: isCreator ? new Date() : null,
      };
    })
  );

  return billId.toString();
}

export async function getBills(): Promise<
  Array<{
    id: string;
    title: string;
    totalAmount: number;
    memberCount: number;
    amountPerUser: number;
    status: string;
    createdBy?: string;
    createdAt?: string;
    paidCount: number;
  }>
> {
  const db = await getDB();
  const bills = await db.collection("bills").find().toArray();

  const result = await Promise.all(
    bills.map(async (bill) => {
      const members = await db
        .collection("bill_members")
        .find({ billId: bill._id })
        .toArray();
      const paidCount = members.filter((m) => (m as { status?: string }).status === "paid").length;
      const mapped = mapDoc<Record<string, unknown>>(bill, ["createdAt"]);
      if (mapped.memberCount == null) mapped.memberCount = members.length;
      return {
        ...mapped,
        paidCount,
      };
    })
  );

  return result as Array<{
    id: string;
    title: string;
    totalAmount: number;
    memberCount: number;
    amountPerUser: number;
    status: string;
    createdBy?: string;
    createdAt?: string;
    paidCount: number;
  }>;
}

export async function getBillById(billId: string): Promise<{
  bill: Record<string, unknown>;
  members: Array<Record<string, unknown>>;
} | null> {
  const db = await getDB();
  const id = ObjectId.isValid(billId) ? new ObjectId(billId) : null;
  if (!id) return null;

  const bill = await db.collection("bills").findOne({ _id: id });
  if (!bill) return null;

  const members = await db.collection("bill_members").find({ billId: id }).toArray();

  return {
    bill: mapDoc(bill as DocWithId, ["createdAt"]) as Record<string, unknown>,
    members: members.map((m) => {
      const out = mapDoc(m as DocWithId, ["paidAt"]) as Record<string, unknown>;
      out.billId = billId;
      const uid = (m as { userId?: ObjectId }).userId;
      out.userId = uid != null ? String(uid) : undefined;
      return out;
    }),
  };
}

export async function getAllBillMembers(): Promise<Array<Record<string, unknown>>> {
  const db = await getDB();
  await ensureBillMembersIndex();
  const members = await db.collection("bill_members").find().toArray();
  return members.map((m) => {
    const out = mapDoc(m as DocWithId, ["paidAt"]) as Record<string, unknown>;
    const bid = (m as { billId?: ObjectId }).billId;
    const uid = (m as { userId?: ObjectId }).userId;
    out.billId = bid != null ? String(bid) : undefined;
    out.userId = uid != null ? String(uid) : undefined;
    return out;
  });
}
