/**
 * Format a numeric price in Indian Rupees (INR) using Indian digit grouping.
 */
export function formatInr(amount: number): string {
  const safe = Number.isFinite(amount) ? Math.round(amount) : 0;
  return `₹${safe.toLocaleString('en-IN')}`;
}
