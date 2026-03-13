import { getDashboardData } from "@/lib/data";
import { formatVND } from "@/utils/currency";
import { PageHeader } from "@/components/ui/PageHeader";
import { DashboardStatCards } from "@/components/dashboard/DashboardStatCards";
import { DashboardProgressCard } from "@/components/dashboard/DashboardProgressCard";
import { DashboardPaymentTable } from "@/components/dashboard/DashboardPaymentTable";
import { DashboardRecentActivity } from "@/components/dashboard/DashboardRecentActivity";

export const dynamic = "force-dynamic";

export default async function DashboardPage() {
  // Dashboard uses user-based and bill-based metrics from getDashboardData (not splits).
  const data = await getDashboardData();

  const stats = [
    { label: "Total Rent", value: formatVND(data.totalRent), icon: "banknote" as const, indicator: "default" as const },
    { label: "Total Users", value: `${data.totalUsers} people`, icon: "users" as const, indicator: "default" as const },
    { label: "Paid Users", value: `${data.paidUsers} people`, icon: "userCheck" as const, indicator: "success" as const },
    { label: "Pending Users", value: `${data.pendingUsers} people`, icon: "userX" as const, indicator: "muted" as const },
    { label: "Waiting Confirmation", value: `${data.waitingUsers} people`, icon: "clock" as const, indicator: "warning" as const },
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
            paidCount={data.paidUsers}
            totalUsers={data.totalUsers}
            progressPercent={data.progressPercent}
          />

          {/* Payment status table */}
          <section>
            <h2 className="mb-4 text-lg font-semibold text-slate-900 dark:text-slate-100">
              Payment Status
            </h2>
            <DashboardPaymentTable userStats={data.userStats} />
          </section>

          {data.recentPayments.length > 0 && (
            <DashboardRecentActivity recentPayments={data.recentPayments} />
          )}
        </div>
      </div>
    </>
  );
}
