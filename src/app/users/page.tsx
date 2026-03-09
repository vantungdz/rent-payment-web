"use client";

import { useState, useCallback, useEffect } from "react";
import { UserPlus, Pencil, Trash2, User } from "lucide-react";
import {
  fetchUsers,
  createUser,
  updateUser,
  deleteUser,
} from "@/services/api";
import { PageHeader } from "@/components/ui/PageHeader";
import { Button } from "@/components/ui/Button";
import {
  ModernTable,
  ModernTableHeader,
  ModernTableBody,
  ModernTableRow,
  ModernTableCell,
} from "@/components/ui/ModernTable";
import type { User as UserType } from "@/types";
import type { UserRole } from "@/types";

function RoleBadge({ role }: { role: UserRole }) {
  const isAdmin = role === "admin";
  return (
    <span
      className={`inline-flex items-center rounded-full px-2.5 py-1 text-xs font-medium ${
        isAdmin
          ? "bg-slate-100 text-slate-700 dark:bg-slate-700/50 dark:text-slate-300"
          : "bg-slate-50 text-slate-600 dark:bg-slate-800/50 dark:text-slate-400"
      }`}
    >
      {role}
    </span>
  );
}

function Avatar({ name }: { name: string }) {
  const initial = name.trim().charAt(0).toUpperCase() || "?";
  return (
    <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-slate-200 text-sm font-medium text-slate-600 dark:bg-slate-700 dark:text-slate-300">
      {initial}
    </div>
  );
}

export default function UsersPage() {
  const [users, setUsers] = useState<UserType[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [addModalOpen, setAddModalOpen] = useState(false);
  const [editUser, setEditUser] = useState<UserType | null>(null);
  const [deleteUserTarget, setDeleteUserTarget] = useState<UserType | null>(null);
  const [submitting, setSubmitting] = useState(false);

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

  const handleCreate = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const form = e.currentTarget;
    const name = (form.elements.namedItem("add-name") as HTMLInputElement)?.value?.trim();
    const email = (form.elements.namedItem("add-email") as HTMLInputElement)?.value?.trim() ?? "";
    const password = (form.elements.namedItem("add-password") as HTMLInputElement)?.value ?? "";
    const role = (form.elements.namedItem("add-role") as HTMLSelectElement)?.value as UserRole;
    if (!name) return;
    if (!password || password.length < 6) {
      setError("Password is required (min 6 characters)");
      return;
    }
    setSubmitting(true);
    setError(null);
    try {
      await createUser({ name, email, password, role });
      setAddModalOpen(false);
      await loadUsers();
    } catch (err) {
      setError(err instanceof Error ? err.message : "Failed to create user");
    } finally {
      setSubmitting(false);
    }
  };

  const handleSaveEdit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    if (!editUser) return;
    const form = e.currentTarget;
    const name = (form.elements.namedItem("edit-name") as HTMLInputElement)?.value?.trim();
    const email = (form.elements.namedItem("edit-email") as HTMLInputElement)?.value?.trim() ?? "";
    const password = (form.elements.namedItem("edit-password") as HTMLInputElement)?.value?.trim() ?? "";
    const role = (form.elements.namedItem("edit-role") as HTMLSelectElement)?.value as UserRole;
    if (!name) return;
    const payload: { name: string; email: string; role: UserRole; password?: string } = { name, email, role };
    if (password.length > 0) {
      if (password.length < 6) {
        setError("Password must be at least 6 characters");
        return;
      }
      payload.password = password;
    }
    setSubmitting(true);
    setError(null);
    try {
      await updateUser(editUser.id, payload);
      setEditUser(null);
      await loadUsers();
    } catch (err) {
      setError(err instanceof Error ? err.message : "Failed to update user");
    } finally {
      setSubmitting(false);
    }
  };

  const handleConfirmDelete = async () => {
    if (!deleteUserTarget) return;
    setSubmitting(true);
    try {
      await deleteUser(deleteUserTarget.id);
      setDeleteUserTarget(null);
      await loadUsers();
    } catch (err) {
      setError(err instanceof Error ? err.message : "Failed to delete user");
    } finally {
      setSubmitting(false);
    }
  };

  const inputClass =
    "w-full rounded-xl border border-slate-200 bg-white px-4 py-2.5 text-slate-900 placeholder-slate-400 focus:border-slate-400 focus:outline-none focus:ring-2 focus:ring-slate-400/20 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-100 dark:placeholder-slate-500";

  return (
    <>
      <PageHeader
        title="Users"
        description="Manage users who can share rent bills"
        action={
          <Button onClick={() => setAddModalOpen(true)}>
            <UserPlus className="h-4 w-4" />
            Add User
          </Button>
        }
      />
      <div className="flex-1 p-6">
        <div className="mx-auto max-w-7xl">
          {loading && (
            <p className="text-sm text-slate-500 dark:text-slate-400">
              Loading...
            </p>
          )}
          {error && !addModalOpen && !editUser && !deleteUserTarget && (
            <p className="mb-4 text-sm text-red-600 dark:text-red-400">
              {error}
            </p>
          )}

          {!loading && (
            <ModernTable>
              <table className="w-full min-w-[500px] border-collapse">
                <ModernTableHeader>
                  <tr>
                    <ModernTableCell header>User</ModernTableCell>
                    <ModernTableCell header>Email</ModernTableCell>
                    <ModernTableCell header>Role</ModernTableCell>
                    <ModernTableCell header align="right">
                      Actions
                    </ModernTableCell>
                  </tr>
                </ModernTableHeader>
                <ModernTableBody>
                  {users.map((user, index) => (
                    <ModernTableRow key={user.id} zebra index={index} animate>
                      <ModernTableCell>
                        <div className="flex items-center gap-3">
                          <Avatar name={user.name} />
                          <span className="font-medium text-slate-900 dark:text-slate-100">
                            {user.name}
                          </span>
                        </div>
                      </ModernTableCell>
                      <ModernTableCell>
                        <span className="text-slate-600 dark:text-slate-400">
                          {user.email ?? "—"}
                        </span>
                      </ModernTableCell>
                      <ModernTableCell>
                        <RoleBadge role={user.role ?? "member"} />
                      </ModernTableCell>
                      <ModernTableCell align="right">
                        <div className="flex justify-end gap-2">
                          <Button
                            size="sm"
                            variant="secondary"
                            onClick={() => setEditUser(user)}
                          >
                            <Pencil className="h-3.5 w-3.5" />
                            Edit
                          </Button>
                          <Button
                            size="sm"
                            variant="danger"
                            onClick={() => setDeleteUserTarget(user)}
                          >
                            <Trash2 className="h-3.5 w-3.5" />
                            Delete
                          </Button>
                        </div>
                      </ModernTableCell>
                    </ModernTableRow>
                  ))}
                </ModernTableBody>
              </table>
            </ModernTable>
          )}
        </div>
      </div>

      {/* Add User Modal */}
      {addModalOpen && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/50 p-4 backdrop-blur-sm"
          role="dialog"
          aria-modal="true"
          aria-labelledby="add-user-title"
        >
          <div className="w-full max-w-md rounded-xl border border-slate-200/80 bg-white p-6 shadow-xl dark:border-slate-700 dark:bg-slate-900">
            <h2
              id="add-user-title"
              className="text-lg font-semibold text-slate-900 dark:text-slate-100"
            >
              Add User
            </h2>
            <form onSubmit={handleCreate} className="mt-6 space-y-4">
              <div>
                <label
                  htmlFor="add-name"
                  className="mb-1.5 block text-sm font-medium text-slate-700 dark:text-slate-300"
                >
                  Name
                </label>
                <input
                  id="add-name"
                  name="add-name"
                  type="text"
                  required
                  className={inputClass}
                />
              </div>
              <div>
                <label
                  htmlFor="add-email"
                  className="mb-1.5 block text-sm font-medium text-slate-700 dark:text-slate-300"
                >
                  Email
                </label>
                <input
                  id="add-email"
                  name="add-email"
                  type="email"
                  className={inputClass}
                />
              </div>
              <div>
                <label
                  htmlFor="add-password"
                  className="mb-1.5 block text-sm font-medium text-slate-700 dark:text-slate-300"
                >
                  Password
                </label>
                <input
                  id="add-password"
                  name="add-password"
                  type="password"
                  required
                  minLength={6}
                  autoComplete="new-password"
                  placeholder="Min 6 characters"
                  className={inputClass}
                />
              </div>
              <div>
                <label
                  htmlFor="add-role"
                  className="mb-1.5 block text-sm font-medium text-slate-700 dark:text-slate-300"
                >
                  Role
                </label>
                <select
                  id="add-role"
                  name="add-role"
                  className={inputClass}
                >
                  <option value="member">member</option>
                  <option value="admin">admin</option>
                </select>
              </div>
              <div className="flex justify-end gap-2 pt-2">
                <Button
                  type="button"
                  variant="secondary"
                  onClick={() => setAddModalOpen(false)}
                >
                  Cancel
                </Button>
                <Button type="submit" disabled={submitting}>
                  {submitting ? "Creating..." : "Create User"}
                </Button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Edit User Modal */}
      {editUser && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/50 p-4 backdrop-blur-sm"
          role="dialog"
          aria-modal="true"
          aria-labelledby="edit-user-title"
        >
          <div className="w-full max-w-md rounded-xl border border-slate-200/80 bg-white p-6 shadow-xl dark:border-slate-700 dark:bg-slate-900">
            <h2
              id="edit-user-title"
              className="text-lg font-semibold text-slate-900 dark:text-slate-100"
            >
              Edit User
            </h2>
            <form onSubmit={handleSaveEdit} className="mt-6 space-y-4">
              <div>
                <label
                  htmlFor="edit-name"
                  className="mb-1.5 block text-sm font-medium text-slate-700 dark:text-slate-300"
                >
                  Name
                </label>
                <input
                  id="edit-name"
                  name="edit-name"
                  type="text"
                  required
                  defaultValue={editUser.name}
                  className={inputClass}
                />
              </div>
              <div>
                <label
                  htmlFor="edit-email"
                  className="mb-1.5 block text-sm font-medium text-slate-700 dark:text-slate-300"
                >
                  Email
                </label>
                <input
                  id="edit-email"
                  name="edit-email"
                  type="email"
                  defaultValue={editUser.email ?? ""}
                  className={inputClass}
                />
              </div>
              <div>
                <label
                  htmlFor="edit-password"
                  className="mb-1.5 block text-sm font-medium text-slate-700 dark:text-slate-300"
                >
                  New password
                </label>
                <input
                  id="edit-password"
                  name="edit-password"
                  type="password"
                  minLength={6}
                  autoComplete="new-password"
                  placeholder="Leave blank to keep current password"
                  className={inputClass}
                />
              </div>
              <div>
                <label
                  htmlFor="edit-role"
                  className="mb-1.5 block text-sm font-medium text-slate-700 dark:text-slate-300"
                >
                  Role
                </label>
                <select
                  id="edit-role"
                  name="edit-role"
                  defaultValue={editUser.role ?? "member"}
                  className={inputClass}
                >
                  <option value="member">member</option>
                  <option value="admin">admin</option>
                </select>
              </div>
              <div className="flex justify-end gap-2 pt-2">
                <Button
                  type="button"
                  variant="secondary"
                  onClick={() => setEditUser(null)}
                >
                  Cancel
                </Button>
                <Button type="submit" disabled={submitting}>
                  {submitting ? "Saving..." : "Save Changes"}
                </Button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Delete confirmation modal */}
      {deleteUserTarget && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/50 p-4 backdrop-blur-sm"
          role="dialog"
          aria-modal="true"
          aria-labelledby="delete-user-title"
        >
          <div className="w-full max-w-md rounded-xl border border-slate-200/80 bg-white p-6 shadow-xl dark:border-slate-700 dark:bg-slate-900">
            <h2
              id="delete-user-title"
              className="text-lg font-semibold text-slate-900 dark:text-slate-100"
            >
              Delete User
            </h2>
            <p className="mt-2 text-sm text-slate-600 dark:text-slate-400">
              Are you sure you want to delete this user?
            </p>
            <p className="mt-1 font-medium text-slate-900 dark:text-slate-100">
              {deleteUserTarget.name}
              {deleteUserTarget.email
                ? ` (${deleteUserTarget.email})`
                : ""}
            </p>
            <div className="mt-6 flex justify-end gap-2">
              <Button
                variant="secondary"
                onClick={() => setDeleteUserTarget(null)}
              >
                Cancel
              </Button>
              <Button
                variant="danger"
                onClick={handleConfirmDelete}
                disabled={submitting}
              >
                {submitting ? "Deleting..." : "Delete"}
              </Button>
            </div>
          </div>
        </div>
      )}
    </>
  );
}
