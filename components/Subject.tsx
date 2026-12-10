import React from "react";
import { Pressable, Text, View } from "react-native";
import { Ionicons } from "@expo/vector-icons";
import { SubjectItem } from "@/constants/subjectData";
import { DarkPalette } from "@/constants/theme";
import {
  getAttendanceStats,
  getDayBoxStatus,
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
  onPressEdit,
  onPressCalendar,
  onPressDelete,
}: SubjectProps) {
  const stats = getAttendanceStats(
    subject.present,
    subject.absent,
    subject.targetPercentage,
  );
  const todayKey = toDateKey();
  const todayLog = subject.logs[todayKey];
  const recentKeys = getRecentDateKeys(7);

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
        borderRadius: 22,
        borderWidth: 1,
        borderColor: isExpanded ? `${subject.color}66` : DarkPalette.border,
        padding: 16,
        shadowColor: "#000000",
        shadowOffset: { width: 0, height: 6 },
        shadowOpacity: 0.28,
        shadowRadius: 12,
        elevation: 4,
      }}
    >
      {/* Top Tappable Summary Area */}
      <Pressable onPress={onToggleExpand}>
        <View
          style={{
            flexDirection: "row",
            alignItems: "center",
            justifyContent: "space-between",
            gap: 10,
          }}
        >
          <View
            style={{
              flexDirection: "row",
              alignItems: "center",
              flex: 1,
              gap: 10,
            }}
          >
            <View
              style={{
                width: 10,
                height: 28,
                borderRadius: 5,
                backgroundColor: subject.color,
              }}
            />
            <View style={{ flex: 1 }}>
              <Text
                numberOfLines={1}
                style={{
                  fontFamily: "display-semibold",
                  fontSize: 18,
                  color: DarkPalette.textPrimary,
                }}
              >
                {subject.name}
              </Text>
              <Text
                style={{
                  fontFamily: "mono-medium",
                  fontSize: 12,
                  color: DarkPalette.textSecondary,
                  marginTop: 2,
                }}
              >
                {subject.present}/{stats.total} classes · {subject.targetPercentage}% goal
              </Text>
            </View>
          </View>

          <View style={{ flexDirection: "row", alignItems: "center", gap: 8 }}>
            <View
              style={{
                paddingHorizontal: 11,
                paddingVertical: 6,
                borderRadius: 999,
                backgroundColor: statusBg,
                borderWidth: 1,
                borderColor: statusBorder,
              }}
            >
              <Text
                style={{
                  fontFamily: "mono-bold",
                  fontSize: 13,
                  color: statusBright,
                }}
              >
                {stats.percentageLabel}
              </Text>
            </View>
            <Ionicons
              name={isExpanded ? "chevron-up" : "chevron-down"}
              size={18}
              color={DarkPalette.textMuted}
            />
          </View>
        </View>

        {/* Progress Bar with Target Marker */}
        <View
          style={{
            marginTop: 14,
            height: 7,
            borderRadius: 999,
            backgroundColor: "#1B2234",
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
              width: 2,
              backgroundColor: "rgba(248, 250, 252, 0.55)",
            }}
          />
        </View>

        {/* Smart Status Hint + Today Badge */}
        <View
          style={{
            flexDirection: "row",
            alignItems: "center",
            justifyContent: "space-between",
            marginTop: 10,
            gap: 8,
          }}
        >
          <Text
            style={{
              fontFamily: "sans-medium",
              fontSize: 12.5,
              color: stats.isSafe
                ? DarkPalette.textSecondary
                : DarkPalette.absentBright,
              flex: 1,
            }}
          >
            {stats.statusHint}
          </Text>

          {todayLog && (todayLog.present > 0 || todayLog.absent > 0) && (
            <View
              style={{
                flexDirection: "row",
                alignItems: "center",
                gap: 4,
                paddingHorizontal: 8,
                paddingVertical: 3,
                borderRadius: 8,
                backgroundColor: DarkPalette.surfaceElevated,
                borderWidth: 1,
                borderColor: DarkPalette.border,
              }}
            >
              <Text
                style={{
                  fontFamily: "sans-semibold",
                  fontSize: 10.5,
                  color: DarkPalette.textMuted,
                }}
              >
                Today:
              </Text>
              {todayLog.present > 0 && (
                <Text
                  style={{
                    fontFamily: "mono-bold",
                    fontSize: 10.5,
                    color: DarkPalette.presentBright,
                  }}
                >
                  +{todayLog.present}P
                </Text>
              )}
              {todayLog.absent > 0 && (
                <Text
                  style={{
                    fontFamily: "mono-bold",
                    fontSize: 10.5,
                    color: DarkPalette.absentBright,
                  }}
                >
                  +{todayLog.absent}A
                </Text>
              )}
            </View>
          )}
        </View>
      </Pressable>

      {/* Quick 1-Tap Action Row */}
      <View
        style={{
          flexDirection: "row",
          gap: 10,
          marginTop: 14,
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
            gap: 6,
            paddingVertical: 11,
            borderRadius: 14,
            backgroundColor: pressed
              ? "rgba(16, 185, 129, 0.28)"
              : DarkPalette.presentBg,
            borderWidth: 1,
            borderColor: DarkPalette.presentBorder,
          })}
        >
          <Ionicons
            name="checkmark-circle"
            size={17}
            color={DarkPalette.presentBright}
          />
          <Text
            style={{
              fontFamily: "sans-bold",
              fontSize: 13.5,
              color: DarkPalette.presentBright,
            }}
          >
            Present +1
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
            gap: 6,
            paddingVertical: 11,
            borderRadius: 14,
            backgroundColor: pressed
              ? "rgba(239, 68, 68, 0.28)"
              : DarkPalette.absentBg,
            borderWidth: 1,
            borderColor: DarkPalette.absentBorder,
          })}
        >
          <Ionicons
            name="close-circle"
            size={17}
            color={DarkPalette.absentBright}
          />
          <Text
            style={{
              fontFamily: "sans-bold",
              fontSize: 13.5,
              color: DarkPalette.absentBright,
            }}
          >
            Absent +1
          </Text>
        </Pressable>
      </View>

      {/* Expanded Details Drawer */}
      {isExpanded && (
        <View
          style={{
            marginTop: 16,
            paddingTop: 16,
            borderTopWidth: 1,
            borderTopColor: DarkPalette.border,
            gap: 14,
          }}
        >
          {/* Last 7 Days Mini Strip */}
          <View
            style={{
              backgroundColor: DarkPalette.surfaceElevated,
              borderRadius: 14,
              borderWidth: 1,
              borderColor: DarkPalette.border,
              padding: 12,
            }}
          >
            <View
              style={{
                flexDirection: "row",
                justifyContent: "space-between",
                alignItems: "center",
                marginBottom: 10,
              }}
            >
              <Text
                style={{
                  fontFamily: "sans-semibold",
                  fontSize: 12,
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
                    fontSize: 12,
                    color: "#A5B4FC",
                  }}
                >
                  Open Calendar
                </Text>
                <Ionicons name="arrow-forward" size={12} color="#A5B4FC" />
              </Pressable>
            </View>

            <View style={{ flexDirection: "row", justifyContent: "space-between", gap: 6 }}>
              {recentKeys.map((dateKey) => {
                const status = getDayBoxStatus(subject.logs[dateKey]);
                const d = parseDateKey(dateKey);
                const dayLetter = MINI_DAY_INITIALS[d.getDay()];
                const isToday = dateKey === todayKey;

                return (
                  <View key={dateKey} style={{ flex: 1, alignItems: "center", gap: 5 }}>
                    <View
                      style={{
                        width: "100%",
                        aspectRatio: 1,
                        maxWidth: 34,
                        borderRadius: 9,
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
                                  ? DarkPalette.accent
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
                          fontSize: 11,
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
                        fontSize: 10,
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
          <View style={{ flexDirection: "row", gap: 10 }}>
            <View
              style={{
                flex: 1,
                backgroundColor: DarkPalette.surfaceElevated,
                borderRadius: 14,
                borderWidth: 1,
                borderColor: DarkPalette.border,
                padding: 12,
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
                  Attended
                </Text>
                <Text
                  style={{
                    fontFamily: "mono-bold",
                    fontSize: 18,
                    color: DarkPalette.presentBright,
                    marginTop: 2,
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
                  paddingHorizontal: 9,
                  paddingVertical: 6,
                  borderRadius: 9,
                  backgroundColor: DarkPalette.surface,
                  opacity: subject.present === 0 ? 0.35 : 1,
                }}
              >
                <Text
                  style={{
                    fontFamily: "mono-bold",
                    fontSize: 12,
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
                borderRadius: 14,
                borderWidth: 1,
                borderColor: DarkPalette.border,
                padding: 12,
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
                  Missed
                </Text>
                <Text
                  style={{
                    fontFamily: "mono-bold",
                    fontSize: 18,
                    color: DarkPalette.absentBright,
                    marginTop: 2,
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
                  paddingHorizontal: 9,
                  paddingVertical: 6,
                  borderRadius: 9,
                  backgroundColor: DarkPalette.surface,
                  opacity: subject.absent === 0 ? 0.35 : 1,
                }}
              >
                <Text
                  style={{
                    fontFamily: "mono-bold",
                    fontSize: 12,
                    color: DarkPalette.textSecondary,
                  }}
                >
                  -1
                </Text>
              </Pressable>
            </View>
          </View>

          {/* Edit / Delete Footer */}
          <View style={{ flexDirection: "row", gap: 10 }}>
            <Pressable
              onPress={onPressEdit}
              style={{
                flex: 1,
                flexDirection: "row",
                alignItems: "center",
                justifyContent: "center",
                gap: 6,
                paddingVertical: 11,
                borderRadius: 12,
                backgroundColor: DarkPalette.surfaceElevated,
                borderWidth: 1,
                borderColor: DarkPalette.border,
              }}
            >
              <Ionicons
                name="create-outline"
                size={16}
                color={DarkPalette.textPrimary}
              />
              <Text
                style={{
                  fontFamily: "sans-semibold",
                  fontSize: 13,
                  color: DarkPalette.textPrimary,
                }}
              >
                Edit Subject
              </Text>
            </Pressable>

            <Pressable
              onPress={onPressDelete}
              style={{
                flexDirection: "row",
                alignItems: "center",
                justifyContent: "center",
                gap: 6,
                paddingHorizontal: 16,
                paddingVertical: 11,
                borderRadius: 12,
                backgroundColor: DarkPalette.absentBg,
                borderWidth: 1,
                borderColor: DarkPalette.absentBorder,
              }}
            >
              <Ionicons
                name="trash-outline"
                size={16}
                color={DarkPalette.absentBright}
              />
              <Text
                style={{
                  fontFamily: "sans-semibold",
                  fontSize: 13,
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
