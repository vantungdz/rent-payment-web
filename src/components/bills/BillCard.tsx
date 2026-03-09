import type { BillSplit } from "@/types";
import { formatVND } from "@/utils/currency";
import { Card, CardContent } from "@/components/ui/Card";
import { Button } from "@/components/ui/Button";

type BillCardProps = {
  split: BillSplit;
  onPayClick: (split: BillSplit) => void;
  onMarkPaidClick?: (split: BillSplit) => void;
  isAdmin?: boolean;
};

export function BillCard({
  split,
  onPayClick,
  onMarkPaidClick,
  isAdmin = false,
}: BillCardProps) {
  const isPaid = split.status === "paid";

  return (
    <Card>
      <CardContent className="flex flex-row items-center justify-between py-4">
        <div>
          <p className="font-medium text-neutral-900 dark:text-neutral-100">
            {split.userName}
          </p>
          <p className="text-sm text-neutral-500 dark:text-neutral-400">
            {formatVND(split.amount)}
          </p>
        </div>
        <div className="flex items-center gap-3">
          <span
            className={`
              inline-flex rounded-full px-2.5 py-0.5 text-xs font-medium
              ${isPaid ? "bg-emerald-100 text-emerald-800 dark:bg-emerald-900/30 dark:text-emerald-400" : "bg-amber-100 text-amber-800 dark:bg-amber-900/30 dark:text-amber-400"}
            `}
          >
            {isPaid ? "Paid" : "Pending"}
          </span>
          {!isPaid && (
            <Button size="sm" onClick={() => onPayClick(split)}>
              Pay
            </Button>
          )}
          {isAdmin && !isPaid && onMarkPaidClick && (
            <Button size="sm" variant="secondary" onClick={() => onMarkPaidClick(split)}>
              Mark as Paid
            </Button>
          )}
        </div>
      </CardContent>
    </Card>
  );
}
