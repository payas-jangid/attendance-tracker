import React, {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useRef,
  useState,
} from "react";
import AsyncStorage from "@react-native-async-storage/async-storage";
import {
  AttendanceType,
  DayAttendanceRecord,
  ScoreItem,
  SubjectEventItem,
  SubjectItem,
  SubjectList,
  WeekdayIndex,
} from "@/constants/subjectData";
import { sortWeekdaysMondayFirst, toDateKey } from "@/utils/attendance";

const STORAGE_KEY = "@my_tracked_subjects";

export type ExamType = keyof ScoreItem;

export interface AddSubjectOptions {
  targetPercentage?: number;
  classDays?: WeekdayIndex[];
  initialPresent?: number;
  initialAbsent?: number;
}

export interface EditSubjectUpdates {
  name?: string;
  targetPercentage?: number;
  classDays?: WeekdayIndex[];
  present?: number;
  absent?: number;
}

export interface EventInput {
  title: string;
  dateKey: string;
  time: string;
  note?: string;
}

type SubjectContextType = {
  subjects: SubjectList;
  isLoading: boolean;
  addSubject: (name: string, options?: AddSubjectOptions) => void;
  editSubject: (id: string, updates: EditSubjectUpdates) => void;
  logAttendance: (id: string, type: AttendanceType, dateKey?: string) => void;
  decrementAttendance: (id: string, type: AttendanceType, dateKey?: string) => void;
  setDayAttendance: (
    id: string,
    dateKey: string,
    presentCount: number,
    absentCount: number,
  ) => void;
  addSubjectEvent: (subjectId: string, event: EventInput) => void;
  updateSubjectEvent: (
    subjectId: string,
    eventId: string,
    event: EventInput,
  ) => void;
  deleteSubjectEvent: (subjectId: string, eventId: string) => void;
  updateScore: (id: string, examType: ExamType, value: string) => void;
  deleteSubject: (id: string) => void;
};

const SubjectContext = createContext<SubjectContextType | undefined>(undefined);

function sumLogs(logs: Record<string, DayAttendanceRecord>): DayAttendanceRecord {
  let present = 0;
  let absent = 0;
  for (const key of Object.keys(logs)) {
    const entry = logs[key];
    present += Math.max(0, entry?.present ?? 0);
    absent += Math.max(0, entry?.absent ?? 0);
  }
  return { present, absent };
}

function cleanLogs(rawLogs: unknown): Record<string, DayAttendanceRecord> {
  if (!rawLogs || typeof rawLogs !== "object") return {};
  const cleaned: Record<string, DayAttendanceRecord> = {};
  for (const [dateKey, val] of Object.entries(rawLogs as Record<string, unknown>)) {
    if (!/^\d{4}-\d{2}-\d{2}$/.test(dateKey) || !val || typeof val !== "object") {
      continue;
    }
    const rec = val as Partial<DayAttendanceRecord>;
    const p = Math.max(0, Math.floor(Number(rec.present) || 0));
    const a = Math.max(0, Math.floor(Number(rec.absent) || 0));
    if (p > 0 || a > 0) {
      cleaned[dateKey] = { present: p, absent: a };
    }
  }
  return cleaned;
}

function cleanClassDays(rawDays: unknown): WeekdayIndex[] {
  if (!Array.isArray(rawDays)) return [];
  const valid: WeekdayIndex[] = [];
  for (const d of rawDays) {
    const num = Number(d);
    if (Number.isInteger(num) && num >= 0 && num <= 6) {
      valid.push(num as WeekdayIndex);
    }
  }
  return sortWeekdaysMondayFirst(valid);
}

function cleanEvents(rawEvents: unknown): SubjectEventItem[] {
  if (!Array.isArray(rawEvents)) return [];
  const cleaned: SubjectEventItem[] = [];
  for (let i = 0; i < rawEvents.length; i++) {
    const raw = rawEvents[i];
    if (!raw || typeof raw !== "object") continue;
    const item = raw as Partial<SubjectEventItem>;
    const title = typeof item.title === "string" ? item.title.trim() : "";
    const dateKey =
      typeof item.dateKey === "string" && /^\d{4}-\d{2}-\d{2}$/.test(item.dateKey)
        ? item.dateKey
        : "";
    const time =
      typeof item.time === "string" && /^\d{2}:\d{2}$/.test(item.time)
        ? item.time
        : "09:00";
    if (!title || !dateKey) continue;
    cleaned.push({
      id:
        typeof item.id === "string" && item.id.length > 0
          ? item.id
          : `evt-${Date.now()}-${i}`,
      title,
      dateKey,
      time,
      note:
        typeof item.note === "string" && item.note.trim().length > 0
          ? item.note.trim()
          : undefined,
    });
  }
  return cleaned;
}

function recalculateSubjectTotals(subject: SubjectItem): SubjectItem {
  const logSums = sumLogs(subject.logs);
  const basePresent = Math.max(0, Math.floor(subject.basePresent));
  const baseAbsent = Math.max(0, Math.floor(subject.baseAbsent));
  return {
    ...subject,
    basePresent,
    baseAbsent,
    present: basePresent + logSums.present,
    absent: baseAbsent + logSums.absent,
  };
}

function normalizeSubject(raw: Partial<SubjectItem>, index: number): SubjectItem {
  const hasLogsField = raw.logs !== undefined && raw.logs !== null;
  const logs = cleanLogs(raw.logs);
  const logSums = sumLogs(logs);

  const rawPresent = Math.max(0, Math.floor(Number(raw.present) || 0));
  const rawAbsent = Math.max(0, Math.floor(Number(raw.absent) || 0));

  const basePresent = hasLogsField
    ? Math.max(0, Math.floor(Number(raw.basePresent) || 0))
    : rawPresent;
  const baseAbsent = hasLogsField
    ? Math.max(0, Math.floor(Number(raw.baseAbsent) || 0))
    : rawAbsent;

  const scores: ScoreItem = {
    quiz1: typeof raw.scores?.quiz1 === "string" ? raw.scores.quiz1 : "",
    quiz2: typeof raw.scores?.quiz2 === "string" ? raw.scores.quiz2 : "",
    mid_sem: typeof raw.scores?.mid_sem === "string" ? raw.scores.mid_sem : "",
    end_sem: typeof raw.scores?.end_sem === "string" ? raw.scores.end_sem : "",
  };

  const targetPercentage = Math.min(
    99,
    Math.max(1, Math.floor(Number(raw.targetPercentage) || 75)),
  );

  return {
    id:
      typeof raw.id === "string" && raw.id.length > 0
        ? raw.id
        : `${Date.now()}-${index}`,
    name: typeof raw.name === "string" ? raw.name : "Untitled Subject",
    targetPercentage,
    classDays: cleanClassDays(raw.classDays),
    basePresent,
    baseAbsent,
    present: basePresent + logSums.present,
    absent: baseAbsent + logSums.absent,
    logs,
    events: cleanEvents(raw.events),
    scores,
  };
}

function trimLogTypeToTarget(
  logs: Record<string, DayAttendanceRecord>,
  type: AttendanceType,
  targetSum: number,
): Record<string, DayAttendanceRecord> {
  const nextLogs: Record<string, DayAttendanceRecord> = {};
  for (const [k, v] of Object.entries(logs)) {
    nextLogs[k] = { ...v };
  }

  let currentSum = sumLogs(nextLogs)[type];
  const sortedDatesDesc = Object.keys(nextLogs).sort().reverse();

  for (const dateKey of sortedDatesDesc) {
    if (currentSum <= targetSum) break;
    const entry = nextLogs[dateKey];
    if (!entry || entry[type] <= 0) continue;

    const excess = currentSum - targetSum;
    const reduction = Math.min(entry[type], excess);
    entry[type] -= reduction;
    currentSum -= reduction;

    if (entry.present === 0 && entry.absent === 0) {
      delete nextLogs[dateKey];
    }
  }

  return nextLogs;
}

export function SubjectProvider({ children }: { children: React.ReactNode }) {
  const [subjects, setSubjects] = useState<SubjectList>([]);
  const [isLoading, setIsLoading] = useState(true);
  const canPersistRef = useRef(false);

  const saveSubjectsToStorage = useCallback(async (currentSubjects: SubjectList) => {
    try {
      await AsyncStorage.setItem(STORAGE_KEY, JSON.stringify(currentSubjects));
    } catch (e) {
      console.log("error saving subjects: ", e);
    }
  }, []);

  useEffect(() => {
    let active = true;
    const loadSubjects = async () => {
      try {
        const savedString = await AsyncStorage.getItem(STORAGE_KEY);
        if (!active) return;
        if (savedString != null) {
          const parsed = JSON.parse(savedString);
          if (Array.isArray(parsed)) {
            setSubjects(parsed.map((item, idx) => normalizeSubject(item, idx)));
          }
        }
        canPersistRef.current = true;
      } catch (e) {
        console.log("error loading subjects", e);
      } finally {
        if (active) setIsLoading(false);
      }
    };
    loadSubjects();
    return () => {
      active = false;
    };
  }, []);

  useEffect(() => {
    if (!canPersistRef.current) return;
    saveSubjectsToStorage(subjects);
  }, [subjects, saveSubjectsToStorage]);

  const addSubject = useCallback((name: string, options?: AddSubjectOptions) => {
    const trimmed = name.trim();
    if (!trimmed) return;
    canPersistRef.current = true;

    setSubjects((prev) => {
      const initialPresent = Math.max(0, Math.floor(options?.initialPresent ?? 0));
      const initialAbsent = Math.max(0, Math.floor(options?.initialAbsent ?? 0));
      const targetPercentage = Math.min(
        99,
        Math.max(1, Math.floor(options?.targetPercentage ?? 75)),
      );

      const newSubject: SubjectItem = {
        id: `${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
        name: trimmed,
        targetPercentage,
        classDays: sortWeekdaysMondayFirst(options?.classDays ?? []),
        basePresent: initialPresent,
        baseAbsent: initialAbsent,
        present: initialPresent,
        absent: initialAbsent,
        logs: {},
        events: [],
        scores: { quiz1: "", quiz2: "", mid_sem: "", end_sem: "" },
      };
      return [...prev, newSubject];
    });
  }, []);

  const editSubject = useCallback((id: string, updates: EditSubjectUpdates) => {
    canPersistRef.current = true;
    setSubjects((prev) =>
      prev.map((sub) => {
        if (sub.id !== id) return sub;

        let nextLogs = sub.logs;
        let nextBasePresent = sub.basePresent;
        let nextBaseAbsent = sub.baseAbsent;

        if (updates.present !== undefined) {
          const desiredPresent = Math.max(0, Math.floor(updates.present));
          const logPresent = sumLogs(nextLogs).present;
          if (desiredPresent >= logPresent) {
            nextBasePresent = desiredPresent - logPresent;
          } else {
            nextBasePresent = 0;
            nextLogs = trimLogTypeToTarget(nextLogs, "present", desiredPresent);
          }
        }

        if (updates.absent !== undefined) {
          const desiredAbsent = Math.max(0, Math.floor(updates.absent));
          const logAbsent = sumLogs(nextLogs).absent;
          if (desiredAbsent >= logAbsent) {
            nextBaseAbsent = desiredAbsent - logAbsent;
          } else {
            nextBaseAbsent = 0;
            nextLogs = trimLogTypeToTarget(nextLogs, "absent", desiredAbsent);
          }
        }

        const nextName =
          updates.name !== undefined && updates.name.trim().length > 0
            ? updates.name.trim()
            : sub.name;

        const nextTarget =
          updates.targetPercentage !== undefined
            ? Math.min(99, Math.max(1, Math.floor(updates.targetPercentage)))
            : sub.targetPercentage;

        const nextClassDays =
          updates.classDays !== undefined
            ? sortWeekdaysMondayFirst(updates.classDays)
            : sub.classDays;

        return recalculateSubjectTotals({
          ...sub,
          name: nextName,
          targetPercentage: nextTarget,
          classDays: nextClassDays,
          basePresent: nextBasePresent,
          baseAbsent: nextBaseAbsent,
          logs: nextLogs,
        });
      }),
    );
  }, []);

  const deleteSubject = useCallback((id: string) => {
    canPersistRef.current = true;
    setSubjects((prev) => prev.filter((sub) => sub.id !== id));
  }, []);

  const logAttendance = useCallback(
    (id: string, type: AttendanceType, dateKey: string = toDateKey()) => {
      canPersistRef.current = true;
      setSubjects((prev) =>
        prev.map((sub) => {
          if (sub.id !== id) return sub;
          const existing = sub.logs[dateKey] ?? { present: 0, absent: 0 };
          const nextLogs: Record<string, DayAttendanceRecord> = {
            ...sub.logs,
            [dateKey]: {
              ...existing,
              [type]: existing[type] + 1,
            },
          };
          return recalculateSubjectTotals({
            ...sub,
            logs: nextLogs,
          });
        }),
      );
    },
    [],
  );

  const decrementAttendance = useCallback(
    (id: string, type: AttendanceType, dateKey?: string) => {
      canPersistRef.current = true;
      setSubjects((prev) =>
        prev.map((sub) => {
          if (sub.id !== id) return sub;
          const nextLogs: Record<string, DayAttendanceRecord> = { ...sub.logs };

          if (dateKey) {
            const existing = nextLogs[dateKey];
            if (!existing || existing[type] <= 0) return sub;
            const updatedEntry = {
              ...existing,
              [type]: existing[type] - 1,
            };
            if (updatedEntry.present === 0 && updatedEntry.absent === 0) {
              delete nextLogs[dateKey];
            } else {
              nextLogs[dateKey] = updatedEntry;
            }
            return recalculateSubjectTotals({ ...sub, logs: nextLogs });
          }

          const todayKey = toDateKey();
          const todayEntry = nextLogs[todayKey];
          if (todayEntry && todayEntry[type] > 0) {
            const updatedEntry = {
              ...todayEntry,
              [type]: todayEntry[type] - 1,
            };
            if (updatedEntry.present === 0 && updatedEntry.absent === 0) {
              delete nextLogs[todayKey];
            } else {
              nextLogs[todayKey] = updatedEntry;
            }
            return recalculateSubjectTotals({ ...sub, logs: nextLogs });
          }

          const baseKey = type === "present" ? "basePresent" : "baseAbsent";
          if (sub[baseKey] > 0) {
            return recalculateSubjectTotals({
              ...sub,
              [baseKey]: sub[baseKey] - 1,
            });
          }

          const sortedDatesDesc = Object.keys(nextLogs).sort().reverse();
          for (const key of sortedDatesDesc) {
            const entry = nextLogs[key];
            if (entry && entry[type] > 0) {
              const updatedEntry = {
                ...entry,
                [type]: entry[type] - 1,
              };
              if (updatedEntry.present === 0 && updatedEntry.absent === 0) {
                delete nextLogs[key];
              } else {
                nextLogs[key] = updatedEntry;
              }
              return recalculateSubjectTotals({ ...sub, logs: nextLogs });
            }
          }

          return sub;
        }),
      );
    },
    [],
  );

  const setDayAttendance = useCallback(
    (
      id: string,
      dateKey: string,
      presentCount: number,
      absentCount: number,
    ) => {
      canPersistRef.current = true;
      const p = Math.max(0, Math.floor(presentCount));
      const a = Math.max(0, Math.floor(absentCount));
      setSubjects((prev) =>
        prev.map((sub) => {
          if (sub.id !== id) return sub;
          const nextLogs: Record<string, DayAttendanceRecord> = { ...sub.logs };
          if (p === 0 && a === 0) {
            delete nextLogs[dateKey];
          } else {
            nextLogs[dateKey] = { present: p, absent: a };
          }
          return recalculateSubjectTotals({
            ...sub,
            logs: nextLogs,
          });
        }),
      );
    },
    [],
  );

  const addSubjectEvent = useCallback((subjectId: string, event: EventInput) => {
    const title = event.title.trim();
    if (!title) return;
    canPersistRef.current = true;

    const newEvent: SubjectEventItem = {
      id: `evt-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
      title,
      dateKey: event.dateKey,
      time: event.time,
      note: event.note?.trim() ? event.note.trim() : undefined,
    };

    setSubjects((prev) =>
      prev.map((sub) =>
        sub.id === subjectId
          ? { ...sub, events: [...sub.events, newEvent] }
          : sub,
      ),
    );
  }, []);

  const updateSubjectEvent = useCallback(
    (subjectId: string, eventId: string, event: EventInput) => {
      const title = event.title.trim();
      if (!title) return;
      canPersistRef.current = true;

      setSubjects((prev) =>
        prev.map((sub) => {
          if (sub.id !== subjectId) return sub;
          return {
            ...sub,
            events: sub.events.map((ev) =>
              ev.id === eventId
                ? {
                    ...ev,
                    title,
                    dateKey: event.dateKey,
                    time: event.time,
                    note: event.note?.trim() ? event.note.trim() : undefined,
                  }
                : ev,
            ),
          };
        }),
      );
    },
    [],
  );

  const deleteSubjectEvent = useCallback((subjectId: string, eventId: string) => {
    canPersistRef.current = true;
    setSubjects((prev) =>
      prev.map((sub) =>
        sub.id === subjectId
          ? { ...sub, events: sub.events.filter((ev) => ev.id !== eventId) }
          : sub,
      ),
    );
  }, []);

  const updateScore = useCallback((id: string, examType: ExamType, value: string) => {
    canPersistRef.current = true;
    const sanitized = value.replace(/[^0-9.]/g, "");
    const parts = sanitized.split(".");
    const cleanValue =
      parts.length > 2 ? `${parts[0]}.${parts.slice(1).join("")}` : sanitized;

    setSubjects((prev) =>
      prev.map((sub) => {
        if (sub.id !== id) return sub;
        return {
          ...sub,
          scores: {
            ...sub.scores,
            [examType]: cleanValue,
          },
        };
      }),
    );
  }, []);

  return (
    <SubjectContext.Provider
      value={{
        subjects,
        isLoading,
        addSubject,
        editSubject,
        logAttendance,
        decrementAttendance,
        setDayAttendance,
        addSubjectEvent,
        updateSubjectEvent,
        deleteSubjectEvent,
        updateScore,
        deleteSubject,
      }}
    >
      {children}
    </SubjectContext.Provider>
  );
}

export function useSubjects() {
  const context = useContext(SubjectContext);
  if (!context) {
    throw new Error("useSubjects must be used inside a SubjectProvider");
  }
  return context;
}
