"use client";

import { useCallback, useEffect, useState } from "react";
import { Receipt } from "lucide-react";
import { formatVND } from "@/utils/currency";
import { Button } from "@/components/ui/Button";
import { StatusBadge } from "@/components/ui/StatusBadge";
import { PayQRCode } from "@/components/bills/PayQRCode";
import {
  ModernTable,
  ModernTableHeader,
  ModernTableBody,
  ModernTableRow,
  ModernTableCell,
} from "@/components/ui/ModernTable";
import { PageHeader } from "@/components/ui/PageHeader";
import type { BillMember, BillMemberStatus } from "@/types";

type MemberBill = {
  billId: string;
  billTitle: string;
  amount: number;
  status: BillMemberStatus;
  billMemberId: string;
  userName: string;
};

function getToken(): string | null {
  if (typeof window === "undefined") return null;
  return localStorage.getItem("token");
}

export default function MemberBillsPage() {
  const [bills, setBills] = useState<MemberBill[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [payModal, setPayModal] = useState<MemberBill | null>(null);
  const [requestingId, setRequestingId] = useState<string | null>(null);

  const loadBills = useCallback(() => {
    const token = getToken();
    if (!token) return;
    setLoading(true);
    fetch("/api/member/bills", {
      headers: { Authorization: `Bearer ${token}` },
    })
      .then((res) => {
        if (!res.ok) throw new Error("Failed to load bills");
        return res.json();
      })
      .then(setBills)
      .catch(() => setError("Failed to load bills"))
      .finally(() => setLoading(false));
  }, []);

  useEffect(() => {
    loadBills();
  }, [loadBills]);

  async function handleRequestConfirmation(row: MemberBill) {
    const token = getToken();
    if (!token) return;
    setRequestingId(row.billMemberId);
    try {
      const res = await fetch("/api/payments/request-confirmation", {
        method: "PATCH",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({ billMemberId: row.billMemberId }),
      });
      if (res.ok) await loadBills();
    } finally {
      setRequestingId(null);
    }
  }

  const splitForQR: BillMember = payModal
    ? {
        id: payModal.billMemberId,
        billId: payModal.billId,
        userId: "",
        userName: payModal.userName,
        amount: payModal.amount,
        status: payModal.status,
      }
    : {
        id: "",
        billId: "",
        userId: "",
        userName: "",
        amount: 0,
        status: "pending",
      };

  return (
    <>
      <PageHeader
        title="My Bills"
        description="View and pay your assigned bills"
      />
      <div className="flex-1 p-6">
        <div className="mx-auto max-w-7xl">
          {loading && (
            <p className="text-sm text-slate-500 dark:text-slate-400">
              Loading…
            </p>
          )}
          {error && (
            <p className="text-sm text-red-600 dark:text-red-400">{error}</p>
          )}
          {!loading && !error && (
            <ModernTable>
              <table className="w-full min-w-[400px] border-collapse">
                <ModernTableHeader>
                  <tr>
                    <ModernTableCell header>Bill</ModernTableCell>
                    <ModernTableCell header>Amount</ModernTableCell>
                    <ModernTableCell header>Status</ModernTableCell>
                    <ModernTableCell header align="right">
                      Action
                    </ModernTableCell>
                  </tr>
                </ModernTableHeader>
                <ModernTableBody>
                  {bills.length === 0 ? (
                    <tr>
                      <td
                        colSpan={4}
                        className="px-6 py-12 text-center text-slate-500 dark:text-slate-400"
                      >
                        <Receipt className="mx-auto h-12 w-12 text-slate-300 dark:text-slate-600" />
                        <p className="mt-4">No bills assigned to you.</p>
                      </td>
                    </tr>
                  ) : (
                    bills.map((row, index) => (
                      <ModernTableRow
                        key={row.billMemberId}
                        zebra
                        index={index}
                        animate
                      >
                        <ModernTableCell>
                          <span className="font-medium text-slate-900 dark:text-slate-100">
                            {row.billTitle}
                          </span>
                        </ModernTableCell>
                        <ModernTableCell>
                          <span className="font-medium text-slate-900 dark:text-slate-100">
                            {formatVND(row.amount)}
                          </span>
                        </ModernTableCell>
                        <ModernTableCell>
                          <StatusBadge status={row.status} />
                        </ModernTableCell>
                        <ModernTableCell align="right">
                          {row.status === "pending" && (
                            <div className="flex justify-end gap-2">
                              <Button
                                size="sm"
                                onClick={() => setPayModal(row)}
                              >
                                Pay
                              </Button>
                              <Button
                                size="sm"
                                variant="secondary"
                                onClick={() =>
                                  handleRequestConfirmation(row)
                                }
                                disabled={
                                  requestingId === row.billMemberId
                                }
                              >
                                {requestingId === row.billMemberId
                                  ? "Sending…"
                                  : "I have paid"}
                              </Button>
                            </div>
                          )}
                          {row.status === "waiting_confirmation" && (
                            <StatusBadge status="waiting_confirmation" />
                          )}
                          {row.status === "paid" && (
                            <StatusBadge status="paid" />
                          )}
                        </ModernTableCell>
                      </ModernTableRow>
                    ))
                  )}
                </ModernTableBody>
              </table>
            </ModernTable>
          )}
        </div>
      </div>

      <PayQRCode
        split={splitForQR}
        isOpen={!!payModal}
        onClose={() => setPayModal(null)}
      />
    </>
  );
}
