"use client";

import { motion } from "framer-motion";

type AnimatedProgressBarProps = {
  percent: number;
  className?: string;
  barClassName?: string;
};

export function AnimatedProgressBar({
  percent,
  className = "",
  barClassName = "",
}: AnimatedProgressBarProps) {
  return (
    <div className={`space-y-3 ${className}`}>
      <div className="h-3 w-full overflow-hidden rounded-full bg-slate-200 dark:bg-slate-700">
        <motion.div
          className={`h-full rounded-full bg-emerald-500 ${barClassName}`}
          initial={{ width: 0 }}
          animate={{ width: `${Math.min(100, Math.max(0, percent))}%` }}
          transition={{ duration: 0.6, ease: [0.25, 0.46, 0.45, 0.94] as const }}
        />
      </div>
      <motion.p
        className="text-sm font-medium text-slate-600 dark:text-slate-400"
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        transition={{ delay: 0.3, duration: 0.25 }}
      >
        {percent}% complete
      </motion.p>
    </div>
  );
}
