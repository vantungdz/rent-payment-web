import { ObjectId } from "mongodb";
import { getDB } from "./db";
import type { Bill, BillMember, User, DashboardData, DashboardUserStat } from "@/types";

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

export async function getDashboardData(): Promise<DashboardData> {
  const db = await getDB();

  const [totalRentResult, userStatsRaw, recentPaymentsRaw] = await Promise.all([
    db
      .collection("bills")
      .aggregate<{ totalRent: number }>([
        { $group: { _id: null, totalRent: { $sum: "$totalAmount" } } },
      ])
      .toArray(),
    db
      .collection("bill_members")
      .aggregate<{
        _id: string;
        userName: string;
        totalOwed: number;
        totalPaid: number;
        statuses: string[];
        displayStatus: string;
      }>([
        { $addFields: { userIdStr: { $toString: "$userId" } } },
        {
          $group: {
            _id: "$userIdStr",
            userName: { $first: "$userName" },
            totalOwed: { $sum: "$amount" },
            totalPaid: {
              $sum: { $cond: [{ $eq: ["$status", "paid"] }, "$amount", 0] },
            },
            statuses: { $addToSet: "$status" },
          },
        },
        {
          $addFields: {
            displayStatus: {
              $cond: [
                {
                  $and: [
                    { $eq: [{ $size: "$statuses" }, 1] },
                    { $in: ["paid", "$statuses"] },
                  ],
                },
                "paid",
                {
                  $cond: [
                    { $in: ["waiting_confirmation", "$statuses"] },
                    "waiting_confirmation",
                    "pending",
                  ],
                },
              ],
            },
          },
        },
      ])
      .toArray(),
    db
      .collection("payments")
      .find()
      .sort({ createdAt: -1 })
      .limit(5)
      .toArray(),
  ]);

  const totalRent = totalRentResult[0]?.totalRent ?? 0;

  const userStats: DashboardUserStat[] = userStatsRaw.map((row) => ({
    userId: String(row._id),
    userName: row.userName ?? "Unknown",
    totalOwed: row.totalOwed ?? 0,
    totalPaid: row.totalPaid ?? 0,
    displayStatus:
      row.displayStatus === "paid" ||
      row.displayStatus === "waiting_confirmation" ||
      row.displayStatus === "pending"
        ? row.displayStatus
        : "pending",
  }));

  // Total Users = users with at least one bill (same set as Payment Status table).
  const totalUsers = userStats.length;
  const paidUsers = userStats.filter((u) => u.displayStatus === "paid").length;
  const pendingUsers = userStats.filter((u) => u.displayStatus === "pending").length;
  const waitingUsers = userStats.filter(
    (u) => u.displayStatus === "waiting_confirmation"
  ).length;
  const progressPercent =
    totalUsers > 0 ? Math.round((paidUsers / totalUsers) * 100) : 0;

  const paymentUserIds = recentPaymentsRaw
    .map((p) => (p as { userId?: ObjectId }).userId)
    .filter(Boolean) as ObjectId[];
  const uniqueUserIds = [...new Set(paymentUserIds.map((id) => id.toString()))];
  const usersForPayments =
    uniqueUserIds.length > 0
      ? await db
          .collection("users")
          .find({
            _id: { $in: uniqueUserIds.map((id) => new ObjectId(id)) },
          })
          .toArray()
      : [];
  const userMap = new Map(
    usersForPayments.map((u) => [
      String((u as { _id: ObjectId })._id),
      (u as { name?: string }).name ?? "Unknown",
    ])
  );

  const recentPayments = recentPaymentsRaw.map((p) => {
    const doc = p as {
      _id: ObjectId;
      userId: ObjectId;
      amount: number;
      createdAt: Date;
    };
    return {
      id: doc._id.toString(),
      userName: userMap.get(doc.userId.toString()) ?? "Unknown",
      amount: doc.amount ?? 0,
      createdAt:
        doc.createdAt instanceof Date
          ? doc.createdAt.toISOString()
          : String(doc.createdAt),
    };
  });

  return {
    totalRent,
    totalUsers,
    paidUsers,
    pendingUsers,
    waitingUsers,
    progressPercent,
    userStats,
    recentPayments,
  };
}
