import React from "react";
import { Pressable, Text, View } from "react-native";
import { Ionicons } from "@expo/vector-icons";
import { SubjectEventItem, SubjectItem, WeekdayIndex } from "@/constants/subjectData";
import { DarkPalette } from "@/constants/theme";
import {
  formatClassDays,
  formatReadableDate,
  formatTime12h,
  getAttendanceStats,
  getDayBoxStatus,
  getEventCountdownLabel,
  getEventDateTime,
  getRecentDateKeys,
  parseDateKey,
  toDateKey,
} from "@/utils/attendance";
import { triggerLightHaptic, triggerSuccessHaptic } from "@/utils/haptics";

type SubjectProps = {
  subject: SubjectItem;
  isExpanded: boolean;
  onToggleExpand: () => void;
  onPressPresent: () => void;
  onPressAbsent: () => void;
  onDecrementPresent: () => void;
  onDecrementAbsent: () => void;
  onPressAddEvent: () => void;
  onPressEvent: (event: SubjectEventItem) => void;
  onPressEdit: () => void;
  onPressCalendar: () => void;
  onPressDelete: () => void;
};

const MINI_DAY_INITIALS = ["S", "M", "T", "W", "T", "F", "S"] as const;

export default function Subject({
  subject,
  isExpanded,
  onToggleExpand,
  onPressPresent,
  onPressAbsent,
  onDecrementPresent,
  onDecrementAbsent,
  onPressAddEvent,
  onPressEvent,
  onPressEdit,
  onPressCalendar,
  onPressDelete,
}: SubjectProps) {
  const stats = getAttendanceStats(
    subject.present,
    subject.absent,
    subject.targetPercentage,
  );

  const now = new Date();
  const todayKey = toDateKey(now);
  const todayWeekday = now.getDay() as WeekdayIndex;
  const hasClassToday = subject.classDays.includes(todayWeekday);
  const classDaysText = formatClassDays(subject.classDays);

  const upcomingEvents = subject.events
    .filter((ev) => ev.dateKey >= todayKey)
    .sort(
      (a, b) =>
        getEventDateTime(a.dateKey, a.time).getTime() -
        getEventDateTime(b.dateKey, b.time).getTime(),
    );
  const nextEvent = upcomingEvents[0] ?? null;

  const recentKeys = getRecentDateKeys(7, now);
  const statusColor = stats.isSafe ? DarkPalette.present : DarkPalette.absent;
  const statusBright = stats.isSafe
    ? DarkPalette.presentBright
    : DarkPalette.absentBright;
  const statusBg = stats.isSafe ? DarkPalette.presentBg : DarkPalette.absentBg;
  const statusBorder = stats.isSafe
    ? DarkPalette.presentBorder
    : DarkPalette.absentBorder;

  return (
    <View
      style={{
        backgroundColor: DarkPalette.surface,
        borderRadius: 16,
        borderWidth: 1,
        borderColor: isExpanded ? DarkPalette.borderStrong : DarkPalette.border,
        paddingHorizontal: 13,
        paddingVertical: 12,
      }}
    >
      {/* Compact Header */}
      <Pressable onPress={onToggleExpand}>
        <View
          style={{
            flexDirection: "row",
            alignItems: "center",
            justifyContent: "space-between",
            gap: 8,
          }}
        >
          <View style={{ flex: 1, gap: 2 }}>
            <View style={{ flexDirection: "row", alignItems: "center", gap: 7 }}>
              <Text
                numberOfLines={1}
                style={{
                  fontFamily: "display-semibold",
                  fontSize: 16,
                  color: DarkPalette.textPrimary,
                  flexShrink: 1,
                }}
              >
                {subject.name}
              </Text>
              {hasClassToday && (
                <View
                  style={{
                    paddingHorizontal: 6,
                    paddingVertical: 2,
                    borderRadius: 6,
                    backgroundColor: DarkPalette.accentSoft,
                    borderWidth: 1,
                    borderColor: DarkPalette.accentBorder,
                  }}
                >
                  <Text
                    style={{
                      fontFamily: "sans-bold",
                      fontSize: 9.5,
                      color: DarkPalette.textPrimary,
                    }}
                  >
                    TODAY
                  </Text>
                </View>
              )}
            </View>

            <View
              style={{
                flexDirection: "row",
                alignItems: "center",
                gap: 6,
                flexWrap: "wrap",
              }}
            >
              <Text
                style={{
                  fontFamily: "mono-medium",
                  fontSize: 11.5,
                  color: DarkPalette.textSecondary,
                }}
              >
                {subject.present}/{stats.total}
              </Text>
              <Text style={{ color: DarkPalette.textMuted, fontSize: 11 }}>·</Text>
              <Text
                style={{
                  fontFamily: "sans-medium",
                  fontSize: 11.5,
                  color: stats.isSafe
                    ? DarkPalette.textSecondary
                    : DarkPalette.absentBright,
                }}
              >
                {stats.statusHint}
              </Text>
              {classDaysText.length > 0 && (
                <>
                  <Text style={{ color: DarkPalette.textMuted, fontSize: 11 }}>·</Text>
                  <Text
                    numberOfLines={1}
                    style={{
                      fontFamily: "sans-medium",
                      fontSize: 11.5,
                      color: DarkPalette.textMuted,
                    }}
                  >
                    {classDaysText}
                  </Text>
                </>
              )}
            </View>
          </View>

          <View style={{ flexDirection: "row", alignItems: "center", gap: 6 }}>
            <View
              style={{
                paddingHorizontal: 9,
                paddingVertical: 4,
                borderRadius: 999,
                backgroundColor: statusBg,
                borderWidth: 1,
                borderColor: statusBorder,
              }}
            >
              <Text
                style={{
                  fontFamily: "mono-bold",
                  fontSize: 12,
                  color: statusBright,
                }}
              >
                {stats.percentageLabel}
              </Text>
            </View>
            <Ionicons
              name={isExpanded ? "chevron-up" : "chevron-down"}
              size={16}
              color={DarkPalette.textMuted}
            />
          </View>
        </View>

        {/* Slim Progress Bar */}
        <View
          style={{
            marginTop: 9,
            height: 4,
            borderRadius: 999,
            backgroundColor: "#1D222E",
            overflow: "hidden",
            position: "relative",
          }}
        >
          <View
            style={{
              height: "100%",
              width: `${Math.min(100, Math.max(0, stats.percentage))}%`,
              borderRadius: 999,
              backgroundColor: statusColor,
            }}
          />
          <View
            style={{
              position: "absolute",
              left: `${subject.targetPercentage}%`,
              top: 0,
              bottom: 0,
              width: 1.5,
              backgroundColor: "rgba(255, 255, 255, 0.45)",
            }}
          />
        </View>
      </Pressable>

      {/* Single-line Next Upcoming Event Preview (when not expanded) */}
      {!isExpanded && nextEvent && (
        <Pressable
          onPress={() => onPressEvent(nextEvent)}
          style={{
            marginTop: 8,
            flexDirection: "row",
            alignItems: "center",
            justifyContent: "space-between",
            paddingHorizontal: 9,
            paddingVertical: 5,
            borderRadius: 9,
            backgroundColor: DarkPalette.eventBg,
            borderWidth: 1,
            borderColor: DarkPalette.eventBorder,
          }}
        >
          <View style={{ flexDirection: "row", alignItems: "center", gap: 6, flex: 1 }}>
            <Ionicons
              name="alarm-outline"
              size={13}
              color={DarkPalette.eventBright}
            />
            <Text
              numberOfLines={1}
              style={{
                fontFamily: "sans-semibold",
                fontSize: 11.5,
                color: DarkPalette.textPrimary,
                flex: 1,
              }}
            >
              {nextEvent.title} · {formatReadableDate(nextEvent.dateKey, false)} ·{" "}
              {formatTime12h(nextEvent.time)}
            </Text>
          </View>
          <Text
            style={{
              fontFamily: "mono-bold",
              fontSize: 10.5,
              color: DarkPalette.eventBright,
              marginLeft: 6,
            }}
          >
            {getEventCountdownLabel(nextEvent.dateKey, nextEvent.time, now)}
          </Text>
        </Pressable>
      )}

      {/* Compact Action Row */}
      <View
        style={{
          flexDirection: "row",
          gap: 8,
          marginTop: 10,
        }}
      >
        <Pressable
          onPress={() => {
            triggerSuccessHaptic();
            onPressPresent();
          }}
          style={({ pressed }) => ({
            flex: 1,
            flexDirection: "row",
            alignItems: "center",
            justifyContent: "center",
            gap: 5,
            paddingVertical: 7,
            borderRadius: 11,
            backgroundColor: pressed
              ? "rgba(34, 197, 94, 0.22)"
              : DarkPalette.presentBg,
            borderWidth: 1,
            borderColor: DarkPalette.presentBorder,
          })}
        >
          <Ionicons
            name="checkmark"
            size={15}
            color={DarkPalette.presentBright}
          />
          <Text
            style={{
              fontFamily: "sans-bold",
              fontSize: 12.5,
              color: DarkPalette.presentBright,
            }}
          >
            Present
          </Text>
        </Pressable>

        <Pressable
          onPress={() => {
            triggerLightHaptic();
            onPressAbsent();
          }}
          style={({ pressed }) => ({
            flex: 1,
            flexDirection: "row",
            alignItems: "center",
            justifyContent: "center",
            gap: 5,
            paddingVertical: 7,
            borderRadius: 11,
            backgroundColor: pressed
              ? "rgba(239, 68, 68, 0.22)"
              : DarkPalette.absentBg,
            borderWidth: 1,
            borderColor: DarkPalette.absentBorder,
          })}
        >
          <Ionicons
            name="close"
            size={15}
            color={DarkPalette.absentBright}
          />
          <Text
            style={{
              fontFamily: "sans-bold",
              fontSize: 12.5,
              color: DarkPalette.absentBright,
            }}
          >
            Absent
          </Text>
        </Pressable>

        <Pressable
          onPress={() => {
            triggerLightHaptic();
            onPressAddEvent();
          }}
          style={{
            flexDirection: "row",
            alignItems: "center",
            justifyContent: "center",
            gap: 4,
            paddingHorizontal: 10,
            paddingVertical: 7,
            borderRadius: 11,
            backgroundColor: DarkPalette.surfaceElevated,
            borderWidth: 1,
            borderColor: DarkPalette.border,
          }}
        >
          <Ionicons
            name="alarm-outline"
            size={14}
            color={DarkPalette.textSecondary}
          />
          <Text
            style={{
              fontFamily: "sans-semibold",
              fontSize: 12,
              color: DarkPalette.textSecondary,
            }}
          >
            Event
          </Text>
        </Pressable>
      </View>

      {/* Expanded Details */}
      {isExpanded && (
        <View
          style={{
            marginTop: 12,
            paddingTop: 12,
            borderTopWidth: 1,
            borderTopColor: DarkPalette.border,
            gap: 10,
          }}
        >
          {/* Last 7 Days Mini Strip */}
          <View
            style={{
              backgroundColor: DarkPalette.surfaceElevated,
              borderRadius: 12,
              borderWidth: 1,
              borderColor: DarkPalette.border,
              padding: 10,
            }}
          >
            <View
              style={{
                flexDirection: "row",
                justifyContent: "space-between",
                alignItems: "center",
                marginBottom: 8,
              }}
            >
              <Text
                style={{
                  fontFamily: "sans-semibold",
                  fontSize: 11.5,
                  color: DarkPalette.textSecondary,
                }}
              >
                Last 7 Days
              </Text>
              <Pressable
                onPress={onPressCalendar}
                style={{ flexDirection: "row", alignItems: "center", gap: 4 }}
              >
                <Text
                  style={{
                    fontFamily: "sans-semibold",
                    fontSize: 11.5,
                    color: DarkPalette.textPrimary,
                  }}
                >
                  Open Calendar
                </Text>
                <Ionicons
                  name="arrow-forward"
                  size={12}
                  color={DarkPalette.textPrimary}
                />
              </Pressable>
            </View>

            <View style={{ flexDirection: "row", justifyContent: "space-between", gap: 6 }}>
              {recentKeys.map((dateKey) => {
                const status = getDayBoxStatus(subject.logs[dateKey]);
                const d = parseDateKey(dateKey);
                const dayLetter = MINI_DAY_INITIALS[d.getDay()];
                const isToday = dateKey === todayKey;

                return (
                  <View key={dateKey} style={{ flex: 1, alignItems: "center", gap: 4 }}>
                    <View
                      style={{
                        width: "100%",
                        aspectRatio: 1,
                        maxWidth: 32,
                        borderRadius: 8,
                        overflow: "hidden",
                        borderWidth: isToday ? 1.5 : 1,
                        borderColor:
                          status === "present"
                            ? DarkPalette.present
                            : status === "absent"
                              ? DarkPalette.absent
                              : status === "mixed"
                                ? "#94A3B8"
                                : isToday
                                  ? DarkPalette.textPrimary
                                  : DarkPalette.borderStrong,
                        backgroundColor:
                          status === "present"
                            ? DarkPalette.presentBoxBg
                            : status === "absent"
                              ? DarkPalette.absentBoxBg
                              : DarkPalette.surface,
                        alignItems: "center",
                        justifyContent: "center",
                      }}
                    >
                      {status === "mixed" && (
                        <View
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
                          fontFamily: "mono-bold",
                          fontSize: 10.5,
                          color:
                            status === "present"
                              ? DarkPalette.presentBright
                              : status === "absent"
                                ? DarkPalette.absentBright
                                : DarkPalette.textMuted,
                        }}
                      >
                        {d.getDate()}
                      </Text>
                    </View>
                    <Text
                      style={{
                        fontFamily: isToday ? "sans-bold" : "sans-medium",
                        fontSize: 9.5,
                        color: isToday ? DarkPalette.textPrimary : DarkPalette.textMuted,
                      }}
                    >
                      {dayLetter}
                    </Text>
                  </View>
                );
              })}
            </View>
          </View>

          {/* Breakdown & Quick Undo */}
          <View style={{ flexDirection: "row", gap: 8 }}>
            <View
              style={{
                flex: 1,
                backgroundColor: DarkPalette.surfaceElevated,
                borderRadius: 12,
                borderWidth: 1,
                borderColor: DarkPalette.border,
                paddingHorizontal: 11,
                paddingVertical: 9,
                flexDirection: "row",
                alignItems: "center",
                justifyContent: "space-between",
              }}
            >
              <View>
                <Text
                  style={{
                    fontFamily: "sans-medium",
                    fontSize: 11,
                    color: DarkPalette.textSecondary,
                  }}
                >
                  Present
                </Text>
                <Text
                  style={{
                    fontFamily: "mono-bold",
                    fontSize: 16,
                    color: DarkPalette.presentBright,
                  }}
                >
                  {subject.present}
                </Text>
              </View>
              <Pressable
                onPress={() => {
                  triggerLightHaptic();
                  onDecrementPresent();
                }}
                disabled={subject.present === 0}
                style={{
                  paddingHorizontal: 8,
                  paddingVertical: 5,
                  borderRadius: 8,
                  backgroundColor: DarkPalette.surface,
                  opacity: subject.present === 0 ? 0.35 : 1,
                }}
              >
                <Text
                  style={{
                    fontFamily: "mono-bold",
                    fontSize: 11.5,
                    color: DarkPalette.textSecondary,
                  }}
                >
                  -1
                </Text>
              </Pressable>
            </View>

            <View
              style={{
                flex: 1,
                backgroundColor: DarkPalette.surfaceElevated,
                borderRadius: 12,
                borderWidth: 1,
                borderColor: DarkPalette.border,
                paddingHorizontal: 11,
                paddingVertical: 9,
                flexDirection: "row",
                alignItems: "center",
                justifyContent: "space-between",
              }}
            >
              <View>
                <Text
                  style={{
                    fontFamily: "sans-medium",
                    fontSize: 11,
                    color: DarkPalette.textSecondary,
                  }}
                >
                  Absent
                </Text>
                <Text
                  style={{
                    fontFamily: "mono-bold",
                    fontSize: 16,
                    color: DarkPalette.absentBright,
                  }}
                >
                  {subject.absent}
                </Text>
              </View>
              <Pressable
                onPress={() => {
                  triggerLightHaptic();
                  onDecrementAbsent();
                }}
                disabled={subject.absent === 0}
                style={{
                  paddingHorizontal: 8,
                  paddingVertical: 5,
                  borderRadius: 8,
                  backgroundColor: DarkPalette.surface,
                  opacity: subject.absent === 0 ? 0.35 : 1,
                }}
              >
                <Text
                  style={{
                    fontFamily: "mono-bold",
                    fontSize: 11.5,
                    color: DarkPalette.textSecondary,
                  }}
                >
                  -1
                </Text>
              </Pressable>
            </View>
          </View>

          {/* Subject Reminders / Events */}
          <View
            style={{
              backgroundColor: DarkPalette.surfaceElevated,
              borderRadius: 12,
              borderWidth: 1,
              borderColor: DarkPalette.border,
              padding: 10,
              gap: 8,
            }}
          >
            <View
              style={{
                flexDirection: "row",
                alignItems: "center",
                justifyContent: "space-between",
              }}
            >
              <Text
                style={{
                  fontFamily: "sans-semibold",
                  fontSize: 11.5,
                  color: DarkPalette.textSecondary,
                }}
              >
                Upcoming Reminders ({upcomingEvents.length})
              </Text>
              <Pressable onPress={onPressAddEvent}>
                <Text
                  style={{
                    fontFamily: "sans-bold",
                    fontSize: 11.5,
                    color: DarkPalette.eventBright,
                  }}
                >
                  + Add
                </Text>
              </Pressable>
            </View>

            {upcomingEvents.length === 0 ? (
              <Text
                style={{
                  fontFamily: "sans-regular",
                  fontSize: 11.5,
                  color: DarkPalette.textMuted,
                }}
              >
                No upcoming quizzes or events scheduled
              </Text>
            ) : (
              upcomingEvents.map((ev) => (
                <Pressable
                  key={ev.id}
                  onPress={() => onPressEvent(ev)}
                  style={{
                    flexDirection: "row",
                    alignItems: "center",
                    justifyContent: "space-between",
                    paddingVertical: 6,
                    paddingHorizontal: 8,
                    borderRadius: 9,
                    backgroundColor: DarkPalette.surface,
                    borderWidth: 1,
                    borderColor: DarkPalette.border,
                  }}
                >
                  <View style={{ flex: 1, gap: 1 }}>
                    <Text
                      numberOfLines={1}
                      style={{
                        fontFamily: "sans-semibold",
                        fontSize: 12.5,
                        color: DarkPalette.textPrimary,
                      }}
                    >
                      {ev.title}
                    </Text>
                    <Text
                      style={{
                        fontFamily: "mono-medium",
                        fontSize: 11,
                        color: DarkPalette.textSecondary,
                      }}
                    >
                      {formatReadableDate(ev.dateKey, false)} · {formatTime12h(ev.time)}
                    </Text>
                  </View>
                  <Text
                    style={{
                      fontFamily: "mono-bold",
                      fontSize: 11,
                      color: DarkPalette.eventBright,
                    }}
                  >
                    {getEventCountdownLabel(ev.dateKey, ev.time, now)}
                  </Text>
                </Pressable>
              ))
            )}
          </View>

          {/* Edit / Delete Row */}
          <View style={{ flexDirection: "row", gap: 8 }}>
            <Pressable
              onPress={onPressEdit}
              style={{
                flex: 1,
                flexDirection: "row",
                alignItems: "center",
                justifyContent: "center",
                gap: 5,
                paddingVertical: 9,
                borderRadius: 11,
                backgroundColor: DarkPalette.surfaceElevated,
                borderWidth: 1,
                borderColor: DarkPalette.border,
              }}
            >
              <Ionicons
                name="create-outline"
                size={15}
                color={DarkPalette.textPrimary}
              />
              <Text
                style={{
                  fontFamily: "sans-semibold",
                  fontSize: 12.5,
                  color: DarkPalette.textPrimary,
                }}
              >
                Edit
              </Text>
            </Pressable>

            <Pressable
              onPress={onPressDelete}
              style={{
                flexDirection: "row",
                alignItems: "center",
                justifyContent: "center",
                gap: 5,
                paddingHorizontal: 14,
                paddingVertical: 9,
                borderRadius: 11,
                backgroundColor: DarkPalette.absentBg,
                borderWidth: 1,
                borderColor: DarkPalette.absentBorder,
              }}
            >
              <Ionicons
                name="trash-outline"
                size={15}
                color={DarkPalette.absentBright}
              />
              <Text
                style={{
                  fontFamily: "sans-semibold",
                  fontSize: 12.5,
                  color: DarkPalette.absentBright,
                }}
              >
                Delete
              </Text>
            </Pressable>
          </View>
        </View>
      )}
    </View>
  );
}
