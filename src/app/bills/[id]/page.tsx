"use client";

import { useState, useCallback, useEffect } from "react";
import { useParams } from "next/navigation";
import { Banknote } from "lucide-react";
import { fetchBillDetail, confirmPayment, rejectPayment } from "@/services/api";
import { formatVND } from "@/utils/currency";
import { PageHeader } from "@/components/ui/PageHeader";
import { BillTable } from "@/components/bills/BillTable";
import { Card, CardContent, CardHeader } from "@/components/ui/Card";
import type { BillMember } from "@/types";
import type { Bill } from "@/types";

export default function BillDetailPage() {
  const params = useParams();
  const billId = params.id as string;
  const [bill, setBill] = useState<Bill | null>(null);
  const [members, setMembers] = useState<BillMember[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const loadData = useCallback(async () => {
    if (!billId) return;
    try {
      setError(null);
      const data = await fetchBillDetail(billId);
      setBill(data.bill);
      setMembers(Array.isArray(data.members) ? data.members : []);
    } catch (e) {
      setError(e instanceof Error ? e.message : "Failed to load bill");
      setBill(null);
      setMembers([]);
    } finally {
      setLoading(false);
    }
  }, [billId]);

  useEffect(() => {
    loadData();
  }, [loadData]);

  const handleConfirm = useCallback(
    async (member: BillMember) => {
      await confirmPayment(member.id);
      await loadData();
    },
    [loadData]
  );

  const handleReject = useCallback(
    async (member: BillMember) => {
      await rejectPayment(member.id);
      await loadData();
    },
    [loadData]
  );

  if (loading) {
    return (
      <>
        <PageHeader title="Bill" />
        <div className="flex-1 p-6">
          <p className="text-sm text-slate-500 dark:text-slate-400">
            Loading...
          </p>
        </div>
      </>
    );
  }

  if (error || !bill) {
    return (
      <>
        <PageHeader title="Bill not found" />
        <div className="flex-1 p-6">
          {error && (
            <p className="text-sm text-red-600 dark:text-red-400">{error}</p>
          )}
          <p className="text-slate-500 dark:text-slate-400">
            This bill does not exist or could not be loaded.
          </p>
        </div>
      </>
    );
  }

  return (
    <>
      <PageHeader
        title={bill.title}
        description={
          bill.createdAt
            ? `Created ${new Date(bill.createdAt).toLocaleDateString()}`
            : undefined
        }
      />
      <div className="flex-1 p-6">
        <div className="mx-auto max-w-7xl space-y-6">
          <Card>
            <CardHeader title="Total amount" />
            <CardContent>
              <div className="flex items-center gap-4">
                <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-slate-100 dark:bg-slate-800">
                  <Banknote className="h-6 w-6 text-slate-600 dark:text-slate-400" />
                </div>
                <p className="text-2xl font-semibold tracking-tight text-slate-900 dark:text-slate-100">
                  {formatVND(bill.totalAmount ?? 0)}
                </p>
              </div>
            </CardContent>
          </Card>
          <div>
            <h2 className="mb-4 text-lg font-semibold text-slate-900 dark:text-slate-100">
              Payment status
            </h2>
            <BillTable
              splits={members}
              onConfirm={handleConfirm}
              onReject={handleReject}
              isAdmin={true}
            />
          </div>
        </div>
      </div>
    </>
  );
}
