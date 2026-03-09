"use client";

import { useState } from "react";
import type { BillSplit } from "@/types";
import { formatVND } from "@/utils/currency";
import { Button } from "@/components/ui/Button";
import { PayQRCode } from "./PayQRCode";

type BillTableProps = {
  splits: BillSplit[];
  onMarkPaid?: (split: BillSplit) => void;
  isAdmin?: boolean;
};

export function BillTable({
  splits,
  onMarkPaid,
  isAdmin = false,
}: BillTableProps) {
  const [qrSplit, setQrSplit] = useState<BillSplit | null>(null);

  return (
    <>
      <div className="overflow-hidden rounded-xl border border-neutral-200 bg-white dark:border-neutral-800 dark:bg-neutral-900">
        <table className="w-full min-w-[400px] border-collapse">
          <thead>
            <tr className="border-b border-neutral-200 bg-neutral-50 dark:border-neutral-800 dark:bg-neutral-800/50">
              <th className="px-6 py-4 text-left text-xs font-medium uppercase tracking-wider text-neutral-500 dark:text-neutral-400">
                Name
              </th>
              <th className="px-6 py-4 text-left text-xs font-medium uppercase tracking-wider text-neutral-500 dark:text-neutral-400">
                Amount
              </th>
              <th className="px-6 py-4 text-left text-xs font-medium uppercase tracking-wider text-neutral-500 dark:text-neutral-400">
                Status
              </th>
              <th className="px-6 py-4 text-right text-xs font-medium uppercase tracking-wider text-neutral-500 dark:text-neutral-400">
                Action
              </th>
            </tr>
          </thead>
          <tbody className="divide-y divide-neutral-200 dark:divide-neutral-800">
            {splits.map((split) => {
              const isPaid = split.status === "paid";
              return (
                <tr
                  key={split.id}
                  className="bg-white dark:bg-neutral-900 hover:bg-neutral-50 dark:hover:bg-neutral-800/50"
                >
                  <td className="px-6 py-4 text-sm font-medium text-neutral-900 dark:text-neutral-100">
                    {split.userName}
                  </td>
                  <td className="px-6 py-4 text-sm text-neutral-600 dark:text-neutral-300">
                    {formatVND(split.amount)}
                  </td>
                  <td className="px-6 py-4">
                    <span
                      className={`
                        inline-flex rounded-full px-2.5 py-0.5 text-xs font-medium
                        ${isPaid ? "bg-emerald-100 text-emerald-800 dark:bg-emerald-900/30 dark:text-emerald-400" : "bg-amber-100 text-amber-800 dark:bg-amber-900/30 dark:text-amber-400"}
                      `}
                    >
                      {isPaid ? "Paid" : "Pending"}
                    </span>
                  </td>
                  <td className="px-6 py-4 text-right">
                    <div className="flex justify-end gap-2">
                      {!isPaid && (
                        <Button size="sm" onClick={() => setQrSplit(split)}>
                          Pay
                        </Button>
                      )}
                      {isAdmin && !isPaid && onMarkPaid && (
                        <Button
                          size="sm"
                          variant="secondary"
                          onClick={() => onMarkPaid(split)}
                        >
                          Mark as Paid
                        </Button>
                      )}
                    </div>
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>

      {qrSplit && (
        <PayQRCode
          split={qrSplit}
          isOpen={!!qrSplit}
          onClose={() => setQrSplit(null)}
        />
      )}
    </>
  );
}
