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

export interface SubjectItem {
  id: string;
  name: string;
  color: string;
  targetPercentage: number;
  present: number;
  absent: number;
  basePresent: number;
  baseAbsent: number;
  logs: Record<string, DayAttendanceRecord>;
  scores: ScoreItem;
}

export type SubjectList = SubjectItem[];
