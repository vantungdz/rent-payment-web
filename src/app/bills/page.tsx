"use client";

import { useState, useCallback, useEffect } from "react";
import Link from "next/link";
import { motion } from "framer-motion";
import { FileText, Users, ChevronRight } from "lucide-react";
import { fetchBills } from "@/services/api";
import { formatVND } from "@/utils/currency";
import { PageHeader } from "@/components/ui/PageHeader";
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
      <PageHeader
        title="Bills"
        description="View and manage bills. Open a bill to see splits and actions."
        action={
          <Link href="/bills/create">
            <Button size="md">Create Bill</Button>
          </Link>
        }
      />

      <div className="flex-1 p-6">
        <div className="mx-auto max-w-7xl">
          {loading && (
            <p className="text-sm text-slate-500 dark:text-slate-400">
              Loading...
            </p>
          )}
          {error && (
            <p className="text-sm text-red-600 dark:text-red-400">{error}</p>
          )}
          {!loading && !error && bills.length === 0 && (
            <div className="rounded-xl border border-slate-200/80 bg-white p-12 text-center shadow-sm dark:border-slate-700/50 dark:bg-slate-900/50">
              <FileText className="mx-auto h-12 w-12 text-slate-300 dark:text-slate-600" />
              <p className="mt-4 text-sm text-slate-500 dark:text-slate-400">
                No bills yet. Create one to get started.
              </p>
              <Link href="/bills/create" className="mt-4 inline-block">
                <Button size="md">Create Bill</Button>
              </Link>
            </div>
          )}

          {!loading && !error && bills.length > 0 && (
            <motion.div
              className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3"
              initial="hidden"
              animate="visible"
              variants={{
                hidden: {},
                visible: {
                  transition: { staggerChildren: 0.05, delayChildren: 0.05 },
                },
              }}
            >
              {bills.map((bill, index) => {
                const total = bill.memberCount ?? 0;
                const paid = bill.paidCount ?? 0;
                const progressPercent = total > 0 ? Math.round((paid / total) * 100) : 0;
                return (
                  <motion.div
                    key={bill.id}
                    variants={{
                      hidden: { opacity: 0, y: 12 },
                      visible: {
                        opacity: 1,
                        y: 0,
                        transition: { duration: 0.3, ease: [0.25, 0.46, 0.45, 0.94] as const },
                      },
                    }}
                  >
                    <Link href={`/bills/${bill.id}`} className="group block">
                      <motion.div
                        className="rounded-xl border border-slate-200/80 bg-white p-6 shadow-sm dark:border-slate-700/50 dark:bg-slate-900/50"
                        whileHover={{ y: -2, boxShadow: "0 10px 15px -3px rgb(0 0 0 / 0.1), 0 4px 6px -4px rgb(0 0 0 / 0.1)" }}
                        transition={{ duration: 0.2 }}
                      >
                      <div className="flex items-start justify-between gap-4">
                        <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-lg bg-slate-100 dark:bg-slate-800">
                          <FileText className="h-5 w-5 text-slate-600 dark:text-slate-400" />
                        </div>
                        <ChevronRight className="h-5 w-5 shrink-0 text-slate-400 transition-transform group-hover:translate-x-0.5" />
                      </div>
                      <h3 className="mt-4 text-lg font-semibold text-slate-900 dark:text-slate-100">
                        {bill.title}
                      </h3>
                      <p className="mt-2 text-2xl font-semibold tracking-tight text-slate-900 dark:text-slate-100">
                        {formatVND(bill.totalAmount ?? 0)}
                      </p>
                      <div className="mt-4 flex items-center gap-2 text-sm text-slate-500 dark:text-slate-400">
                        <Users className="h-4 w-4" />
                        <span>
                          {paid} / {total} users paid
                        </span>
                      </div>
                      <div className="mt-4">
                        <div className="h-2 w-full overflow-hidden rounded-full bg-slate-200 dark:bg-slate-700">
                          <div
                            className="h-full rounded-full bg-emerald-500 transition-all duration-300"
                            style={{ width: `${progressPercent}%` }}
                          />
                        </div>
                      </div>
                      <div className="mt-4">
                        <span className="inline-flex w-full justify-center rounded-xl border border-slate-200/80 bg-slate-100 px-4 py-2 text-sm font-medium text-slate-700 transition-colors group-hover:bg-slate-200 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-200 dark:group-hover:bg-slate-700">
                          View details
                        </span>
                      </div>
                      </motion.div>
                    </Link>
                  </motion.div>
                );
              })}
            </motion.div>
          )}
        </div>
      </div>
    </>
  );
}
