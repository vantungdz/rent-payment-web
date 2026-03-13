/**
 * Format number as Vietnamese Dong (VND) with thousand separators.
 * @example formatVND(2000000) => "2,000,000 VND"
 */
export function formatVND(amount: number): string {
  return `${amount.toLocaleString("vi-VN")} VND`;
}

/**
 * Extract digits only from input string (strip thousand separators).
 * @example parseVNDInput("10.000.000") => "10000000"
 */
export function parseVNDInput(value: string): string {
  return value.replace(/\D/g, "");
}

/**
 * Format a digits-only string for display with thousand separators (vi-VN).
 * @example formatVNDInput("10000000") => "10.000.000"
 */
export function formatVNDInput(digits: string): string {
  if (!digits) return "";
  const num = Number(digits);
  if (!Number.isFinite(num) || num < 0) return digits;
  return num.toLocaleString("vi-VN", { useGrouping: true });
}
