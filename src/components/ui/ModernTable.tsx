"use client";

import { motion } from "framer-motion";

type ModernTableProps = {
  children: React.ReactNode;
  className?: string;
};

export function ModernTable({ children, className = "" }: ModernTableProps) {
  return (
    <div
      className={`overflow-hidden rounded-xl border border-slate-200/80 bg-white shadow-sm dark:border-slate-700/50 dark:bg-slate-900/50 ${className}`}
    >
      {children}
    </div>
  );
}

export function ModernTableHeader({
  children,
  className = "",
}: {
  children: React.ReactNode;
  className?: string;
}) {
  return (
    <thead
      className={`border-b border-slate-200 bg-slate-50/80 dark:border-slate-700 dark:bg-slate-800/30 ${className}`}
    >
      {children}
    </thead>
  );
}

export function ModernTableBody({
  children,
  className = "",
}: {
  children: React.ReactNode;
  className?: string;
}) {
  return (
    <tbody className="divide-y divide-slate-200 dark:divide-slate-700">
      {children}
    </tbody>
  );
}

const rowVariants = {
  hidden: { opacity: 0 },
  visible: (i: number) => ({
    opacity: 1,
    transition: {
      delay: i * 0.03,
      duration: 0.25,
      ease: [0.25, 0.46, 0.45, 0.94] as const,
    },
  }),
};

export function ModernTableRow({
  children,
  className = "",
  zebra = false,
  index = 0,
  animate = false,
}: {
  children: React.ReactNode;
  className?: string;
  zebra?: boolean;
  index?: number;
  animate?: boolean;
}) {
  const zebraBg =
    zebra && index % 2 === 1
      ? "bg-slate-50/50 dark:bg-slate-800/20"
      : "bg-white dark:bg-slate-900/50";

  const content = (
    <>
      {children}
    </>
  );

  if (animate) {
    return (
      <motion.tr
        className={`transition-colors duration-200 hover:bg-slate-50 dark:hover:bg-slate-800/40 ${zebraBg} ${className}`}
        custom={index}
        initial="hidden"
        animate="visible"
        variants={rowVariants}
      >
        {content}
      </motion.tr>
    );
  }

  return (
    <tr
      className={`transition-colors duration-200 hover:bg-slate-50 dark:hover:bg-slate-800/40 ${zebraBg} ${className}`}
    >
      {content}
    </tr>
  );
}

export function ModernTableCell({
  children,
  className = "",
  header = false,
  align = "left",
}: {
  children: React.ReactNode;
  className?: string;
  header?: boolean;
  align?: "left" | "right" | "center";
}) {
  const alignClass =
    align === "right"
      ? "text-right"
      : align === "center"
        ? "text-center"
        : "text-left";
  if (header) {
    return (
      <th
        className={`px-6 py-4 text-xs font-semibold uppercase tracking-wider text-slate-500 dark:text-slate-400 ${alignClass} ${className}`}
      >
        {children}
      </th>
    );
  }
  return (
    <td
      className={`px-6 py-4 text-sm text-slate-700 dark:text-slate-300 ${alignClass} ${className}`}
    >
      {children}
    </td>
  );
}
