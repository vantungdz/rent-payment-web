"use client";

import { motion } from "framer-motion";
import {
  Banknote,
  Users,
  UserCheck,
  UserX,
  Clock,
  type LucideIcon,
} from "lucide-react";

export type StatCardIconName =
  | "banknote"
  | "users"
  | "userCheck"
  | "userX"
  | "clock";

const iconMap: Record<StatCardIconName, LucideIcon> = {
  banknote: Banknote,
  users: Users,
  userCheck: UserCheck,
  userX: UserX,
  clock: Clock,
};

type StatCardProps = {
  label: string;
  value: React.ReactNode;
  icon: StatCardIconName;
  indicator?: "default" | "success" | "warning" | "muted";
  className?: string;
};

const indicatorColors = {
  default: "bg-slate-500/10 text-slate-700 dark:text-slate-300",
  success: "bg-emerald-500/10 text-emerald-700 dark:text-emerald-400",
  warning: "bg-amber-500/10 text-amber-700 dark:text-amber-400",
  muted: "bg-neutral-500/10 text-neutral-600 dark:text-neutral-400",
};

export function StatCard({
  label,
  value,
  icon: iconName,
  indicator = "default",
  className = "",
}: StatCardProps) {
  const Icon = iconMap[iconName] ?? iconMap.banknote;

  return (
    <motion.div
      className={`flex h-full flex-col rounded-xl border border-slate-200/80 bg-white p-6 shadow-sm dark:border-slate-700/50 dark:bg-slate-900/50 ${className}`}
      whileHover={{ y: -2, transition: { duration: 0.2 } }}
      transition={{ duration: 0.2, ease: [0.25, 0.46, 0.45, 0.94] as const }}
    >
      <div className="flex min-h-0 flex-1 items-start justify-between gap-4">
        <div className="min-w-0 flex-1">
          <p className="text-sm font-medium text-slate-500 dark:text-slate-400">
            {label}
          </p>
          <p className="mt-2 min-h-[3.5rem] text-2xl font-semibold leading-tight tracking-tight text-slate-900 dark:text-slate-100">
            {value}
          </p>
        </div>
        <motion.div
          className={`flex h-10 w-10 shrink-0 items-center justify-center rounded-lg ${indicatorColors[indicator]}`}
          whileHover={{ scale: 1.05 }}
          transition={{ duration: 0.2 }}
        >
          <Icon className="h-5 w-5" strokeWidth={1.5} />
        </motion.div>
      </div>
    </motion.div>
  );
}
