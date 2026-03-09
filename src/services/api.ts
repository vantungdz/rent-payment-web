import type { Bill, BillMember, User } from "@/types";
import { PAYMENT_CONFIG } from "@/config/payment";

export function getVietQRImageUrl(amount: number, addInfo: string): string {
  const params = new URLSearchParams({
    amount: amount.toString(),
    addInfo,
    accountName: PAYMENT_CONFIG.VIETQR_ACCOUNT_NAME,
  });
  return `https://img.vietqr.io/image/${PAYMENT_CONFIG.VIETQR_BANK_ID}-${PAYMENT_CONFIG.VIETQR_ACCOUNT}-compact2.png?${params.toString()}`;
}

function getBaseUrl(): string {
  if (typeof window !== "undefined") return "";
  if (process.env.NEXT_PUBLIC_APP_URL) return process.env.NEXT_PUBLIC_APP_URL;
  if (process.env.VERCEL_URL) return `https://${process.env.VERCEL_URL}`;
  return "http://localhost:3000";
}

async function apiGet<T>(path: string): Promise<T> {
  const base = getBaseUrl();
  const res = await fetch(`${base}${path}`);
  if (!res.ok) throw new Error(`API error: ${res.status}`);
  return res.json() as Promise<T>;
}

async function apiPatch<T>(path: string, body: object): Promise<T> {
  const base = getBaseUrl();
  const res = await fetch(`${base}${path}`, {
    method: "PATCH",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(body),
  });
  if (!res.ok) {
    const err = await res.json().catch(() => ({}));
    throw new Error((err as { error?: string }).error ?? `API error: ${res.status}`);
  }
  return res.json() as Promise<T>;
}

async function apiPost<T>(path: string, body: object): Promise<T> {
  const base = getBaseUrl();
  const res = await fetch(`${base}${path}`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(body),
  });
  if (!res.ok) {
    const err = await res.json().catch(() => ({}));
    throw new Error((err as { error?: string }).error ?? `API error: ${res.status}`);
  }
  return res.json() as Promise<T>;
}

async function apiDelete<T>(path: string): Promise<T> {
  const base = getBaseUrl();
  const res = await fetch(`${base}${path}`, { method: "DELETE" });
  if (!res.ok) {
    const err = await res.json().catch(() => ({}));
    throw new Error((err as { error?: string }).error ?? `API error: ${res.status}`);
  }
  return res.json() as Promise<T>;
}

export async function fetchUsers(): Promise<User[]> {
  return apiGet<User[]>("/api/users");
}

export type CreateUserPayload = {
  name: string;
  email?: string;
  password: string;
  role?: "admin" | "member";
};

export type UpdateUserPayload = {
  name?: string;
  email?: string;
  password?: string;
  role?: "admin" | "member";
};

export async function createUser(payload: CreateUserPayload): Promise<User> {
  return apiPost<User>("/api/users", payload);
}

export async function updateUser(id: string, payload: UpdateUserPayload): Promise<User> {
  return apiPatch<User>(`/api/users/${id}`, payload);
}

export async function deleteUser(id: string): Promise<void> {
  await apiDelete<{ success: boolean }>(`/api/users/${id}`);
}

export async function fetchBills(): Promise<Bill[]> {
  return apiGet<Bill[]>("/api/bills");
}

export type BillDetailResponse = {
  bill: Bill;
  members: BillMember[];
};

export async function fetchBillDetail(billId: string): Promise<BillDetailResponse> {
  return apiGet<BillDetailResponse>(`/api/bills/${billId}`);
}

export async function requestConfirmation(billMemberId: string): Promise<boolean> {
  try {
    await apiPatch<{ success: boolean }>("/api/payments/request-confirmation", { billMemberId });
    return true;
  } catch {
    return false;
  }
}

export async function confirmPayment(billMemberId: string): Promise<boolean> {
  try {
    await apiPatch<{ success: boolean }>("/api/payments/confirm", { billMemberId });
    return true;
  } catch {
    return false;
  }
}

export async function rejectPayment(billMemberId: string): Promise<boolean> {
  try {
    await apiPatch<{ success: boolean }>("/api/payments/reject", { billMemberId });
    return true;
  } catch {
    return false;
  }
}

export type CreateBillPayload = {
  title: string;
  totalAmount: number;
  userIds: string[];
};

export type CreateBillResponse = {
  success: boolean;
  billId: string;
};

export async function createBill(
  payload: CreateBillPayload
): Promise<CreateBillResponse> {
  return apiPost<CreateBillResponse>("/api/bills", payload);
}
