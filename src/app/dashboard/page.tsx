import { getSplitsFromDB } from "@/lib/data";
import { formatVND } from "@/utils/currency";
import { DashboardPaymentTable } from "@/components/dashboard/DashboardPaymentTable";

export const dynamic = "force-dynamic";

export default async function DashboardPage() {
  const splits = await getSplitsFromDB();

  const totalRent = splits.reduce((sum, s) => sum + (s.amount ?? 0), 0);
  const totalUsers = splits.length;
  const paidCount = splits.filter((s) => s.status === "paid").length;
  const pendingCount = splits.filter((s) => s.status === "pending").length;
  const progressPercent = totalUsers > 0 ? Math.round((paidCount / totalUsers) * 100) : 0;

  const paidSplits = splits.filter((s) => s.status === "paid");

  return (
    <>
      {/* SECTION 1 — HEADER */}
      <header className="border-b border-neutral-200 bg-white px-8 py-6 dark:border-neutral-800 dark:bg-neutral-950">
        <h1 className="text-2xl font-semibold tracking-tight text-neutral-900 dark:text-neutral-100">
          Rent Dashboard
        </h1>
        <p className="mt-1 text-sm text-neutral-500 dark:text-neutral-400">
          Overview of rent payment status
        </p>
      </header>

      <div className="flex-1 p-8">
        <div className="mx-auto max-w-6xl space-y-6">
          {/* SECTION 2 — STATISTICS CARDS */}
          <section className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
            <div className="rounded-xl border border-neutral-200 bg-white p-6 shadow-sm dark:border-neutral-800 dark:bg-neutral-900">
              <p className="text-sm font-medium text-neutral-500 dark:text-neutral-400">
                Total Rent
              </p>
              <p className="mt-2 text-2xl font-semibold text-neutral-900 dark:text-neutral-100">
                {formatVND(totalRent)}
              </p>
            </div>
            <div className="rounded-xl border border-neutral-200 bg-white p-6 shadow-sm dark:border-neutral-800 dark:bg-neutral-900">
              <p className="text-sm font-medium text-neutral-500 dark:text-neutral-400">
                Total Users
              </p>
              <p className="mt-2 text-2xl font-semibold text-neutral-900 dark:text-neutral-100">
                {totalUsers} people
              </p>
            </div>
            <div className="rounded-xl border border-neutral-200 bg-white p-6 shadow-sm dark:border-neutral-800 dark:bg-neutral-900">
              <p className="text-sm font-medium text-neutral-500 dark:text-neutral-400">
                Paid Users
              </p>
              <p className="mt-2 text-2xl font-semibold text-green-600 dark:text-green-400">
                {paidCount} people
              </p>
            </div>
            <div className="rounded-xl border border-neutral-200 bg-white p-6 shadow-sm dark:border-neutral-800 dark:bg-neutral-900">
              <p className="text-sm font-medium text-neutral-500 dark:text-neutral-400">
                Pending Users
              </p>
              <p className="mt-2 text-2xl font-semibold text-orange-600 dark:text-orange-400">
                {pendingCount} people
              </p>
            </div>
          </section>

          {/* SECTION 3 — PAYMENT PROGRESS */}
          <section className="rounded-xl border border-neutral-200 bg-white p-6 shadow-sm dark:border-neutral-800 dark:bg-neutral-900">
            <h2 className="text-lg font-semibold text-neutral-900 dark:text-neutral-100">
              Payment Progress
            </h2>
            <p className="mt-1 text-sm text-neutral-500 dark:text-neutral-400">
              {paidCount} / {totalUsers} users paid
            </p>
            <div className="mt-4 h-3 w-full overflow-hidden rounded-full bg-gray-200 dark:bg-neutral-700">
              <div
                className="h-full rounded-full bg-green-500 transition-all duration-300"
                style={{ width: `${progressPercent}%` }}
              />
            </div>
            <p className="mt-2 text-sm font-medium text-neutral-600 dark:text-neutral-400">
              {progressPercent}%
            </p>
          </section>

          {/* SECTION 4 — PAYMENT STATUS TABLE */}
          <section>
            <h2 className="mb-4 text-lg font-semibold text-neutral-900 dark:text-neutral-100">
              Payment Status
            </h2>
            <DashboardPaymentTable splits={splits} />
          </section>

          {/* BONUS — RECENT ACTIVITY */}
          {paidSplits.length > 0 && (
            <section className="rounded-xl border border-neutral-200 bg-white p-6 shadow-sm dark:border-neutral-800 dark:bg-neutral-900">
              <h2 className="text-lg font-semibold text-neutral-900 dark:text-neutral-100">
                Recent Activity
              </h2>
              <ul className="mt-4 space-y-2">
                {paidSplits.slice(0, 5).map((split) => (
                  <li
                    key={split.id}
                    className="flex items-center gap-2 text-sm text-neutral-600 dark:text-neutral-400"
                  >
                    <span className="font-medium text-neutral-900 dark:text-neutral-100">
                      {split.userName}
                    </span>
                    <span>paid</span>
                    <span className="font-medium text-neutral-900 dark:text-neutral-100">
                      {formatVND(split.amount)}
                    </span>
                  </li>
                ))}
              </ul>
            </section>
          )}
        </div>
      </div>
    </>
  );
}
