"use client";

import { motion } from "framer-motion";
import { formatVND } from "@/utils/currency";
import { DashboardCard } from "@/components/ui/DashboardCard";
import type { DashboardRecentPayment } from "@/types";

const container = {
  hidden: { opacity: 0 },
  visible: {
    opacity: 1,
    transition: { staggerChildren: 0.04, delayChildren: 0.1 },
  },
};

const item = {
  hidden: { opacity: 0, x: -8 },
  visible: { opacity: 1, x: 0 },
};

type DashboardRecentActivityProps = {
  recentPayments: DashboardRecentPayment[];
};

export function DashboardRecentActivity({
  recentPayments,
}: DashboardRecentActivityProps) {
  const list = recentPayments.slice(0, 5);

  return (
    <motion.div
      initial={{ opacity: 0, y: 10 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.35, ease: [0.25, 0.46, 0.45, 0.94] as const, delay: 0.15 }}
    >
      <DashboardCard
        title="Recent Activity"
        description="Latest payments"
      >
        <motion.ul
          className="space-y-2"
          variants={container}
          initial="hidden"
          animate="visible"
        >
          {list.map((payment) => (
            <motion.li
              key={payment.id}
              variants={item}
              className="flex items-center gap-2 rounded-lg px-3 py-2 text-sm transition-colors hover:bg-slate-50 dark:hover:bg-slate-800/30"
              transition={{ duration: 0.25 }}
            >
              <span className="font-medium text-slate-900 dark:text-slate-100">
                {payment.userName}
              </span>
              <span className="text-slate-500 dark:text-slate-400">
                paid
              </span>
              <span className="font-medium text-slate-900 dark:text-slate-100">
                {formatVND(payment.amount)}
              </span>
            </motion.li>
          ))}
        </motion.ul>
      </DashboardCard>
    </motion.div>
  );
}
