import React, { useMemo } from "react";
import { Pressable, Text, View } from "react-native";
import { Ionicons } from "@expo/vector-icons";
import { DayAttendanceRecord } from "@/constants/subjectData";
import { DarkPalette } from "@/constants/theme";
import {
  getDayBoxStatus,
  getMonthCalendarCells,
  MONTH_NAMES,
  toDateKey,
  WEEKDAY_SHORT,
} from "@/utils/attendance";
import { triggerSelectionHaptic } from "@/utils/haptics";

interface AttendanceCalendarProps {
  year: number;
  monthIndex: number;
  selectedDateKey: string;
  logsByDate: Record<string, DayAttendanceRecord>;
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
        borderRadius: 24,
        borderWidth: 1,
        borderColor: DarkPalette.borderStrong,
        padding: 16,
        shadowColor: "#000000",
        shadowOffset: { width: 0, height: 10 },
        shadowOpacity: 0.32,
        shadowRadius: 16,
        elevation: 6,
      }}
    >
      {/* Month Header */}
      <View
        style={{
          flexDirection: "row",
          alignItems: "center",
          justifyContent: "space-between",
          marginBottom: 16,
        }}
      >
        <View style={{ flexDirection: "row", alignItems: "center", gap: 8 }}>
          <Pressable
            onPress={() => {
              triggerSelectionHaptic();
              onPrevMonth();
            }}
            style={{
              width: 36,
              height: 36,
              borderRadius: 12,
              backgroundColor: DarkPalette.surfaceElevated,
              borderWidth: 1,
              borderColor: DarkPalette.border,
              alignItems: "center",
              justifyContent: "center",
            }}
          >
            <Ionicons name="chevron-back" size={18} color={DarkPalette.textPrimary} />
          </Pressable>

          <Text
            style={{
              fontFamily: "display-bold",
              fontSize: 18,
              color: DarkPalette.textPrimary,
              minWidth: 145,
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
              width: 36,
              height: 36,
              borderRadius: 12,
              backgroundColor: DarkPalette.surfaceElevated,
              borderWidth: 1,
              borderColor: DarkPalette.border,
              alignItems: "center",
              justifyContent: "center",
            }}
          >
            <Ionicons name="chevron-forward" size={18} color={DarkPalette.textPrimary} />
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
            backgroundColor: DarkPalette.accentSoft,
            borderWidth: 1,
            borderColor: DarkPalette.accentBorder,
          }}
        >
          <Text
            style={{
              fontFamily: "sans-bold",
              fontSize: 12,
              color: "#A5B4FC",
            }}
          >
            Today
          </Text>
        </Pressable>
      </View>

      {/* Weekday Labels */}
      <View style={{ flexDirection: "row", gap: 6, marginBottom: 8 }}>
        {WEEKDAY_SHORT.map((day) => (
          <View key={day} style={{ flex: 1, alignItems: "center" }}>
            <Text
              style={{
                fontFamily: "sans-semibold",
                fontSize: 11.5,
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

              let bgColor: string = "#161B28";
              let borderColor: string = "#232B3E";
              let textColor: string = DarkPalette.textSecondary;

              if (status === "present") {
                bgColor = "rgba(16, 185, 129, 0.26)";
                borderColor = DarkPalette.present;
                textColor = "#6EE7B7";
              } else if (status === "absent") {
                bgColor = "rgba(239, 68, 68, 0.26)";
                borderColor = DarkPalette.absent;
                textColor = "#FCA5A5";
              } else if (status === "mixed") {
                bgColor = "transparent";
                borderColor = "#94A3B8";
                textColor = DarkPalette.textPrimary;
              } else if (isToday) {
                borderColor = DarkPalette.accent;
                textColor = DarkPalette.textPrimary;
              }

              if (isSelected) {
                borderColor = "#F8FAFC";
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
                    borderRadius: 11,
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
                          backgroundColor: "rgba(16, 185, 129, 0.30)",
                        }}
                      />
                      <View
                        style={{
                          flex: 1,
                          backgroundColor: "rgba(239, 68, 68, 0.30)",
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
                      fontSize: 13,
                      color: textColor,
                    }}
                  >
                    {cell.dayNumber}
                  </Text>

                  {/* Tiny count indicator when multiple classes logged that day */}
                  {totalSessions > 1 && (
                    <View
                      style={{
                        position: "absolute",
                        bottom: 3,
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
                  )}

                  {/* Subtle dot for Today */}
                  {isToday && (
                    <View
                      style={{
                        position: "absolute",
                        top: 4,
                        right: 4,
                        width: 5,
                        height: 5,
                        borderRadius: 3,
                        backgroundColor: "#A5B4FC",
                      }}
                    />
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
          marginTop: 16,
          paddingTop: 14,
          borderTopWidth: 1,
          borderTopColor: DarkPalette.border,
          gap: 12,
        }}
      >
        <View
          style={{
            flexDirection: "row",
            alignItems: "center",
            justifyContent: "space-between",
          }}
        >
          <View style={{ flexDirection: "row", alignItems: "center", gap: 14 }}>
            <View style={{ flexDirection: "row", alignItems: "center", gap: 6 }}>
              <View
                style={{
                  width: 14,
                  height: 14,
                  borderRadius: 4,
                  backgroundColor: "rgba(16, 185, 129, 0.32)",
                  borderWidth: 1.25,
                  borderColor: DarkPalette.present,
                }}
              />
              <Text
                style={{
                  fontFamily: "sans-medium",
                  fontSize: 12,
                  color: DarkPalette.textSecondary,
                }}
              >
                Present
              </Text>
            </View>

            <View style={{ flexDirection: "row", alignItems: "center", gap: 6 }}>
              <View
                style={{
                  width: 14,
                  height: 14,
                  borderRadius: 4,
                  backgroundColor: "rgba(239, 68, 68, 0.32)",
                  borderWidth: 1.25,
                  borderColor: DarkPalette.absent,
                }}
              />
              <Text
                style={{
                  fontFamily: "sans-medium",
                  fontSize: 12,
                  color: DarkPalette.textSecondary,
                }}
              >
                Absent
              </Text>
            </View>

            <View style={{ flexDirection: "row", alignItems: "center", gap: 6 }}>
              <View
                style={{
                  width: 14,
                  height: 14,
                  borderRadius: 4,
                  overflow: "hidden",
                  flexDirection: "row",
                  borderWidth: 1.25,
                  borderColor: "#94A3B8",
                }}
              >
                <View
                  style={{
                    flex: 1,
                    backgroundColor: "rgba(16, 185, 129, 0.35)",
                  }}
                />
                <View
                  style={{
                    flex: 1,
                    backgroundColor: "rgba(239, 68, 68, 0.35)",
                  }}
                />
              </View>
              <Text
                style={{
                  fontFamily: "sans-medium",
                  fontSize: 12,
                  color: DarkPalette.textSecondary,
                }}
              >
                Mixed
              </Text>
            </View>
          </View>
        </View>

        <View
          style={{
            flexDirection: "row",
            backgroundColor: DarkPalette.surfaceElevated,
            borderRadius: 14,
            borderWidth: 1,
            borderColor: DarkPalette.border,
            paddingVertical: 10,
            paddingHorizontal: 14,
            justifyContent: "space-between",
            alignItems: "center",
          }}
        >
          <View style={{ flexDirection: "row", alignItems: "center", gap: 14 }}>
            <Text
              style={{
                fontFamily: "mono-bold",
                fontSize: 12.5,
                color: DarkPalette.presentBright,
              }}
            >
              {monthSummary.present} Present
            </Text>
            <Text
              style={{
                fontFamily: "mono-bold",
                fontSize: 12.5,
                color: DarkPalette.absentBright,
              }}
            >
              {monthSummary.absent} Absent
            </Text>
          </View>
          <Text
            style={{
              fontFamily: "mono-bold",
              fontSize: 12.5,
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
