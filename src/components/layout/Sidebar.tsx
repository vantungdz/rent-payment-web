"use client";

import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import { motion } from "framer-motion";
import {
  LayoutDashboard,
  FileText,
  Users,
  LogOut,
  Receipt,
} from "lucide-react";
import { Button } from "@/components/ui/Button";

type User = { id: string; name: string; role: "admin" | "member" };

const adminNavItems = [
  { href: "/dashboard", label: "Dashboard", icon: LayoutDashboard },
  { href: "/bills", label: "Bills", icon: FileText },
  { href: "/users", label: "Users", icon: Users },
];

const memberNavItems = [
  { href: "/member/bills", label: "My Bills", icon: Receipt },
];

function getToken(): string | null {
  if (typeof window === "undefined") return null;
  return localStorage.getItem("token");
}

function clearAuth(): void {
  if (typeof window === "undefined") return;
  localStorage.removeItem("token");
  localStorage.removeItem("user");
  document.cookie = "token=; path=/; max-age=0";
}

export function Sidebar() {
  const pathname = usePathname();
  const router = useRouter();
  const [user, setUser] = useState<User | null>(null);

  useEffect(() => {
    const token = getToken();
    if (!token) {
      router.replace("/login");
      return;
    }
    fetch("/api/auth/me", {
      headers: { Authorization: `Bearer ${token}` },
    })
      .then((res) => {
        if (!res.ok) {
          clearAuth();
          router.replace("/login");
          return null;
        }
        return res.json();
      })
      .then((data) => {
        if (data?.user) setUser(data.user);
      })
      .catch(() => {
        clearAuth();
        router.replace("/login");
      });
  }, [router]);

  function handleLogout() {
    clearAuth();
    router.replace("/login");
    router.refresh();
  }

  const navItems = user?.role === "admin" ? adminNavItems : memberNavItems;

  return (
    <aside className="fixed left-0 top-0 z-40 flex h-screen w-64 flex-col border-r border-slate-200/80 bg-white dark:border-slate-800 dark:bg-slate-900/50">
      <div className="flex h-16 shrink-0 items-center border-b border-slate-200/80 px-6 dark:border-slate-800">
        <Link
          href={user?.role === "admin" ? "/dashboard" : "/member/bills"}
          className="flex items-center gap-2 text-lg font-semibold text-slate-900 dark:text-slate-100"
        >
          <motion.span
            className="flex h-8 w-8 items-center justify-center rounded-lg bg-slate-900 text-white dark:bg-slate-100 dark:text-slate-900"
            whileHover={{ scale: 1.05 }}
            whileTap={{ scale: 0.98 }}
            transition={{ duration: 0.2 }}
          >
            <Receipt className="h-4 w-4" />
          </motion.span>
          Rent Payment
        </Link>
      </div>
      <nav className="flex-1 space-y-0.5 overflow-y-auto px-4 py-6">
        {navItems.map((item) => {
          const isActive =
            pathname === item.href || pathname.startsWith(`${item.href}/`);
          const Icon = item.icon;
          return (
            <Link key={item.href} href={item.href} className="relative block">
              <motion.span
                className={`
                  flex items-center gap-3 rounded-xl px-3 py-2.5 text-sm font-medium
                  transition-colors duration-200
                  ${
                    isActive
                      ? "bg-slate-100 text-slate-900 dark:bg-slate-800 dark:text-slate-100"
                      : "text-slate-600 hover:bg-slate-50 dark:text-slate-400 dark:hover:bg-slate-800/50 dark:hover:text-slate-100"
                  }
                `}
                whileTap={{ scale: 0.99 }}
                transition={{ duration: 0.2 }}
              >
                <motion.span
                  whileHover={{ scale: 1.08 }}
                  transition={{ duration: 0.2 }}
                  className="flex shrink-0"
                >
                  <Icon
                    className="h-5 w-5"
                    strokeWidth={1.5}
                    aria-hidden
                  />
                </motion.span>
                {item.label}
              </motion.span>
            </Link>
          );
        })}
      </nav>
      <div className="border-t border-slate-200/80 p-4 dark:border-slate-800">
        {user && (
          <p className="mb-2 truncate px-3 text-xs text-slate-500 dark:text-slate-400">
            {user.name}
          </p>
        )}
        <motion.div whileHover={{ x: 2 }} transition={{ duration: 0.2 }}>
          <Button
            variant="ghost"
            size="sm"
            className="w-full justify-start gap-2"
            onClick={handleLogout}
          >
            <LogOut className="h-4 w-4" />
            Logout
          </Button>
        </motion.div>
      </div>
    </aside>
  );
}
