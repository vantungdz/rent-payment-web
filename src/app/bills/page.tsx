"use client";

import { useState, useCallback, useEffect } from "react";
import Link from "next/link";
import { fetchBills } from "@/services/api";
import { formatVND } from "@/utils/currency";
import { Header } from "@/components/layout/Header";
import { Button } from "@/components/ui/Button";
import type { Bill } from "@/types";

export default function BillsPage() {
  const [bills, setBills] = useState<Bill[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const loadBills = useCallback(async () => {
    try {
      setError(null);
      const data = await fetchBills();
      setBills(Array.isArray(data) ? data : []);
    } catch (e) {
      setError(e instanceof Error ? e.message : "Failed to load bills");
      setBills([]);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadBills();
  }, [loadBills]);

  return (
    <>
      <Header
        title="Bills"
        description="View and manage bills. Open a bill to see splits and actions."
      />
      <div className="flex-1 p-8">
        <div className="mb-6 flex justify-end">
          <Link href="/bills/create">
            <Button size="md">Create Bill</Button>
          </Link>
        </div>

        {loading && (
          <p className="text-sm text-neutral-500 dark:text-neutral-400">
            Loading...
          </p>
        )}
        {error && (
          <p className="text-sm text-red-600 dark:text-red-400">{error}</p>
        )}

        {!loading && !error && bills.length === 0 && (
          <p className="text-sm text-neutral-500 dark:text-neutral-400">
            No bills yet. Create one to get started.
          </p>
        )}

        {!loading && !error && bills.length > 0 && (
          <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
            {bills.map((bill) => (
              <div
                key={bill.id}
                className="rounded-xl border border-neutral-200 bg-white p-6 shadow dark:border-neutral-800 dark:bg-neutral-900"
              >
                <h3 className="text-lg font-semibold text-neutral-900 dark:text-neutral-100">
                  {bill.title}
                </h3>
                <p className="mt-2 text-sm text-neutral-600 dark:text-neutral-400">
                  Total: {formatVND(bill.totalAmount ?? 0)}
                </p>
                <p className="mt-1 text-sm text-neutral-600 dark:text-neutral-400">
                  Users: {bill.memberCount ?? 0}
                </p>
                <p className="mt-1 text-sm text-neutral-600 dark:text-neutral-400">
                  Paid: {bill.paidCount ?? 0} / {bill.memberCount ?? 0}
                </p>
                <div className="mt-4">
                  <Link href={`/bills/${bill.id}`}>
                    <Button size="sm" variant="secondary">
                      View Details
                    </Button>
                  </Link>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </>
  );
}
