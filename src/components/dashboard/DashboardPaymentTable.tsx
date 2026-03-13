"use client";

import { motion } from "framer-motion";
import type { DashboardUserStat, BillMemberStatus } from "@/types";
import { formatVND } from "@/utils/currency";
import { StatusBadge } from "@/components/ui/StatusBadge";
import {
  ModernTable,
  ModernTableHeader,
  ModernTableBody,
  ModernTableRow,
  ModernTableCell,
} from "@/components/ui/ModernTable";

type DashboardPaymentTableProps = {
  userStats: DashboardUserStat[];
};

export function DashboardPaymentTable({ userStats }: DashboardPaymentTableProps) {
  return (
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
              <ModernTableCell header>Total Owed</ModernTableCell>
              <ModernTableCell header>Total Paid</ModernTableCell>
              <ModernTableCell header>Status</ModernTableCell>
            </tr>
          </ModernTableHeader>
          <ModernTableBody>
            {userStats.map((row, index) => {
              const status = row.displayStatus as BillMemberStatus;
              return (
                <ModernTableRow key={row.userId} zebra index={index} animate>
                  <ModernTableCell>
                    <span className="font-medium text-slate-900 dark:text-slate-100">
                      {row.userName}
                    </span>
                  </ModernTableCell>
                  <ModernTableCell>{formatVND(row.totalOwed)}</ModernTableCell>
                  <ModernTableCell>{formatVND(row.totalPaid)}</ModernTableCell>
                  <ModernTableCell>
                    <StatusBadge status={status} />
                  </ModernTableCell>
                </ModernTableRow>
              );
            })}
          </ModernTableBody>
        </table>
      </ModernTable>
    </motion.div>
  );
}
