import { getSplitsFromDB } from "@/lib/data";
import { formatVND } from "@/utils/currency";
import { PageHeader } from "@/components/ui/PageHeader";
import { DashboardCard } from "@/components/ui/DashboardCard";
import { DashboardStatCards } from "@/components/dashboard/DashboardStatCards";
import { DashboardProgressCard } from "@/components/dashboard/DashboardProgressCard";
import { DashboardPaymentTable } from "@/components/dashboard/DashboardPaymentTable";
import { DashboardRecentActivity } from "@/components/dashboard/DashboardRecentActivity";

export const dynamic = "force-dynamic";

export default async function DashboardPage() {
  const splits = await getSplitsFromDB();

  const totalRent = splits.reduce((sum, s) => sum + (s.amount ?? 0), 0);
  const totalUsers = splits.length;
  const paidCount = splits.filter((s) => s.status === "paid").length;
  const pendingCount = splits.filter((s) => s.status === "pending").length;
  const waitingConfirmationCount = splits.filter(
    (s) => s.status === "waiting_confirmation"
  ).length;
  const progressPercent =
    totalUsers > 0 ? Math.round((paidCount / totalUsers) * 100) : 0;

  const paidSplits = splits.filter((s) => s.status === "paid");

  const stats = [
    { label: "Total Rent", value: formatVND(totalRent), icon: "banknote" as const, indicator: "default" as const },
    { label: "Total Users", value: `${totalUsers} people`, icon: "users" as const, indicator: "default" as const },
    { label: "Paid Users", value: `${paidCount} people`, icon: "userCheck" as const, indicator: "success" as const },
    { label: "Pending Users", value: `${pendingCount} people`, icon: "userX" as const, indicator: "muted" as const },
    { label: "Waiting Confirmation", value: `${waitingConfirmationCount} people`, icon: "clock" as const, indicator: "warning" as const },
  ];

  return (
    <>
      <PageHeader
        title="Rent Dashboard"
        description="Overview of rent payment status"
      />

      <div className="flex-1 p-6">
        <div className="mx-auto max-w-7xl space-y-6">
          <DashboardStatCards stats={stats} />

          <DashboardProgressCard
            paidCount={paidCount}
            totalUsers={totalUsers}
            progressPercent={progressPercent}
          />

          {/* Payment status table */}
          <section>
            <h2 className="mb-4 text-lg font-semibold text-slate-900 dark:text-slate-100">
              Payment Status
            </h2>
            <DashboardPaymentTable splits={splits} />
          </section>

          {paidSplits.length > 0 && (
            <DashboardRecentActivity
              paidSplits={paidSplits.map((s) => ({
                id: s.id,
                userName: s.userName,
                amount: s.amount ?? 0,
              }))}
            />
          )}
        </div>
      </div>
    </>
  );
}
