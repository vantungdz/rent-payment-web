export type UserRole = "admin" | "member";

export type User = {
  id: string;
  name: string;
  email?: string;
  role?: UserRole;
  createdAt?: string;
};

export type BillStatus = "active" | "closed";

export type Bill = {
  id: string;
  title: string;
  totalAmount: number;
  memberCount: number;
  amountPerUser: number;
  status: BillStatus;
  createdBy?: string;
  createdAt?: string;
  paidCount?: number;
};

export type BillMemberStatus = "pending" | "waiting_confirmation" | "paid";

export type BillMember = {
  id: string;
  billId: string;
  userId: string;
  userName: string;
  amount: number;
  status: BillMemberStatus;
  paidAt?: string | null;
};

/** @deprecated Use BillMember */
export type BillSplit = BillMember;

export type Payment = {
  id: string;
  billId: string;
  billMemberId: string;
  userId: string;
  amount: number;
  method: "bank_transfer";
  note: string;
  createdAt: string;
};
