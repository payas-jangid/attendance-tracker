import React, { useMemo } from "react";
import { Pressable, Text, View } from "react-native";
import { Ionicons } from "@expo/vector-icons";
import { DayAttendanceRecord, WeekdayIndex } from "@/constants/subjectData";
import { DarkPalette } from "@/constants/theme";
import {
  getDayBoxStatus,
  getMonthCalendarCells,
  MONTH_NAMES,
  parseDateKey,
  toDateKey,
  WEEKDAY_SHORT,
} from "@/utils/attendance";
import { triggerSelectionHaptic } from "@/utils/haptics";

interface AttendanceCalendarProps {
  year: number;
  monthIndex: number;
  selectedDateKey: string;
  logsByDate: Record<string, DayAttendanceRecord>;
  eventDates?: Set<string>;
  scheduledWeekdays?: Set<WeekdayIndex>;
  onSelectDate: (dateKey: string) => void;
  onPrevMonth: () => void;
  onNextMonth: () => void;
  onPressToday: () => void;
}

export default function AttendanceCalendar({
  year,
  monthIndex,
  selectedDateKey,
  logsByDate,
  eventDates,
  scheduledWeekdays,
  onSelectDate,
  onPrevMonth,
  onNextMonth,
  onPressToday,
}: AttendanceCalendarProps) {
  const todayKey = toDateKey();
  const cells = useMemo(
    () => getMonthCalendarCells(year, monthIndex),
    [year, monthIndex],
  );

  const monthPrefix = `${year}-${String(monthIndex + 1).padStart(2, "0")}-`;

  const monthSummary = useMemo(() => {
    let present = 0;
    let absent = 0;
    for (const [key, rec] of Object.entries(logsByDate)) {
      if (key.startsWith(monthPrefix)) {
        present += rec.present;
        absent += rec.absent;
      }
    }
    const total = present + absent;
    const pct = total === 0 ? null : Number(((present / total) * 100).toFixed(1));
    return { present, absent, total, pct };
  }, [logsByDate, monthPrefix]);

  const rows = useMemo(() => {
    const grouped: (typeof cells)[] = [];
    for (let i = 0; i < cells.length; i += 7) {
      grouped.push(cells.slice(i, i + 7));
    }
    return grouped;
  }, [cells]);

  return (
    <View
      style={{
        backgroundColor: DarkPalette.surface,
        borderRadius: 20,
        borderWidth: 1,
        borderColor: DarkPalette.borderStrong,
        padding: 14,
      }}
    >
      {/* Month Header */}
      <View
        style={{
          flexDirection: "row",
          alignItems: "center",
          justifyContent: "space-between",
          marginBottom: 14,
        }}
      >
        <View style={{ flexDirection: "row", alignItems: "center", gap: 6 }}>
          <Pressable
            onPress={() => {
              triggerSelectionHaptic();
              onPrevMonth();
            }}
            style={{
              width: 34,
              height: 34,
              borderRadius: 11,
              backgroundColor: DarkPalette.surfaceElevated,
              borderWidth: 1,
              borderColor: DarkPalette.border,
              alignItems: "center",
              justifyContent: "center",
            }}
          >
            <Ionicons
              name="chevron-back"
              size={17}
              color={DarkPalette.textPrimary}
            />
          </Pressable>

          <Text
            style={{
              fontFamily: "display-bold",
              fontSize: 17,
              color: DarkPalette.textPrimary,
              minWidth: 140,
              textAlign: "center",
            }}
          >
            {MONTH_NAMES[monthIndex]} {year}
          </Text>

          <Pressable
            onPress={() => {
              triggerSelectionHaptic();
              onNextMonth();
            }}
            style={{
              width: 34,
              height: 34,
              borderRadius: 11,
              backgroundColor: DarkPalette.surfaceElevated,
              borderWidth: 1,
              borderColor: DarkPalette.border,
              alignItems: "center",
              justifyContent: "center",
            }}
          >
            <Ionicons
              name="chevron-forward"
              size={17}
              color={DarkPalette.textPrimary}
            />
          </Pressable>
        </View>

        <Pressable
          onPress={() => {
            triggerSelectionHaptic();
            onPressToday();
          }}
          style={{
            paddingHorizontal: 11,
            paddingVertical: 7,
            borderRadius: 10,
            backgroundColor: DarkPalette.surfaceElevated,
            borderWidth: 1,
            borderColor: DarkPalette.borderStrong,
          }}
        >
          <Text
            style={{
              fontFamily: "sans-bold",
              fontSize: 12,
              color: DarkPalette.textPrimary,
            }}
          >
            Today
          </Text>
        </Pressable>
      </View>

      {/* Weekday Labels */}
      <View style={{ flexDirection: "row", gap: 6, marginBottom: 7 }}>
        {WEEKDAY_SHORT.map((day) => (
          <View key={day} style={{ flex: 1, alignItems: "center" }}>
            <Text
              style={{
                fontFamily: "sans-semibold",
                fontSize: 11,
                color: DarkPalette.textMuted,
              }}
            >
              {day}
            </Text>
          </View>
        ))}
      </View>

      {/* Calendar Boxes Grid */}
      <View style={{ gap: 6 }}>
        {rows.map((week, rowIdx) => (
          <View key={`week-${rowIdx}`} style={{ flexDirection: "row", gap: 6 }}>
            {week.map((cell, colIdx) => {
              if (!cell.dateKey || cell.dayNumber === null) {
                return (
                  <View
                    key={`empty-${rowIdx}-${colIdx}`}
                    style={{ flex: 1, aspectRatio: 1 }}
                  />
                );
              }

              const record = logsByDate[cell.dateKey];
              const status = getDayBoxStatus(record);
              const isSelected = cell.dateKey === selectedDateKey;
              const isToday = cell.dateKey === todayKey;
              const totalSessions = (record?.present ?? 0) + (record?.absent ?? 0);
              const hasEvent = eventDates?.has(cell.dateKey) ?? false;
              const weekday = parseDateKey(cell.dateKey).getDay() as WeekdayIndex;
              const isScheduledDay = scheduledWeekdays?.has(weekday) ?? false;

              let bgColor: string = "#151923";
              let borderColor: string = "#232938";
              let textColor: string = DarkPalette.textSecondary;

              if (status === "present") {
                bgColor = DarkPalette.presentBoxBg;
                borderColor = DarkPalette.present;
                textColor = "#86EFAC";
              } else if (status === "absent") {
                bgColor = DarkPalette.absentBoxBg;
                borderColor = DarkPalette.absent;
                textColor = "#FCA5A5";
              } else if (status === "mixed") {
                bgColor = "transparent";
                borderColor = "#94A3B8";
                textColor = DarkPalette.textPrimary;
              } else if (isToday) {
                borderColor = DarkPalette.borderStrong;
                textColor = DarkPalette.textPrimary;
              }

              if (isSelected) {
                borderColor = "#F4F4F6";
              }

              return (
                <Pressable
                  key={cell.dateKey}
                  onPress={() => {
                    triggerSelectionHaptic();
                    onSelectDate(cell.dateKey!);
                  }}
                  style={{
                    flex: 1,
                    aspectRatio: 1,
                    borderRadius: 10,
                    overflow: "hidden",
                    backgroundColor: bgColor,
                    borderWidth: isSelected ? 2 : 1.25,
                    borderColor,
                    alignItems: "center",
                    justifyContent: "center",
                    position: "relative",
                  }}
                >
                  {status === "mixed" && (
                    <View
                      pointerEvents="none"
                      style={{
                        position: "absolute",
                        inset: 0,
                        flexDirection: "row",
                      }}
                    >
                      <View
                        style={{
                          flex: 1,
                          backgroundColor: DarkPalette.presentBoxBg,
                        }}
                      />
                      <View
                        style={{
                          flex: 1,
                          backgroundColor: DarkPalette.absentBoxBg,
                        }}
                      />
                    </View>
                  )}

                  <Text
                    style={{
                      fontFamily:
                        status !== "none" || isSelected || isToday
                          ? "mono-bold"
                          : "mono-medium",
                      fontSize: 12.5,
                      color: textColor,
                    }}
                  >
                    {cell.dayNumber}
                  </Text>

                  {hasEvent && (
                    <View
                      style={{
                        position: "absolute",
                        top: 4,
                        left: 4,
                        width: 5,
                        height: 5,
                        borderRadius: 3,
                        backgroundColor: DarkPalette.eventBright,
                      }}
                    />
                  )}

                  {isToday && (
                    <View
                      style={{
                        position: "absolute",
                        top: 4,
                        right: 4,
                        width: 4.5,
                        height: 4.5,
                        borderRadius: 3,
                        backgroundColor: "#F4F4F6",
                      }}
                    />
                  )}

                  {totalSessions > 1 ? (
                    <View
                      style={{
                        position: "absolute",
                        bottom: 2,
                        right: 4,
                      }}
                    >
                      <Text
                        style={{
                          fontFamily: "mono-bold",
                          fontSize: 8.5,
                          color: textColor,
                        }}
                      >
                        ×{totalSessions}
                      </Text>
                    </View>
                  ) : (
                    status === "none" &&
                    isScheduledDay && (
                      <View
                        style={{
                          position: "absolute",
                          bottom: 4,
                          width: 4,
                          height: 4,
                          borderRadius: 2,
                          backgroundColor: DarkPalette.textMuted,
                        }}
                      />
                    )
                  )}
                </Pressable>
              );
            })}
          </View>
        ))}
      </View>

      {/* Legend + Month Summary */}
      <View
        style={{
          marginTop: 14,
          paddingTop: 12,
          borderTopWidth: 1,
          borderTopColor: DarkPalette.border,
          gap: 10,
        }}
      >
        <View
          style={{
            flexDirection: "row",
            alignItems: "center",
            justifyContent: "space-between",
            flexWrap: "wrap",
            gap: 10,
          }}
        >
          <View style={{ flexDirection: "row", alignItems: "center", gap: 5 }}>
            <View
              style={{
                width: 12,
                height: 12,
                borderRadius: 3.5,
                backgroundColor: DarkPalette.presentBoxBg,
                borderWidth: 1.25,
                borderColor: DarkPalette.present,
              }}
            />
            <Text
              style={{
                fontFamily: "sans-medium",
                fontSize: 11.5,
                color: DarkPalette.textSecondary,
              }}
            >
              Present
            </Text>
          </View>

          <View style={{ flexDirection: "row", alignItems: "center", gap: 5 }}>
            <View
              style={{
                width: 12,
                height: 12,
                borderRadius: 3.5,
                backgroundColor: DarkPalette.absentBoxBg,
                borderWidth: 1.25,
                borderColor: DarkPalette.absent,
              }}
            />
            <Text
              style={{
                fontFamily: "sans-medium",
                fontSize: 11.5,
                color: DarkPalette.textSecondary,
              }}
            >
              Absent
            </Text>
          </View>

          <View style={{ flexDirection: "row", alignItems: "center", gap: 5 }}>
            <View
              style={{
                width: 12,
                height: 12,
                borderRadius: 3.5,
                overflow: "hidden",
                flexDirection: "row",
                borderWidth: 1.25,
                borderColor: "#94A3B8",
              }}
            >
              <View
                style={{
                  flex: 1,
                  backgroundColor: DarkPalette.presentBoxBg,
                }}
              />
              <View
                style={{
                  flex: 1,
                  backgroundColor: DarkPalette.absentBoxBg,
                }}
              />
            </View>
            <Text
              style={{
                fontFamily: "sans-medium",
                fontSize: 11.5,
                color: DarkPalette.textSecondary,
              }}
            >
              Mixed
            </Text>
          </View>

          <View style={{ flexDirection: "row", alignItems: "center", gap: 5 }}>
            <View
              style={{
                width: 6,
                height: 6,
                borderRadius: 3,
                backgroundColor: DarkPalette.eventBright,
              }}
            />
            <Text
              style={{
                fontFamily: "sans-medium",
                fontSize: 11.5,
                color: DarkPalette.textSecondary,
              }}
            >
              Event
            </Text>
          </View>
        </View>

        <View
          style={{
            flexDirection: "row",
            backgroundColor: DarkPalette.surfaceElevated,
            borderRadius: 12,
            borderWidth: 1,
            borderColor: DarkPalette.border,
            paddingVertical: 9,
            paddingHorizontal: 12,
            justifyContent: "space-between",
            alignItems: "center",
          }}
        >
          <View style={{ flexDirection: "row", alignItems: "center", gap: 14 }}>
            <Text
              style={{
                fontFamily: "mono-bold",
                fontSize: 12,
                color: DarkPalette.presentBright,
              }}
            >
              {monthSummary.present} Present
            </Text>
            <Text
              style={{
                fontFamily: "mono-bold",
                fontSize: 12,
                color: DarkPalette.absentBright,
              }}
            >
              {monthSummary.absent} Absent
            </Text>
          </View>
          <Text
            style={{
              fontFamily: "mono-bold",
              fontSize: 12,
              color:
                monthSummary.pct === null
                  ? DarkPalette.textMuted
                  : monthSummary.pct >= 75
                    ? DarkPalette.presentBright
                    : DarkPalette.absentBright,
            }}
          >
            {monthSummary.pct === null ? "No logs" : `${monthSummary.pct}% month`}
          </Text>
        </View>
      </View>
    </View>
  );
}
