"use client";

import type { ButtonHTMLAttributes } from "react";
import { motion } from "framer-motion";

type ButtonVariant = "primary" | "secondary" | "ghost" | "danger";

type ButtonProps = ButtonHTMLAttributes<HTMLButtonElement> & {
  variant?: ButtonVariant;
  size?: "sm" | "md" | "lg";
  children: React.ReactNode;
};

const variantStyles: Record<ButtonVariant, string> = {
  primary:
    "bg-slate-900 text-white hover:bg-slate-800 focus:ring-slate-500/20 dark:bg-white dark:text-slate-900 dark:hover:bg-slate-100",
  secondary:
    "bg-slate-100 text-slate-700 hover:bg-slate-200 focus:ring-slate-300 dark:bg-slate-800 dark:text-slate-200 dark:hover:bg-slate-700 border border-slate-200/80 dark:border-slate-700",
  ghost:
    "bg-transparent text-slate-600 hover:bg-slate-100 focus:ring-slate-200 dark:text-slate-400 dark:hover:bg-slate-800",
  danger:
    "bg-red-600 text-white hover:bg-red-700 focus:ring-red-500/30 border border-transparent",
};

const sizeStyles = {
  sm: "px-3 py-1.5 text-xs font-medium rounded-lg",
  md: "px-4 py-2 text-sm font-medium rounded-xl",
  lg: "px-6 py-3 text-sm font-medium rounded-xl",
};

// Props that conflict with Framer Motion's motion.button (same name, different signature)
const MOTION_CONFLICT_PROPS = [
  "onDrag",
  "onDragStart",
  "onDragEnd",
  "onDragEnter",
  "onDragLeave",
  "onDragOver",
  "onAnimationStart",
  "onAnimationEnd",
  "onAnimationIteration",
] as const;

export function Button({
  variant = "primary",
  size = "md",
  className = "",
  disabled,
  type = "button",
  ...rest
}: ButtonProps) {
  const motionProps = { ...rest };
  for (const key of MOTION_CONFLICT_PROPS) {
    delete motionProps[key as keyof typeof motionProps];
  }
  return (
    <motion.button
      type={type}
      className={`
        inline-flex items-center justify-center gap-2
        focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-offset-white dark:focus:ring-offset-slate-900
        disabled:opacity-50 disabled:pointer-events-none
        ${variantStyles[variant]}
        ${sizeStyles[size]}
        ${className}
      `}
      disabled={disabled}
      whileHover={disabled ? undefined : { scale: 1.02 }}
      whileTap={disabled ? undefined : { scale: 0.98 }}
      transition={{ duration: 0.2, ease: [0.25, 0.46, 0.45, 0.94] as const }}
      {...(motionProps as React.ComponentProps<typeof motion.button>)}
    />
  );
}
