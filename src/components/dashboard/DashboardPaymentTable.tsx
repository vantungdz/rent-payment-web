"use client";

import { useState } from "react";
import { motion } from "framer-motion";
import type { BillSplit, BillMemberStatus } from "@/types";
import { formatVND } from "@/utils/currency";
import { Button } from "@/components/ui/Button";
import { StatusBadge } from "@/components/ui/StatusBadge";
import { PayQRCode } from "@/components/bills/PayQRCode";
import {
  ModernTable,
  ModernTableHeader,
  ModernTableBody,
  ModernTableRow,
  ModernTableCell,
} from "@/components/ui/ModernTable";

type DashboardPaymentTableProps = {
  splits: BillSplit[];
};

export function DashboardPaymentTable({ splits }: DashboardPaymentTableProps) {
  const [qrSplit, setQrSplit] = useState<BillSplit | null>(null);

  return (
    <>
      <motion.div
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        transition={{ duration: 0.3, delay: 0.1 }}
      >
        <ModernTable>
        <table className="w-full min-w-[400px] border-collapse">
          <ModernTableHeader>
            <tr>
              <ModernTableCell header>User</ModernTableCell>
              <ModernTableCell header>Amount</ModernTableCell>
              <ModernTableCell header>Status</ModernTableCell>
              <ModernTableCell header align="right">
                Action
              </ModernTableCell>
            </tr>
          </ModernTableHeader>
          <ModernTableBody>
            {splits.map((split, index) => {
              const status = (split.status ?? "pending") as BillMemberStatus;
              const canPay = status === "pending";
              return (
                <ModernTableRow key={split.id} zebra index={index} animate>
                  <ModernTableCell>
                    <span className="font-medium text-slate-900 dark:text-slate-100">
                      {split.userName}
                    </span>
                  </ModernTableCell>
                  <ModernTableCell>{formatVND(split.amount)}</ModernTableCell>
                  <ModernTableCell>
                    <StatusBadge status={status} />
                  </ModernTableCell>
                  <ModernTableCell align="right">
                    {canPay && (
                      <Button size="sm" onClick={() => setQrSplit(split)}>
                        Pay
                      </Button>
                    )}
                  </ModernTableCell>
                </ModernTableRow>
              );
            })}
          </ModernTableBody>
        </table>
      </ModernTable>
      </motion.div>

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
