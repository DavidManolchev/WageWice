export const HOURS_PER_LEAVE_DAY = 8;

interface IncomeParts {
  hourlyRate: number;
  hoursWorked: number;
  paidLeaveDays: number;
}

export function paidHours({ hoursWorked, paidLeaveDays }: Omit<IncomeParts, 'hourlyRate'>) {
  return hoursWorked + paidLeaveDays * HOURS_PER_LEAVE_DAY;
}

export function calculateIncome(parts: IncomeParts) {
  const safe = (n: number) => (Number.isFinite(n) && n > 0 ? n : 0);
  const total =
    safe(parts.hourlyRate) *
    paidHours({ hoursWorked: safe(parts.hoursWorked), paidLeaveDays: safe(parts.paidLeaveDays) });
  return Math.round(total * 100) / 100;
}
