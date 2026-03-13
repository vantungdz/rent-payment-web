"use client";

import { useState, useCallback, useEffect } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { fetchUsers, createBill } from "@/services/api";
import { formatVND, formatVNDInput, parseVNDInput } from "@/utils/currency";
import { PageHeader } from "@/components/ui/PageHeader";
import { Card, CardContent, CardHeader } from "@/components/ui/Card";
import { Button } from "@/components/ui/Button";
import type { User } from "@/types";

const inputClass =
  "w-full rounded-xl border border-slate-200 bg-white px-4 py-2.5 text-slate-900 placeholder-slate-400 focus:border-slate-400 focus:outline-none focus:ring-2 focus:ring-slate-400/20 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-100 dark:placeholder-slate-500";

export default function CreateBillPage() {
  const router = useRouter();
  const [title, setTitle] = useState("");
  const [totalAmount, setTotalAmount] = useState("");
  const [selectedIds, setSelectedIds] = useState<Set<string>>(new Set());
  const [users, setUsers] = useState<User[]>([]);
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const loadUsers = useCallback(async () => {
    try {
      setError(null);
      const data = await fetchUsers();
      setUsers(Array.isArray(data) ? data : []);
    } catch (e) {
      setError(e instanceof Error ? e.message : "Failed to load users");
      setUsers([]);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadUsers();
  }, [loadUsers]);

  const allSelected = users.length > 0 && selectedIds.size === users.length;
  const toggleSelectAll = () => {
    if (allSelected) {
      setSelectedIds(new Set());
    } else {
      setSelectedIds(new Set(users.map((u) => u.id)));
    }
  };

  const toggleUser = (id: string) => {
    setSelectedIds((prev) => {
      const next = new Set(prev);
      if (next.has(id)) next.delete(id);
      else next.add(id);
      return next;
    });
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    const amount = Number(totalAmount);
    if (!title.trim()) {
      setError("Please enter a title.");
      return;
    }
    if (!Number.isFinite(amount) || amount <= 0) {
      setError("Please enter a valid total amount.");
      return;
    }
    if (selectedIds.size === 0) {
      setError("Please select at least one user.");
      return;
    }
    setSubmitting(true);
    try {
      await createBill({
        title: title.trim(),
        totalAmount: amount,
        userIds: Array.from(selectedIds),
      });
      router.push("/bills");
    } catch (e) {
      setError(e instanceof Error ? e.message : "Failed to create bill");
    } finally {
      setSubmitting(false);
    }
  };

  const amountNum = Number(totalAmount);
  const perUser =
    selectedIds.size > 0 && Number.isFinite(amountNum) && amountNum > 0
      ? Math.floor(amountNum / selectedIds.size)
      : 0;

  return (
    <>
      <PageHeader
        title="Create Bill"
        description="Add a new bill and split rent between selected users."
      />
      <div className="flex-1 p-6">
        <div className="mx-auto max-w-7xl">
          <div className="max-w-xl">
            <Card>
              <form onSubmit={handleSubmit}>
                <CardHeader title="Bill details" />
                <CardContent className="space-y-4">
                  <div>
                    <label
                      htmlFor="title"
                      className="mb-1.5 block text-sm font-medium text-slate-700 dark:text-slate-300"
                    >
                      Title
                    </label>
                    <input
                      id="title"
                      type="text"
                      value={title}
                      onChange={(e) => setTitle(e.target.value)}
                      placeholder="e.g. Rent April 2026"
                      className={inputClass}
                    />
                  </div>
                  <div>
                    <label
                      htmlFor="totalAmount"
                      className="mb-1.5 block text-sm font-medium text-slate-700 dark:text-slate-300"
                    >
                      Total Amount (VND)
                    </label>
                    <input
                      id="totalAmount"
                      type="text"
                      inputMode="numeric"
                      autoComplete="off"
                      value={totalAmount ? formatVNDInput(totalAmount) : ""}
                      onChange={(e) => setTotalAmount(parseVNDInput(e.target.value))}
                      placeholder="e.g. 10.000.000"
                      className={inputClass}
                    />
                  </div>
                </CardContent>

                <CardHeader
                  title="Select users"
                  description="Choose who will share this bill."
                />
                <CardContent className="space-y-3">
                  {loading && (
                    <p className="text-sm text-slate-500 dark:text-slate-400">
                      Loading users...
                    </p>
                  )}
                  {!loading && users.length === 0 && (
                    <p className="text-sm text-slate-500 dark:text-slate-400">
                      No users found. Add users first.
                    </p>
                  )}
                  {!loading && users.length > 0 && (
                    <>
                      <label className="flex cursor-pointer items-center gap-3 rounded-xl py-2 hover:bg-slate-50 dark:hover:bg-slate-800/30">
                        <input
                          type="checkbox"
                          checked={allSelected}
                          onChange={toggleSelectAll}
                          className="h-4 w-4 rounded border-slate-300 text-slate-900 focus:ring-slate-400 dark:border-slate-600 dark:bg-slate-800"
                        />
                        <span className="text-sm font-medium text-slate-900 dark:text-slate-100">
                          Select All
                        </span>
                      </label>
                      <ul className="space-y-1 border-t border-slate-200/80 pt-2 dark:border-slate-700">
                        {users.map((user) => (
                          <li key={user.id}>
                            <label className="flex cursor-pointer items-center gap-3 rounded-xl py-2 hover:bg-slate-50 dark:hover:bg-slate-800/30">
                              <input
                                type="checkbox"
                                checked={selectedIds.has(user.id)}
                                onChange={() => toggleUser(user.id)}
                                className="h-4 w-4 rounded border-slate-300 text-slate-900 focus:ring-slate-400 dark:border-slate-600 dark:bg-slate-800"
                              />
                              <span className="text-sm text-slate-900 dark:text-slate-100">
                                {user.name}
                              </span>
                            </label>
                          </li>
                        ))}
                      </ul>
                    </>
                  )}

                  {selectedIds.size > 0 && perUser > 0 && (
                    <p className="mt-3 text-sm text-slate-600 dark:text-slate-400">
                      Each person: <strong>{formatVND(perUser)}</strong>
                    </p>
                  )}
                </CardContent>

                <CardContent className="flex flex-wrap items-center gap-3 border-t border-slate-200/80 pt-4 dark:border-slate-700">
                  {error && (
                    <p className="w-full text-sm text-red-600 dark:text-red-400">
                      {error}
                    </p>
                  )}
                  <Button type="submit" disabled={submitting || loading}>
                    {submitting ? "Creating..." : "Create Bill"}
                  </Button>
                  <Link href="/bills">
                    <Button type="button" variant="secondary">
                      Cancel
                    </Button>
                  </Link>
                </CardContent>
              </form>
            </Card>
          </div>
        </div>
      </div>
    </>
  );
}
