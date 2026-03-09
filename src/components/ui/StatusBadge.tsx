"use client";

import { motion } from "framer-motion";
import type { BillMemberStatus } from "@/types";

export type StatusVariant = BillMemberStatus | "rejected";

const statusConfig: Record<
  StatusVariant,
  { label: string; className: string }
> = {
  pending:
    "bg-neutral-100 text-neutral-700 dark:bg-neutral-700/50 dark:text-neutral-300 border border-neutral-200/80 dark:border-neutral-600/50",
  waiting_confirmation:
    "bg-amber-50 text-amber-800 dark:bg-amber-950/50 dark:text-amber-400 border border-amber-200/80 dark:border-amber-800/50",
  paid: "bg-emerald-50 text-emerald-800 dark:bg-emerald-950/50 dark:text-emerald-400 border border-emerald-200/80 dark:border-emerald-800/50",
  rejected:
    "bg-red-50 text-red-700 dark:bg-red-950/50 dark:text-red-400 border border-red-200/80 dark:border-red-800/50",
};

const statusLabels: Record<StatusVariant, string> = {
  pending: "Pending",
  waiting_confirmation: "Waiting confirmation",
  paid: "Paid",
  rejected: "Rejected",
};

type StatusBadgeProps = {
  status: StatusVariant | string;
  className?: string;
};

export function StatusBadge({ status, className = "" }: StatusBadgeProps) {
  const variant = (status in statusConfig ? status : "pending") as StatusVariant;
  const config = statusConfig[variant];
  const label = statusLabels[variant] ?? String(status);
  const shouldPulse = variant === "waiting_confirmation";

  return (
    <motion.span
      className={`inline-flex items-center rounded-full px-2.5 py-1 text-xs font-medium transition-colors ${config.className} ${className}`}
      animate={
        shouldPulse
          ? {
              boxShadow: [
                "0 0 0 0 rgba(245, 158, 11, 0)",
                "0 0 0 4px rgba(245, 158, 11, 0.15)",
                "0 0 0 0 rgba(245, 158, 11, 0)",
              ],
            }
          : undefined
      }
      transition={
        shouldPulse
          ? { duration: 2, repeat: Infinity, ease: "easeInOut" }
          : undefined
      }
    >
      {label}
    </motion.span>
  );
}
