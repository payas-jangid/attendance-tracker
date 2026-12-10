export type AttendanceType = "present" | "absent";

export interface DayAttendanceRecord {
  present: number;
  absent: number;
}

export interface ScoreItem {
  quiz1: string;
  quiz2: string;
  mid_sem: string;
  end_sem: string;
}

/**
 * Weekday index matching Date.getDay(): 0 = Sun, 1 = Mon ... 6 = Sat
 */
export type WeekdayIndex = 0 | 1 | 2 | 3 | 4 | 5 | 6;

export interface SubjectEventItem {
  id: string;
  title: string;
  /** Local date key in YYYY-MM-DD format */
  dateKey: string;
  /** 24-hour time string in HH:MM format */
  time: string;
  note?: string;
}

export interface SubjectItem {
  id: string;
  name: string;
  targetPercentage: number;
  classDays: WeekdayIndex[];
  present: number;
  absent: number;
  basePresent: number;
  baseAbsent: number;
  logs: Record<string, DayAttendanceRecord>;
  events: SubjectEventItem[];
  scores: ScoreItem;
}

export type SubjectList = SubjectItem[];
