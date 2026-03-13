"use client";

import { motion } from "framer-motion";
import { StatCard } from "@/components/ui/StatCard";
import type { StatCardIconName } from "@/components/ui/StatCard";

type StatItem = {
  label: string;
  value: React.ReactNode;
  icon: StatCardIconName;
  indicator: "default" | "success" | "warning" | "muted";
};

const container = {
  hidden: { opacity: 0 },
  visible: {
    opacity: 1,
    transition: {
      staggerChildren: 0.06,
      delayChildren: 0.05,
    },
  },
};

const item = {
  hidden: { opacity: 0, y: 12 },
  visible: {
    opacity: 1,
    y: 0,
    transition: { duration: 0.3, ease: [0.25, 0.46, 0.45, 0.94] as const },
  },
};

type DashboardStatCardsProps = {
  stats: StatItem[];
};

export function DashboardStatCards({ stats }: DashboardStatCardsProps) {
  return (
    <motion.section
      className="grid gap-4 sm:grid-cols-2 lg:grid-cols-5"
      variants={container}
      initial="hidden"
      animate="visible"
    >
      {stats.map((stat) => (
        <motion.div key={stat.label} variants={item} className="h-full">
          <StatCard
            label={stat.label}
            value={stat.value}
            icon={stat.icon}
            indicator={stat.indicator}
          />
        </motion.div>
      ))}
    </motion.section>
  );
}
