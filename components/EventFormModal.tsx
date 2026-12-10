import React, { useEffect, useMemo, useState } from "react";
import {
  Pressable,
  ScrollView,
  Text,
  TextInput,
  View,
} from "react-native";
import { Ionicons } from "@expo/vector-icons";
import BlurredCenteredModal from "@/components/BlurredCenteredModal";
import { SubjectList } from "@/constants/subjectData";
import { DarkPalette } from "@/constants/theme";
import { Portal } from "@/context/PortalContext";
import {
  addDaysToDateKey,
  formatReadableDate,
  formatTime12h,
  getMonthCalendarCells,
  MONTH_NAMES,
  parseDateKey,
  toDateKey,
  WEEKDAY_SHORT,
} from "@/utils/attendance";
import { triggerLightHaptic, triggerSelectionHaptic } from "@/utils/haptics";

const TITLE_PRESETS = [
  "Quiz",
  "Mid Sem",
  "Lab Viva",
  "Assignment",
  "Presentation",
] as const;

const TIME_PRESETS = ["09:00", "10:30", "14:00", "16:00", "18:00"] as const;

export interface EventFormValues {
  subjectId: string;
  title: string;
  dateKey: string;
  time: string;
  note?: string;
}

interface EventFormModalProps {
  visible: boolean;
  mode: "create" | "edit";
  subjects: SubjectList;
  initialValues?: Partial<EventFormValues>;
  onClose: () => void;
  onSubmit: (values: EventFormValues) => void;
  onDelete?: () => void;
}

function parseTimeParts(time24: string): {
  hour12: number;
  minute: number;
  period: "AM" | "PM";
} {
  const [hStr, mStr] = time24.split(":");
  const h24 = Number(hStr);
  const m = Number(mStr);
  const safeH24 = Number.isFinite(h24) ? Math.min(23, Math.max(0, h24)) : 9;
  const safeM = Number.isFinite(m) ? Math.min(59, Math.max(0, m)) : 0;
  const period: "AM" | "PM" = safeH24 >= 12 ? "PM" : "AM";
  const hour12 = safeH24 % 12 === 0 ? 12 : safeH24 % 12;
  return { hour12, minute: safeM, period };
}

function buildTime24(hour12: number, minute: number, period: "AM" | "PM"): string {
  let h24 = hour12 % 12;
  if (period === "PM") h24 += 12;
  return `${String(h24).padStart(2, "0")}:${String(minute).padStart(2, "0")}`;
}

function EventFormBody({
  mode,
  subjects,
  initialValues,
  onClose,
  onSubmit,
  onDelete,
}: Omit<EventFormModalProps, "visible">) {
  const todayKey = toDateKey();
  const tomorrowKey = addDaysToDateKey(todayKey, 1);
  const plus3Key = addDaysToDateKey(todayKey, 3);
  const plus7Key = addDaysToDateKey(todayKey, 7);

  const initialDate = initialValues?.dateKey ?? todayKey;
  const initialTime = parseTimeParts(initialValues?.time ?? "10:00");
  const initialParsed = parseDateKey(initialDate);

  const [subjectId, setSubjectId] = useState(
    initialValues?.subjectId ?? subjects[0]?.id ?? "",
  );
  const [title, setTitle] = useState(initialValues?.title ?? "");
  const [dateKey, setDateKey] = useState(initialDate);
  const [hour12, setHour12] = useState(initialTime.hour12);
  const [minute, setMinute] = useState(initialTime.minute);
  const [period, setPeriod] = useState<"AM" | "PM">(initialTime.period);
  const [note, setNote] = useState(initialValues?.note ?? "");
  const [titleError, setTitleError] = useState(false);
  const [showMonthGrid, setShowMonthGrid] = useState(false);
  const [pickerYear, setPickerYear] = useState(initialParsed.getFullYear());
  const [pickerMonth, setPickerMonth] = useState(initialParsed.getMonth());

  useEffect(() => {
    const nextDateKey = initialValues?.dateKey ?? toDateKey();
    const timeParts = parseTimeParts(initialValues?.time ?? "10:00");
    const parsed = parseDateKey(nextDateKey);

    setSubjectId(initialValues?.subjectId ?? subjects[0]?.id ?? "");
    setTitle(initialValues?.title ?? "");
    setDateKey(nextDateKey);
    setHour12(timeParts.hour12);
    setMinute(timeParts.minute);
    setPeriod(timeParts.period);
    setNote(initialValues?.note ?? "");
    setTitleError(false);
    setShowMonthGrid(false);
    setPickerYear(parsed.getFullYear());
    setPickerMonth(parsed.getMonth());
  }, [initialValues, subjects]);

  const currentTime24 = buildTime24(hour12, minute, period);

  const calendarRows = useMemo(() => {
    const cells = getMonthCalendarCells(pickerYear, pickerMonth);
    const rows: (typeof cells)[] = [];
    for (let i = 0; i < cells.length; i += 7) {
      rows.push(cells.slice(i, i + 7));
    }
    return rows;
  }, [pickerYear, pickerMonth]);

  const stepHour = (delta: number) => {
    triggerSelectionHaptic();
    setHour12((prev) => ((prev - 1 + delta + 12) % 12) + 1);
  };

  const stepMinute = (delta: number) => {
    triggerSelectionHaptic();
    setMinute((prev) => (prev + delta + 60) % 60);
  };

  const selectDatePreset = (key: string) => {
    triggerSelectionHaptic();
    setDateKey(key);
    const parsed = parseDateKey(key);
    setPickerYear(parsed.getFullYear());
    setPickerMonth(parsed.getMonth());
  };

  const handlePrevPickerMonth = () => {
    triggerSelectionHaptic();
    if (pickerMonth === 0) {
      setPickerYear((y) => y - 1);
      setPickerMonth(11);
    } else {
      setPickerMonth((m) => m - 1);
    }
  };

  const handleNextPickerMonth = () => {
    triggerSelectionHaptic();
    if (pickerMonth === 11) {
      setPickerYear((y) => y + 1);
      setPickerMonth(0);
    } else {
      setPickerMonth((m) => m + 1);
    }
  };

  const handleSave = () => {
    const trimmedTitle = title.trim();
    if (!trimmedTitle) {
      setTitleError(true);
      return;
    }
    if (!subjectId) return;
    triggerLightHaptic();
    onSubmit({
      subjectId,
      title: trimmedTitle,
      dateKey,
      time: currentTime24,
      note: note.trim() ? note.trim() : undefined,
    });
    onClose();
  };

  return (
    <>
      {/* Header */}
      <View
        style={{
          flexDirection: "row",
          alignItems: "center",
          justifyContent: "space-between",
          marginBottom: 14,
        }}
      >
        <Text
          style={{
            fontFamily: "display-bold",
            fontSize: 19.5,
            color: DarkPalette.textPrimary,
          }}
        >
          {mode === "create" ? "Add Event Reminder" : "Edit Reminder"}
        </Text>
        <Pressable
          onPress={onClose}
          style={{
            width: 32,
            height: 32,
            borderRadius: 16,
            backgroundColor: DarkPalette.surfaceElevated,
            alignItems: "center",
            justifyContent: "center",
          }}
        >
          <Ionicons
            name="close"
            size={18}
            color={DarkPalette.textSecondary}
          />
        </Pressable>
      </View>

      <ScrollView
        showsVerticalScrollIndicator={false}
        keyboardShouldPersistTaps="handled"
        style={{ flexShrink: 1 }}
      >
        {/* Subject Picker */}
        <Text
          style={{
            fontFamily: "sans-semibold",
            fontSize: 11.5,
            color: DarkPalette.textSecondary,
            marginBottom: 8,
            letterSpacing: 0.5,
            textTransform: "uppercase",
          }}
        >
          Subject
        </Text>
        <ScrollView
          horizontal
          showsHorizontalScrollIndicator={false}
          contentContainerStyle={{ gap: 7, marginBottom: 14 }}
        >
          {subjects.map((sub) => {
            const active = sub.id === subjectId;
            return (
              <Pressable
                key={sub.id}
                onPress={() => {
                  triggerSelectionHaptic();
                  setSubjectId(sub.id);
                }}
                style={{
                  paddingHorizontal: 12,
                  paddingVertical: 7,
                  borderRadius: 999,
                  backgroundColor: active
                    ? DarkPalette.accentSolid
                    : DarkPalette.surfaceElevated,
                  borderWidth: 1,
                  borderColor: active
                    ? DarkPalette.accentSolid
                    : DarkPalette.border,
                }}
              >
                <Text
                  style={{
                    fontFamily: "sans-semibold",
                    fontSize: 12,
                    color: active
                      ? DarkPalette.accentSolidText
                      : DarkPalette.textSecondary,
                  }}
                >
                  {sub.name}
                </Text>
              </Pressable>
            );
          })}
        </ScrollView>

        {/* Event Title + Quick Chips */}
        <Text
          style={{
            fontFamily: "sans-semibold",
            fontSize: 11.5,
            color: DarkPalette.textSecondary,
            marginBottom: 8,
            letterSpacing: 0.5,
            textTransform: "uppercase",
          }}
        >
          Event / Reminder
        </Text>
        <ScrollView
          horizontal
          showsHorizontalScrollIndicator={false}
          contentContainerStyle={{ gap: 6, marginBottom: 9 }}
        >
          {TITLE_PRESETS.map((preset) => (
            <Pressable
              key={preset}
              onPress={() => {
                triggerSelectionHaptic();
                setTitle(preset);
                setTitleError(false);
              }}
              style={{
                paddingHorizontal: 10,
                paddingVertical: 5.5,
                borderRadius: 999,
                backgroundColor:
                  title === preset
                    ? DarkPalette.eventBg
                    : DarkPalette.surfaceElevated,
                borderWidth: 1,
                borderColor:
                  title === preset
                    ? DarkPalette.eventBorder
                    : DarkPalette.border,
              }}
            >
              <Text
                style={{
                  fontFamily: "sans-medium",
                  fontSize: 11.5,
                  color:
                    title === preset
                      ? DarkPalette.eventBright
                      : DarkPalette.textSecondary,
                }}
              >
                {preset}
              </Text>
            </Pressable>
          ))}
        </ScrollView>

        <TextInput
          value={title}
          onChangeText={(t) => {
            setTitle(t);
            if (titleError && t.trim()) setTitleError(false);
          }}
          placeholder="e.g. Quiz 1, Lab Submission..."
          placeholderTextColor={DarkPalette.textMuted}
          style={{
            backgroundColor: DarkPalette.surfaceElevated,
            borderRadius: 13,
            borderWidth: 1,
            borderColor: titleError
              ? DarkPalette.absent
              : DarkPalette.borderStrong,
            paddingHorizontal: 13,
            paddingVertical: 11,
            fontFamily: "sans-medium",
            fontSize: 14,
            color: DarkPalette.textPrimary,
            marginBottom: titleError ? 6 : 14,
          }}
        />
        {titleError && (
          <Text
            style={{
              fontFamily: "sans-medium",
              fontSize: 12,
              color: DarkPalette.absentBright,
              marginBottom: 10,
            }}
          >
            Please enter a title for the reminder
          </Text>
        )}

        {/* Day Selector */}
        <View
          style={{
            flexDirection: "row",
            alignItems: "center",
            justifyContent: "space-between",
            marginBottom: 8,
          }}
        >
          <Text
            style={{
              fontFamily: "sans-semibold",
              fontSize: 11.5,
              color: DarkPalette.textSecondary,
              letterSpacing: 0.5,
              textTransform: "uppercase",
            }}
          >
            Day · {formatReadableDate(dateKey, false)}
          </Text>
          <Pressable
            onPress={() => {
              triggerSelectionHaptic();
              setShowMonthGrid((v) => !v);
            }}
          >
            <Text
              style={{
                fontFamily: "sans-semibold",
                fontSize: 12,
                color: DarkPalette.eventBright,
              }}
            >
              {showMonthGrid ? "Hide Calendar" : "Pick Date"}
            </Text>
          </Pressable>
        </View>

        <View style={{ flexDirection: "row", gap: 6, marginBottom: 11 }}>
          {[
            { label: "Today", key: todayKey },
            { label: "Tomorrow", key: tomorrowKey },
            { label: "+3 Days", key: plus3Key },
            { label: "+1 Week", key: plus7Key },
          ].map((opt) => {
            const selected = dateKey === opt.key;
            return (
              <Pressable
                key={opt.label}
                onPress={() => selectDatePreset(opt.key)}
                style={{
                  flex: 1,
                  paddingVertical: 7.5,
                  borderRadius: 10,
                  alignItems: "center",
                  backgroundColor: selected
                    ? DarkPalette.accentSolid
                    : DarkPalette.surfaceElevated,
                  borderWidth: 1,
                  borderColor: selected
                    ? DarkPalette.accentSolid
                    : DarkPalette.border,
                }}
              >
                <Text
                  style={{
                    fontFamily: "sans-semibold",
                    fontSize: 11,
                    color: selected
                      ? DarkPalette.accentSolidText
                      : DarkPalette.textSecondary,
                  }}
                >
                  {opt.label}
                </Text>
              </Pressable>
            );
          })}
        </View>

        {showMonthGrid && (
          <View
            style={{
              backgroundColor: DarkPalette.surfaceElevated,
              borderRadius: 13,
              borderWidth: 1,
              borderColor: DarkPalette.border,
              padding: 10,
              marginBottom: 12,
            }}
          >
            <View
              style={{
                flexDirection: "row",
                alignItems: "center",
                justifyContent: "space-between",
                marginBottom: 8,
              }}
            >
              <Pressable onPress={handlePrevPickerMonth} style={{ padding: 4 }}>
                <Ionicons
                  name="chevron-back"
                  size={16}
                  color={DarkPalette.textPrimary}
                />
              </Pressable>
              <Text
                style={{
                  fontFamily: "display-semibold",
                  fontSize: 13.5,
                  color: DarkPalette.textPrimary,
                }}
              >
                {MONTH_NAMES[pickerMonth]} {pickerYear}
              </Text>
              <Pressable onPress={handleNextPickerMonth} style={{ padding: 4 }}>
                <Ionicons
                  name="chevron-forward"
                  size={16}
                  color={DarkPalette.textPrimary}
                />
              </Pressable>
            </View>

            <View style={{ flexDirection: "row", gap: 4, marginBottom: 5 }}>
              {WEEKDAY_SHORT.map((w) => (
                <View key={w} style={{ flex: 1, alignItems: "center" }}>
                  <Text
                    style={{
                      fontFamily: "sans-medium",
                      fontSize: 10,
                      color: DarkPalette.textMuted,
                    }}
                  >
                    {w}
                  </Text>
                </View>
              ))}
            </View>

            <View style={{ gap: 4 }}>
              {calendarRows.map((week, rIdx) => (
                <View key={`row-${rIdx}`} style={{ flexDirection: "row", gap: 4 }}>
                  {week.map((cell, cIdx) => {
                    if (!cell.dateKey || cell.dayNumber === null) {
                      return (
                        <View
                          key={`blank-${rIdx}-${cIdx}`}
                          style={{ flex: 1, height: 30 }}
                        />
                      );
                    }
                    const selected = cell.dateKey === dateKey;
                    return (
                      <Pressable
                        key={cell.dateKey}
                        onPress={() => selectDatePreset(cell.dateKey!)}
                        style={{
                          flex: 1,
                          height: 30,
                          borderRadius: 7,
                          alignItems: "center",
                          justifyContent: "center",
                          backgroundColor: selected
                            ? DarkPalette.accentSolid
                            : DarkPalette.surface,
                          borderWidth: 1,
                          borderColor: selected
                            ? DarkPalette.accentSolid
                            : DarkPalette.border,
                        }}
                      >
                        <Text
                          style={{
                            fontFamily: "mono-bold",
                            fontSize: 11,
                            color: selected
                              ? DarkPalette.accentSolidText
                              : DarkPalette.textSecondary,
                          }}
                        >
                          {cell.dayNumber}
                        </Text>
                      </Pressable>
                    );
                  })}
                </View>
              ))}
            </View>
          </View>
        )}

        {/* Time Selector */}
        <Text
          style={{
            fontFamily: "sans-semibold",
            fontSize: 11.5,
            color: DarkPalette.textSecondary,
            marginBottom: 8,
            letterSpacing: 0.5,
            textTransform: "uppercase",
          }}
        >
          Time · {formatTime12h(currentTime24)}
        </Text>

        <View
          style={{
            flexDirection: "row",
            alignItems: "center",
            gap: 8,
            backgroundColor: DarkPalette.surfaceElevated,
            borderRadius: 13,
            borderWidth: 1,
            borderColor: DarkPalette.border,
            padding: 9,
            marginBottom: 9,
          }}
        >
          <View
            style={{
              flex: 1,
              flexDirection: "row",
              alignItems: "center",
              justifyContent: "space-between",
            }}
          >
            <Pressable
              onPress={() => stepHour(-1)}
              style={{
                width: 28,
                height: 28,
                borderRadius: 8,
                backgroundColor: DarkPalette.surface,
                alignItems: "center",
                justifyContent: "center",
              }}
            >
              <Ionicons name="remove" size={14} color={DarkPalette.textPrimary} />
            </Pressable>
            <Text
              style={{
                fontFamily: "mono-bold",
                fontSize: 17,
                color: DarkPalette.textPrimary,
              }}
            >
              {String(hour12).padStart(2, "0")}
            </Text>
            <Pressable
              onPress={() => stepHour(1)}
              style={{
                width: 28,
                height: 28,
                borderRadius: 8,
                backgroundColor: DarkPalette.surface,
                alignItems: "center",
                justifyContent: "center",
              }}
            >
              <Ionicons name="add" size={14} color={DarkPalette.textPrimary} />
            </Pressable>
          </View>

          <Text
            style={{
              fontFamily: "mono-bold",
              fontSize: 17,
              color: DarkPalette.textMuted,
            }}
          >
            :
          </Text>

          <View
            style={{
              flex: 1,
              flexDirection: "row",
              alignItems: "center",
              justifyContent: "space-between",
            }}
          >
            <Pressable
              onPress={() => stepMinute(-5)}
              style={{
                width: 28,
                height: 28,
                borderRadius: 8,
                backgroundColor: DarkPalette.surface,
                alignItems: "center",
                justifyContent: "center",
              }}
            >
              <Ionicons name="remove" size={14} color={DarkPalette.textPrimary} />
            </Pressable>
            <Text
              style={{
                fontFamily: "mono-bold",
                fontSize: 17,
                color: DarkPalette.textPrimary,
              }}
            >
              {String(minute).padStart(2, "0")}
            </Text>
            <Pressable
              onPress={() => stepMinute(5)}
              style={{
                width: 28,
                height: 28,
                borderRadius: 8,
                backgroundColor: DarkPalette.surface,
                alignItems: "center",
                justifyContent: "center",
              }}
            >
              <Ionicons name="add" size={14} color={DarkPalette.textPrimary} />
            </Pressable>
          </View>

          <Pressable
            onPress={() => {
              triggerSelectionHaptic();
              setPeriod((p) => (p === "AM" ? "PM" : "AM"));
            }}
            style={{
              paddingHorizontal: 11,
              paddingVertical: 7,
              borderRadius: 9,
              backgroundColor: DarkPalette.accentSolid,
            }}
          >
            <Text
              style={{
                fontFamily: "mono-bold",
                fontSize: 12.5,
                color: DarkPalette.accentSolidText,
              }}
            >
              {period}
            </Text>
          </Pressable>
        </View>

        <ScrollView
          horizontal
          showsHorizontalScrollIndicator={false}
          contentContainerStyle={{ gap: 6, marginBottom: 14 }}
        >
          {TIME_PRESETS.map((tp) => {
            const active = currentTime24 === tp;
            return (
              <Pressable
                key={tp}
                onPress={() => {
                  triggerSelectionHaptic();
                  const parsed = parseTimeParts(tp);
                  setHour12(parsed.hour12);
                  setMinute(parsed.minute);
                  setPeriod(parsed.period);
                }}
                style={{
                  paddingHorizontal: 9,
                  paddingVertical: 5.5,
                  borderRadius: 8,
                  backgroundColor: active
                    ? DarkPalette.accentSoft
                    : DarkPalette.surfaceElevated,
                  borderWidth: 1,
                  borderColor: active
                    ? DarkPalette.accentBorder
                    : DarkPalette.border,
                }}
              >
                <Text
                  style={{
                    fontFamily: "mono-medium",
                    fontSize: 11,
                    color: active
                      ? DarkPalette.textPrimary
                      : DarkPalette.textSecondary,
                  }}
                >
                  {formatTime12h(tp)}
                </Text>
              </Pressable>
            );
          })}
        </ScrollView>

        {/* Optional Note */}
        <Text
          style={{
            fontFamily: "sans-semibold",
            fontSize: 11.5,
            color: DarkPalette.textSecondary,
            marginBottom: 7,
            letterSpacing: 0.5,
            textTransform: "uppercase",
          }}
        >
          Note (Optional)
        </Text>
        <TextInput
          value={note}
          onChangeText={setNote}
          placeholder="e.g. Room 204, Chapters 1-3"
          placeholderTextColor={DarkPalette.textMuted}
          style={{
            backgroundColor: DarkPalette.surfaceElevated,
            borderRadius: 12,
            borderWidth: 1,
            borderColor: DarkPalette.border,
            paddingHorizontal: 13,
            paddingVertical: 10,
            fontFamily: "sans-regular",
            fontSize: 13,
            color: DarkPalette.textPrimary,
            marginBottom: 16,
          }}
        />
      </ScrollView>

      {/* Footer Actions */}
      <View style={{ flexDirection: "row", gap: 10 }}>
        {mode === "edit" && onDelete && (
          <Pressable
            onPress={() => {
              triggerLightHaptic();
              onDelete();
              onClose();
            }}
            style={{
              paddingHorizontal: 13,
              paddingVertical: 13,
              borderRadius: 13,
              backgroundColor: DarkPalette.absentBg,
              borderWidth: 1,
              borderColor: DarkPalette.absentBorder,
              alignItems: "center",
              justifyContent: "center",
            }}
          >
            <Ionicons
              name="trash-outline"
              size={18}
              color={DarkPalette.absentBright}
            />
          </Pressable>
        )}

        <Pressable
          onPress={onClose}
          style={{
            flex: 1,
            paddingVertical: 13,
            borderRadius: 13,
            backgroundColor: DarkPalette.surfaceElevated,
            borderWidth: 1,
            borderColor: DarkPalette.border,
            alignItems: "center",
          }}
        >
          <Text
            style={{
              fontFamily: "sans-semibold",
              fontSize: 14,
              color: DarkPalette.textSecondary,
            }}
          >
            Cancel
          </Text>
        </Pressable>

        <Pressable
          onPress={handleSave}
          style={{
            flex: 1.5,
            paddingVertical: 13,
            borderRadius: 13,
            backgroundColor: DarkPalette.accentSolid,
            alignItems: "center",
          }}
        >
          <Text
            style={{
              fontFamily: "sans-bold",
              fontSize: 14,
              color: DarkPalette.accentSolidText,
            }}
          >
            {mode === "create" ? "Save Reminder" : "Update Reminder"}
          </Text>
        </Pressable>
      </View>
    </>
  );
}

export default function EventFormModal({
  visible,
  mode,
  subjects,
  initialValues,
  onClose,
  onSubmit,
  onDelete,
}: EventFormModalProps) {
  if (!visible) return null;

  return (
    <Portal name="event-form-modal">
      <BlurredCenteredModal onClose={onClose}>
        <EventFormBody
          mode={mode}
          subjects={subjects}
          initialValues={initialValues}
          onClose={onClose}
          onSubmit={onSubmit}
          onDelete={onDelete}
        />
      </BlurredCenteredModal>
    </Portal>
  );
}
