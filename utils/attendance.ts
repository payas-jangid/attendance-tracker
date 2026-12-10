import type { DayAttendanceRecord, ScoreItem } from "@/constants/subjectData";

export const WEEKDAY_SHORT = ["Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun"] as const;

export const MONTH_NAMES = [
  "January",
  "February",
  "March",
  "April",
  "May",
  "June",
  "July",
  "August",
  "September",
  "October",
  "November",
  "December",
] as const;

export const MONTH_SHORT = [
  "Jan",
  "Feb",
  "Mar",
  "Apr",
  "May",
  "Jun",
  "Jul",
  "Aug",
  "Sep",
  "Oct",
  "Nov",
  "Dec",
] as const;

const WEEKDAY_NAMES_SUNDAY_FIRST = [
  "Sun",
  "Mon",
  "Tue",
  "Wed",
  "Thu",
  "Fri",
  "Sat",
] as const;

export function toDateKey(date: Date = new Date()): string {
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, "0");
  const day = String(date.getDate()).padStart(2, "0");
  return `${year}-${month}-${day}`;
}

export function parseDateKey(dateKey: string): Date {
  const [y, m, d] = dateKey.split("-").map(Number);
  if (!y || !m || !d) return new Date();
  return new Date(y, m - 1, d);
}

export function formatReadableDate(dateKey: string, includeYear = true): string {
  const date = parseDateKey(dateKey);
  const weekday = WEEKDAY_NAMES_SUNDAY_FIRST[date.getDay()];
  const month = MONTH_SHORT[date.getMonth()];
  const day = date.getDate();
  return includeYear
    ? `${weekday}, ${month} ${day}, ${date.getFullYear()}`
    : `${weekday}, ${month} ${day}`;
}

export function getRecentDateKeys(count = 7, referenceDate: Date = new Date()): string[] {
  const keys: string[] = [];
  for (let i = count - 1; i >= 0; i--) {
    const d = new Date(
      referenceDate.getFullYear(),
      referenceDate.getMonth(),
      referenceDate.getDate() - i,
    );
    keys.push(toDateKey(d));
  }
  return keys;
}

export interface CalendarCell {
  dateKey: string | null;
  dayNumber: number | null;
}

export function getMonthCalendarCells(year: number, monthIndex: number): CalendarCell[] {
  const firstDay = new Date(year, monthIndex, 1);
  const daysInMonth = new Date(year, monthIndex + 1, 0).getDate();
  // Monday-first grid: Mon=0 ... Sun=6
  const leadingBlanks = (firstDay.getDay() + 6) % 7;

  const cells: CalendarCell[] = [];
  for (let i = 0; i < leadingBlanks; i++) {
    cells.push({ dateKey: null, dayNumber: null });
  }

  for (let day = 1; day <= daysInMonth; day++) {
    const dateKey = `${year}-${String(monthIndex + 1).padStart(2, "0")}-${String(day).padStart(2, "0")}`;
    cells.push({ dateKey, dayNumber: day });
  }

  const trailingBlanks = (7 - (cells.length % 7)) % 7;
  for (let i = 0; i < trailingBlanks; i++) {
    cells.push({ dateKey: null, dayNumber: null });
  }

  return cells;
}

export type DayBoxStatus = "none" | "present" | "absent" | "mixed";

export function getDayBoxStatus(record?: DayAttendanceRecord): DayBoxStatus {
  const p = record?.present ?? 0;
  const a = record?.absent ?? 0;
  if (p === 0 && a === 0) return "none";
  if (p > 0 && a === 0) return "present";
  if (a > 0 && p === 0) return "absent";
  return "mixed";
}

export interface AttendanceStats {
  total: number;
  percentage: number;
  percentageLabel: string;
  isSafe: boolean;
  canBunk: number;
  neededToRecover: number;
  statusHint: string;
}

export function getAttendanceStats(
  present: number,
  absent: number,
  targetPercentage = 75,
): AttendanceStats {
  const safePresent = Math.max(0, present);
  const safeAbsent = Math.max(0, absent);
  const total = safePresent + safeAbsent;
  const clampedTarget = Math.min(99, Math.max(1, targetPercentage));

  if (total === 0) {
    return {
      total: 0,
      percentage: 100,
      percentageLabel: "100%",
      isSafe: true,
      canBunk: 0,
      neededToRecover: 0,
      statusHint: "No classes logged yet",
    };
  }

  const rawPct = (safePresent / total) * 100;
  const rounded = Number(rawPct.toFixed(1));
  const isSafe = safePresent * 100 >= clampedTarget * total;

  let canBunk = 0;
  let neededToRecover = 0;

  if (isSafe) {
    canBunk = Math.max(
      0,
      Math.floor((100 * safePresent - clampedTarget * total) / clampedTarget),
    );
  } else {
    neededToRecover = Math.max(
      1,
      Math.ceil((clampedTarget * total - 100 * safePresent) / (100 - clampedTarget)),
    );
  }

  let statusHint: string;
  if (isSafe) {
    if (canBunk === 0) {
      statusHint = `On ${clampedTarget}% edge · Attend next class`;
    } else if (canBunk === 1) {
      statusHint = "Safe · Can skip 1 class";
    } else {
      statusHint = `Safe · Can skip ${canBunk} classes`;
    }
  } else {
    statusHint =
      neededToRecover === 1
        ? `Attend next 1 class for ${clampedTarget}%`
        : `Attend next ${neededToRecover} classes for ${clampedTarget}%`;
  }

  return {
    total,
    percentage: rounded,
    percentageLabel: `${rounded}%`,
    isSafe,
    canBunk,
    neededToRecover,
    statusHint,
  };
}

export function parseScoreValue(raw: string): number {
  const parsed = parseFloat(raw);
  return Number.isFinite(parsed) ? parsed : 0;
}

export function getScoreTotal(scores: ScoreItem): number {
  const sum =
    parseScoreValue(scores.quiz1) +
    parseScoreValue(scores.quiz2) +
    parseScoreValue(scores.mid_sem) +
    parseScoreValue(scores.end_sem);
  return Number(sum.toFixed(2));
}
