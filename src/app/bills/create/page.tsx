"use client";

import { useState, useCallback, useEffect } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { fetchUsers, createBill } from "@/services/api";
import { formatVND } from "@/utils/currency";
import { Header } from "@/components/layout/Header";
import { Card, CardContent, CardHeader } from "@/components/ui/Card";
import { Button } from "@/components/ui/Button";
import type { User } from "@/types";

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
      <Header
        title="Create Bill"
        description="Add a new bill and split rent between selected users."
      />
      <div className="flex-1 p-8">
        <div className="max-w-xl">
          <Card>
            <form onSubmit={handleSubmit}>
              <CardHeader title="Bill details" />
              <CardContent className="space-y-4">
                <div>
                  <label
                    htmlFor="title"
                    className="mb-1 block text-sm font-medium text-neutral-700 dark:text-neutral-300"
                  >
                    Title
                  </label>
                  <input
                    id="title"
                    type="text"
                    value={title}
                    onChange={(e) => setTitle(e.target.value)}
                    placeholder="e.g. Rent April 2026"
                    className="w-full rounded-lg border border-neutral-300 bg-white px-3 py-2 text-neutral-900 placeholder-neutral-400 focus:border-black focus:outline-none focus:ring-1 focus:ring-black dark:border-neutral-600 dark:bg-neutral-800 dark:text-neutral-100 dark:placeholder-neutral-500 dark:focus:border-white dark:focus:ring-white"
                  />
                </div>
                <div>
                  <label
                    htmlFor="totalAmount"
                    className="mb-1 block text-sm font-medium text-neutral-700 dark:text-neutral-300"
                  >
                    Total Amount (VND)
                  </label>
                  <input
                    id="totalAmount"
                    type="number"
                    min={1}
                    value={totalAmount}
                    onChange={(e) => setTotalAmount(e.target.value)}
                    placeholder="e.g. 10000000"
                    className="w-full rounded-lg border border-neutral-300 bg-white px-3 py-2 text-neutral-900 placeholder-neutral-400 focus:border-black focus:outline-none focus:ring-1 focus:ring-black dark:border-neutral-600 dark:bg-neutral-800 dark:text-neutral-100 dark:placeholder-neutral-500 dark:focus:border-white dark:focus:ring-white"
                  />
                </div>
              </CardContent>

              <CardHeader title="Select users" description="Choose who will share this bill." />
              <CardContent className="space-y-3">
                {loading && (
                  <p className="text-sm text-neutral-500 dark:text-neutral-400">
                    Loading users...
                  </p>
                )}
                {!loading && users.length === 0 && (
                  <p className="text-sm text-neutral-500 dark:text-neutral-400">
                    No users found. Add users first.
                  </p>
                )}
                {!loading && users.length > 0 && (
                  <>
                    <label className="flex cursor-pointer items-center gap-3 rounded-lg py-2 hover:bg-neutral-50 dark:hover:bg-neutral-800">
                      <input
                        type="checkbox"
                        checked={allSelected}
                        onChange={toggleSelectAll}
                        className="h-4 w-4 rounded border-neutral-300 text-black focus:ring-black dark:border-neutral-600 dark:bg-neutral-800 dark:focus:ring-white"
                      />
                      <span className="text-sm font-medium text-neutral-900 dark:text-neutral-100">
                        Select All
                      </span>
                    </label>
                    <ul className="space-y-1 border-t border-neutral-200 pt-2 dark:border-neutral-700">
                      {users.map((user) => (
                        <li key={user.id}>
                          <label className="flex cursor-pointer items-center gap-3 rounded-lg py-2 hover:bg-neutral-50 dark:hover:bg-neutral-800">
                            <input
                              type="checkbox"
                              checked={selectedIds.has(user.id)}
                              onChange={() => toggleUser(user.id)}
                              className="h-4 w-4 rounded border-neutral-300 text-black focus:ring-black dark:border-neutral-600 dark:bg-neutral-800 dark:focus:ring-white"
                            />
                            <span className="text-sm text-neutral-900 dark:text-neutral-100">
                              {user.name}
                            </span>
                          </label>
                        </li>
                      ))}
                    </ul>
                  </>
                )}

                {selectedIds.size > 0 && perUser > 0 && (
                  <p className="mt-3 text-sm text-neutral-600 dark:text-neutral-400">
                    Each person: <strong>{formatVND(perUser)}</strong>
                  </p>
                )}
              </CardContent>

              <CardContent className="flex flex-wrap items-center gap-3 border-t border-neutral-200 pt-4 dark:border-neutral-800">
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
    </>
  );
}
