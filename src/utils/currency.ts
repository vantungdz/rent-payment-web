/**
 * Format number as Vietnamese Dong (VND) with thousand separators.
 * @example formatVND(2000000) => "2,000,000 VND"
 */
export function formatVND(amount: number): string {
  return `${amount.toLocaleString("vi-VN")} VND`;
}
