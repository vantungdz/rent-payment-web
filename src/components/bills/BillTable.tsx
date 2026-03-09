"use client";

import type { BillSplit, BillMemberStatus } from "@/types";
import { formatVND } from "@/utils/currency";
import { Button } from "@/components/ui/Button";
import { StatusBadge } from "@/components/ui/StatusBadge";
import {
  ModernTable,
  ModernTableHeader,
  ModernTableBody,
  ModernTableRow,
  ModernTableCell,
} from "@/components/ui/ModernTable";

type BillTableProps = {
  splits: BillSplit[];
  onConfirm?: (split: BillSplit) => void;
  onReject?: (split: BillSplit) => void;
  isAdmin?: boolean;
};

export function BillTable({
  splits,
  onConfirm,
  onReject,
  isAdmin = false,
}: BillTableProps) {
  return (
    <ModernTable>
      <table className="w-full min-w-[400px] border-collapse">
        <ModernTableHeader>
          <tr>
            <ModernTableCell header>User</ModernTableCell>
            <ModernTableCell header>Amount</ModernTableCell>
            <ModernTableCell header>Status</ModernTableCell>
            <ModernTableCell header align="right">
              Action
            </ModernTableCell>
          </tr>
        </ModernTableHeader>
        <ModernTableBody>
          {splits.map((split, index) => {
            const status = (split.status ?? "pending") as BillMemberStatus;
            const isWaiting = status === "waiting_confirmation";
            return (
              <ModernTableRow key={split.id} zebra index={index} animate>
                <ModernTableCell>
                  <span className="font-medium text-slate-900 dark:text-slate-100">
                    {split.userName}
                  </span>
                </ModernTableCell>
                <ModernTableCell>{formatVND(split.amount)}</ModernTableCell>
                <ModernTableCell>
                  <StatusBadge status={status} />
                </ModernTableCell>
                <ModernTableCell align="right">
                  <div className="flex justify-end gap-2">
                    {isAdmin && isWaiting && onConfirm && (
                      <Button size="sm" onClick={() => onConfirm(split)}>
                        Confirm
                      </Button>
                    )}
                    {isAdmin && isWaiting && onReject && (
                      <Button
                        size="sm"
                        variant="danger"
                        onClick={() => onReject(split)}
                      >
                        Reject
                      </Button>
                    )}
                  </div>
                </ModernTableCell>
              </ModernTableRow>
            );
          })}
        </ModernTableBody>
      </table>
    </ModernTable>
  );
}
