"use client";

import { useState, useCallback, useEffect } from "react";
import { useParams } from "next/navigation";
import { fetchBillDetail, confirmPayment } from "@/services/api";
import { formatVND } from "@/utils/currency";
import { Header } from "@/components/layout/Header";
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

  const handleMarkPaid = useCallback(
    async (member: BillMember) => {
      await confirmPayment(member.id);
      await loadData();
    },
    [loadData]
  );

  if (loading) {
    return (
      <>
        <Header title="Bill" />
        <div className="flex-1 p-8">
          <p className="text-sm text-neutral-500 dark:text-neutral-400">
            Loading...
          </p>
        </div>
      </>
    );
  }

  if (error || !bill) {
    return (
      <>
        <Header title="Bill not found" />
        <div className="flex-1 p-8">
          {error && (
            <p className="text-sm text-red-600 dark:text-red-400">{error}</p>
          )}
          <p className="text-neutral-500 dark:text-neutral-400">
            This bill does not exist or could not be loaded.
          </p>
        </div>
      </>
    );
  }

  return (
    <>
      <Header
        title={bill.title}
        description={
          bill.createdAt
            ? `Created ${new Date(bill.createdAt).toLocaleDateString()}`
            : undefined
        }
      />
      <div className="flex-1 p-8 space-y-6">
        <Card>
          <CardHeader title="Total amount" />
          <CardContent>
            <p className="text-2xl font-semibold text-neutral-900 dark:text-neutral-100">
              {formatVND(bill.totalAmount ?? 0)}
            </p>
          </CardContent>
        </Card>
        <div>
          <h2 className="mb-4 text-lg font-medium text-neutral-900 dark:text-neutral-100">
            Payment status
          </h2>
          <BillTable
            splits={members}
            onMarkPaid={handleMarkPaid}
            isAdmin={true}
          />
        </div>
      </div>
    </>
  );
}
