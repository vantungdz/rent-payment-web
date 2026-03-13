"use client";

import { motion } from "framer-motion";
import { DashboardCard } from "@/components/ui/DashboardCard";
import { AnimatedProgressBar } from "./AnimatedProgressBar";

type DashboardProgressCardProps = {
  paidCount: number;
  totalUsers: number;
  progressPercent: number;
};

const cardVariants = {
  hidden: { opacity: 0, y: 10 },
  visible: {
    opacity: 1,
    y: 0,
    transition: { duration: 0.35, ease: [0.25, 0.46, 0.45, 0.94] as const, delay: 0.2 },
  },
};

export function DashboardProgressCard({
  paidCount,
  totalUsers,
  progressPercent,
}: DashboardProgressCardProps) {
  return (
    <motion.div variants={cardVariants} initial="hidden" animate="visible">
      <DashboardCard
        title="Payment Progress"
        description={`${paidCount} / ${totalUsers} users paid`}
      >
        <AnimatedProgressBar percent={progressPercent} />
      </DashboardCard>
    </motion.div>
  );
}
