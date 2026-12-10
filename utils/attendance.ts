import type {
  DayAttendanceRecord,
  ScoreItem,
  SubjectEventItem,
  SubjectItem,
  WeekdayIndex,
} from "@/constants/subjectData";

export const WEEKDAY_SHORT = ["Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun"] as const;

export const WEEKDAY_OPTIONS: {
  value: WeekdayIndex;
  short: string;
  letter: string;
}[] = [
  { value: 1, short: "Mon", letter: "M" },
  { value: 2, short: "Tue", letter: "T" },
  { value: 3, short: "Wed", letter: "W" },
  { value: 4, short: "Thu", letter: "T" },
  { value: 5, short: "Fri", letter: "F" },
  { value: 6, short: "Sat", letter: "S" },
  { value: 0, short: "Sun", letter: "S" },
];

const MONDAY_FIRST_ORDER: Record<WeekdayIndex, number> = {
  1: 0,
  2: 1,
  3: 2,
  4: 3,
  5: 4,
  6: 5,
  0: 6,
};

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

export function addDaysToDateKey(dateKey: string, days: number): string {
  const base = parseDateKey(dateKey);
  base.setDate(base.getDate() + days);
  return toDateKey(base);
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

export function sortWeekdaysMondayFirst(days: WeekdayIndex[]): WeekdayIndex[] {
  const unique = Array.from(new Set(days));
  return unique.sort((a, b) => MONDAY_FIRST_ORDER[a] - MONDAY_FIRST_ORDER[b]);
}

export function formatClassDays(days: WeekdayIndex[]): string {
  if (!days || days.length === 0) return "";
  const sorted = sortWeekdaysMondayFirst(days);
  if (sorted.length === 7) return "Daily";
  if (
    sorted.length === 5 &&
    sorted.every((d, idx) => d === ([1, 2, 3, 4, 5] as WeekdayIndex[])[idx])
  ) {
    return "Mon–Fri";
  }
  return sorted.map((d) => WEEKDAY_NAMES_SUNDAY_FIRST[d]).join(" · ");
}

export function formatTime12h(time24: string): string {
  const [hStr, mStr] = time24.split(":");
  const hour = Number(hStr);
  const minute = Number(mStr);
  if (!Number.isFinite(hour) || !Number.isFinite(minute)) return time24;
  const period = hour >= 12 ? "PM" : "AM";
  const displayHour = hour % 12 === 0 ? 12 : hour % 12;
  return `${displayHour}:${String(minute).padStart(2, "0")} ${period}`;
}

export function getEventDateTime(dateKey: string, time24: string): Date {
  const [y, m, d] = dateKey.split("-").map(Number);
  const [hh, mm] = time24.split(":").map(Number);
  return new Date(
    y || 1970,
    (m || 1) - 1,
    d || 1,
    Number.isFinite(hh) ? hh : 9,
    Number.isFinite(mm) ? mm : 0,
    0,
    0,
  );
}

export function getEventCountdownLabel(
  dateKey: string,
  time24: string,
  now: Date = new Date(),
): string {
  const todayKey = toDateKey(now);
  const tomorrowKey = addDaysToDateKey(todayKey, 1);
  const eventTime = getEventDateTime(dateKey, time24);
  const diffMs = eventTime.getTime() - now.getTime();

  if (dateKey === todayKey) {
    if (diffMs <= 0) return "Earlier today";
    const diffMins = Math.round(diffMs / 60000);
    if (diffMins < 60) return `In ${diffMins}m`;
    const diffHrs = Math.round(diffMs / 3600000);
    return `In ${diffHrs}h`;
  }
  if (dateKey === tomorrowKey) return "Tomorrow";

  const todayMidnight = parseDateKey(todayKey).getTime();
  const targetMidnight = parseDateKey(dateKey).getTime();
  const dayDiff = Math.round((targetMidnight - todayMidnight) / 86400000);
  if (dayDiff > 1 && dayDiff <= 14) return `In ${dayDiff}d`;
  if (dayDiff > 14) return formatReadableDate(dateKey, false);
  return "Past";
}

export interface FlattenedSubjectEvent {
  subjectId: string;
  subjectName: string;
  event: SubjectEventItem;
  timestamp: number;
}

export function getUpcomingSubjectEvents(
  subjects: SubjectItem[],
  now: Date = new Date(),
): FlattenedSubjectEvent[] {
  const todayKey = toDateKey(now);
  const upcoming: FlattenedSubjectEvent[] = [];

  for (const subject of subjects) {
    for (const event of subject.events) {
      // Keep events from today onwards (even earlier today so the user doesn't lose today's quiz until tomorrow)
      if (event.dateKey >= todayKey) {
        upcoming.push({
          subjectId: subject.id,
          subjectName: subject.name,
          event,
          timestamp: getEventDateTime(event.dateKey, event.time).getTime(),
        });
      }
    }
  }

  upcoming.sort((a, b) => a.timestamp - b.timestamp);
  return upcoming;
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
      statusHint: "No classes logged",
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
      statusHint = `On ${clampedTarget}% edge`;
    } else if (canBunk === 1) {
      statusHint = "Can skip 1";
    } else {
      statusHint = `Can skip ${canBunk}`;
    }
  } else {
    statusHint =
      neededToRecover === 1
        ? `Need next 1 for ${clampedTarget}%`
        : `Need next ${neededToRecover} for ${clampedTarget}%`;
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
