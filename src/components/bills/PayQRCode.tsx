"use client";

import Image from "next/image";
import { Button } from "@/components/ui/Button";
import { formatVND } from "@/utils/currency";
import { getVietQRImageUrl } from "@/services/api";
import type { BillSplit } from "@/types";
import { PAYMENT_CONFIG } from "@/config/payment";

type PayQRCodeProps = {
  split: BillSplit;
  isOpen: boolean;
  onClose: () => void;
};


export function PayQRCode({ split, isOpen, onClose }: PayQRCodeProps) {
  if (!isOpen) return null;

  const transferContent = `RentPayment-${split.userName}`;
  const qrUrl = getVietQRImageUrl(split.amount, transferContent);

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4"
      role="dialog"
      aria-modal="true"
      aria-labelledby="qr-modal-title"
      onClick={(e) => e.target === e.currentTarget && onClose()}
    >
      <div
        className="w-full max-w-md rounded-xl border border-neutral-200 bg-white p-6 shadow-xl dark:border-neutral-800 dark:bg-neutral-900"
        onClick={(e) => e.stopPropagation()}
      >
        <h2 id="qr-modal-title" className="text-lg font-semibold text-neutral-900 dark:text-neutral-100">
          Pay with VietQR
        </h2>
        <p className="mt-1 text-sm text-neutral-500 dark:text-neutral-400">
          Scan with your mobile banking app
        </p>

        <div className="mt-6 flex flex-col items-center">
          <div className="relative aspect-square w-56 overflow-hidden rounded-lg border border-neutral-200 bg-white p-2 dark:border-neutral-700">
            <Image
              src={qrUrl}
              alt="VietQR payment code"
              width={224}
              height={224}
              unoptimized
              className="h-full w-full object-contain"
            />
          </div>

          <div className="mt-6 w-full space-y-2 rounded-lg bg-neutral-50 px-4 py-3 dark:bg-neutral-800">
            <div className="flex justify-between text-sm">
              <span className="text-neutral-500 dark:text-neutral-400">Amount</span>
              <span className="font-medium text-neutral-900 dark:text-neutral-100">
                {formatVND(split.amount)}
              </span>
            </div>
            <div className="flex justify-between text-sm">
              <span className="text-neutral-500 dark:text-neutral-400">Transfer content</span>
              <span className="font-mono text-neutral-900 dark:text-neutral-100 break-all">
                {transferContent}
              </span>
            </div>
            <div className="flex justify-between text-sm">
              <span className="text-neutral-500 dark:text-neutral-400">Bank / Account</span>
              <span className="text-neutral-900 dark:text-neutral-100">
                {PAYMENT_CONFIG.VIETQR_BANK_ID} - {PAYMENT_CONFIG.VIETQR_ACCOUNT}
              </span>
            </div>
          </div>
        </div>

        <div className="mt-6 flex justify-end">
          <Button variant="secondary" onClick={onClose}>
            Close
          </Button>
        </div>
      </div>
    </div>
  );
}
