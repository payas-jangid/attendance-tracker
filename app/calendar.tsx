import React, { useEffect, useMemo, useState } from "react";
import { Pressable, ScrollView, Text, View } from "react-native";
import { useLocalSearchParams, useRouter } from "expo-router";
import { Ionicons } from "@expo/vector-icons";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import AttendanceCalendar from "@/components/AttendanceCalendar";
import { DayAttendanceRecord } from "@/constants/subjectData";
import { DarkPalette } from "@/constants/theme";
import { useSubjects } from "@/context/SubjectContext";
import {
  formatReadableDate,
  getDayBoxStatus,
  parseDateKey,
  toDateKey,
} from "@/utils/attendance";
import {
  triggerLightHaptic,
  triggerSelectionHaptic,
  triggerSuccessHaptic,
} from "@/utils/haptics";

export default function CalendarScreen() {
  const router = useRouter();
  const insets = useSafeAreaInsets();
  const params = useLocalSearchParams<{ subjectId?: string }>();
  const { subjects, logAttendance, decrementAttendance, setDayAttendance } =
    useSubjects();

  const today = new Date();
  const todayKey = toDateKey(today);

  const [viewYear, setViewYear] = useState(today.getFullYear());
  const [viewMonth, setViewMonth] = useState(today.getMonth());
  const [selectedDateKey, setSelectedDateKey] = useState(todayKey);
  const [selectedSubjectId, setSelectedSubjectId] = useState<string>("all");

  useEffect(() => {
    if (params.subjectId) {
      const exists = subjects.some((s) => s.id === params.subjectId);
      if (exists) {
        setSelectedSubjectId(params.subjectId);
      }
    }
  }, [params.subjectId, subjects]);

  useEffect(() => {
    if (
      selectedSubjectId !== "all" &&
      !subjects.some((s) => s.id === selectedSubjectId)
    ) {
      setSelectedSubjectId("all");
    }
  }, [selectedSubjectId, subjects]);

  const activeSubject = useMemo(
    () => subjects.find((s) => s.id === selectedSubjectId) ?? null,
    [subjects, selectedSubjectId],
  );

  const aggregatedLogs = useMemo(() => {
    if (activeSubject) {
      return activeSubject.logs;
    }

    const combined: Record<string, DayAttendanceRecord> = {};
    for (const subject of subjects) {
      for (const [dateKey, rec] of Object.entries(subject.logs)) {
        const existing = combined[dateKey] ?? { present: 0, absent: 0 };
        combined[dateKey] = {
          present: existing.present + rec.present,
          absent: existing.absent + rec.absent,
        };
      }
    }
    return combined;
  }, [subjects, activeSubject]);

  const handlePrevMonth = () => {
    if (viewMonth === 0) {
      setViewYear((y) => y - 1);
      setViewMonth(11);
    } else {
      setViewMonth((m) => m - 1);
    }
  };

  const handleNextMonth = () => {
    if (viewMonth === 11) {
      setViewYear((y) => y + 1);
      setViewMonth(0);
    } else {
      setViewMonth((m) => m + 1);
    }
  };

  const handlePressToday = () => {
    const now = new Date();
    setViewYear(now.getFullYear());
    setViewMonth(now.getMonth());
    setSelectedDateKey(toDateKey(now));
  };

  const handleSelectDate = (dateKey: string) => {
    setSelectedDateKey(dateKey);
    const parsed = parseDateKey(dateKey);
    if (
      parsed.getFullYear() !== viewYear ||
      parsed.getMonth() !== viewMonth
    ) {
      setViewYear(parsed.getFullYear());
      setViewMonth(parsed.getMonth());
    }
  };

  const selectedDayRecord = aggregatedLogs[selectedDateKey];
  const selectedDayStatus = getDayBoxStatus(selectedDayRecord);

  return (
    <View
      style={{
        flex: 1,
        backgroundColor: DarkPalette.bg,
        paddingTop: Math.max(insets.top, 14) + 8,
      }}
    >
      <ScrollView
        showsVerticalScrollIndicator={false}
        contentContainerStyle={{
          paddingHorizontal: 20,
          paddingBottom: Math.max(insets.bottom, 16) + 108,
          gap: 16,
        }}
      >
        {/* Header */}
        <View>
          <Text
            style={{
              fontFamily: "display-bold",
              fontSize: 30,
              color: DarkPalette.textPrimary,
              letterSpacing: -0.5,
            }}
          >
            Calendar
          </Text>
          <Text
            style={{
              fontFamily: "sans-medium",
              fontSize: 13.5,
              color: DarkPalette.textSecondary,
              marginTop: 2,
            }}
          >
            Tap any day box to inspect or log attendance
          </Text>
        </View>

        {/* Subject Filter Chips */}
        {subjects.length > 0 && (
          <ScrollView
            horizontal
            showsHorizontalScrollIndicator={false}
            contentContainerStyle={{ gap: 8, paddingVertical: 2 }}
          >
            <Pressable
              onPress={() => {
                triggerSelectionHaptic();
                setSelectedSubjectId("all");
              }}
              style={{
                paddingHorizontal: 14,
                paddingVertical: 9,
                borderRadius: 999,
                backgroundColor:
                  selectedSubjectId === "all"
                    ? DarkPalette.accentSoft
                    : DarkPalette.surface,
                borderWidth: 1,
                borderColor:
                  selectedSubjectId === "all"
                    ? DarkPalette.accentBorder
                    : DarkPalette.border,
              }}
            >
              <Text
                style={{
                  fontFamily: "sans-bold",
                  fontSize: 13,
                  color:
                    selectedSubjectId === "all"
                      ? "#A5B4FC"
                      : DarkPalette.textSecondary,
                }}
              >
                All Subjects
              </Text>
            </Pressable>

            {subjects.map((subject) => {
              const active = selectedSubjectId === subject.id;
              return (
                <Pressable
                  key={subject.id}
                  onPress={() => {
                    triggerSelectionHaptic();
                    setSelectedSubjectId(subject.id);
                  }}
                  style={{
                    flexDirection: "row",
                    alignItems: "center",
                    gap: 7,
                    paddingHorizontal: 14,
                    paddingVertical: 9,
                    borderRadius: 999,
                    backgroundColor: active
                      ? `${subject.color}26`
                      : DarkPalette.surface,
                    borderWidth: 1,
                    borderColor: active ? subject.color : DarkPalette.border,
                  }}
                >
                  <View
                    style={{
                      width: 8,
                      height: 8,
                      borderRadius: 4,
                      backgroundColor: subject.color,
                    }}
                  />
                  <Text
                    style={{
                      fontFamily: active ? "sans-bold" : "sans-medium",
                      fontSize: 13,
                      color: active
                        ? DarkPalette.textPrimary
                        : DarkPalette.textSecondary,
                    }}
                  >
                    {subject.name}
                  </Text>
                </Pressable>
              );
            })}
          </ScrollView>
        )}

        {/* Monthly Grid Card */}
        <AttendanceCalendar
          year={viewYear}
          monthIndex={viewMonth}
          selectedDateKey={selectedDateKey}
          logsByDate={aggregatedLogs}
          onSelectDate={handleSelectDate}
          onPrevMonth={handlePrevMonth}
          onNextMonth={handleNextMonth}
          onPressToday={handlePressToday}
        />

        {/* Selected Date Inspector Card */}
        <View
          style={{
            backgroundColor: DarkPalette.surface,
            borderRadius: 24,
            borderWidth: 1,
            borderColor: DarkPalette.borderStrong,
            padding: 18,
            gap: 14,
          }}
        >
          <View
            style={{
              flexDirection: "row",
              alignItems: "center",
              justifyContent: "space-between",
              gap: 10,
            }}
          >
            <View style={{ flex: 1 }}>
              <View style={{ flexDirection: "row", alignItems: "center", gap: 8 }}>
                <Text
                  style={{
                    fontFamily: "display-semibold",
                    fontSize: 17,
                    color: DarkPalette.textPrimary,
                  }}
                >
                  {formatReadableDate(selectedDateKey)}
                </Text>
                {selectedDateKey === todayKey && (
                  <View
                    style={{
                      paddingHorizontal: 7,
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
                        fontSize: 10,
                        color: "#A5B4FC",
                      }}
                    >
                      TODAY
                    </Text>
                  </View>
                )}
              </View>
              <Text
                style={{
                  fontFamily: "sans-medium",
                  fontSize: 12.5,
                  color: DarkPalette.textSecondary,
                  marginTop: 3,
                }}
              >
                {selectedDayStatus === "none"
                  ? "No attendance logged for this date"
                  : `${selectedDayRecord?.present ?? 0} Present · ${selectedDayRecord?.absent ?? 0} Absent`}
              </Text>
            </View>
          </View>

          {subjects.length === 0 ? (
            <Pressable
              onPress={() => router.push("/")}
              style={{
                paddingVertical: 14,
                borderRadius: 14,
                backgroundColor: DarkPalette.surfaceElevated,
                borderWidth: 1,
                borderColor: DarkPalette.border,
                alignItems: "center",
              }}
            >
              <Text
                style={{
                  fontFamily: "sans-semibold",
                  fontSize: 13.5,
                  color: "#A5B4FC",
                }}
              >
                Add subjects on the Attendance tab to start logging
              </Text>
            </Pressable>
          ) : activeSubject ? (
            // Single Subject Inspector
            (() => {
              const rec = activeSubject.logs[selectedDateKey] ?? {
                present: 0,
                absent: 0,
              };
              return (
                <View style={{ gap: 12 }}>
                  <View style={{ flexDirection: "row", gap: 10 }}>
                    <Pressable
                      onPress={() => {
                        triggerSuccessHaptic();
                        logAttendance(
                          activeSubject.id,
                          "present",
                          selectedDateKey,
                        );
                      }}
                      style={{
                        flex: 1,
                        flexDirection: "row",
                        alignItems: "center",
                        justifyContent: "center",
                        gap: 6,
                        paddingVertical: 12,
                        borderRadius: 14,
                        backgroundColor: DarkPalette.presentBg,
                        borderWidth: 1,
                        borderColor: DarkPalette.presentBorder,
                      }}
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
                        Present ({rec.present})
                      </Text>
                    </Pressable>

                    <Pressable
                      onPress={() => {
                        triggerLightHaptic();
                        logAttendance(
                          activeSubject.id,
                          "absent",
                          selectedDateKey,
                        );
                      }}
                      style={{
                        flex: 1,
                        flexDirection: "row",
                        alignItems: "center",
                        justifyContent: "center",
                        gap: 6,
                        paddingVertical: 12,
                        borderRadius: 14,
                        backgroundColor: DarkPalette.absentBg,
                        borderWidth: 1,
                        borderColor: DarkPalette.absentBorder,
                      }}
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
                        Absent ({rec.absent})
                      </Text>
                    </Pressable>
                  </View>

                  {(rec.present > 0 || rec.absent > 0) && (
                    <View style={{ flexDirection: "row", gap: 8 }}>
                      {rec.present > 0 && (
                        <Pressable
                          onPress={() => {
                            triggerLightHaptic();
                            decrementAttendance(
                              activeSubject.id,
                              "present",
                              selectedDateKey,
                            );
                          }}
                          style={{
                            flex: 1,
                            paddingVertical: 9,
                            borderRadius: 12,
                            backgroundColor: DarkPalette.surfaceElevated,
                            borderWidth: 1,
                            borderColor: DarkPalette.border,
                            alignItems: "center",
                          }}
                        >
                          <Text
                            style={{
                              fontFamily: "sans-semibold",
                              fontSize: 12,
                              color: DarkPalette.textSecondary,
                            }}
                          >
                            -1 Present
                          </Text>
                        </Pressable>
                      )}
                      {rec.absent > 0 && (
                        <Pressable
                          onPress={() => {
                            triggerLightHaptic();
                            decrementAttendance(
                              activeSubject.id,
                              "absent",
                              selectedDateKey,
                            );
                          }}
                          style={{
                            flex: 1,
                            paddingVertical: 9,
                            borderRadius: 12,
                            backgroundColor: DarkPalette.surfaceElevated,
                            borderWidth: 1,
                            borderColor: DarkPalette.border,
                            alignItems: "center",
                          }}
                        >
                          <Text
                            style={{
                              fontFamily: "sans-semibold",
                              fontSize: 12,
                              color: DarkPalette.textSecondary,
                            }}
                          >
                            -1 Absent
                          </Text>
                        </Pressable>
                      )}
                      <Pressable
                        onPress={() => {
                          triggerLightHaptic();
                          setDayAttendance(activeSubject.id, selectedDateKey, 0, 0);
                        }}
                        style={{
                          paddingHorizontal: 14,
                          paddingVertical: 9,
                          borderRadius: 12,
                          backgroundColor: DarkPalette.surfaceElevated,
                          borderWidth: 1,
                          borderColor: DarkPalette.border,
                          alignItems: "center",
                        }}
                      >
                        <Text
                          style={{
                            fontFamily: "sans-semibold",
                            fontSize: 12,
                            color: DarkPalette.textMuted,
                          }}
                        >
                          Clear
                        </Text>
                      </Pressable>
                    </View>
                  )}
                </View>
              );
            })()
          ) : (
            // All Subjects Day Breakdown
            <View style={{ gap: 10 }}>
              {subjects.map((subject) => {
                const rec = subject.logs[selectedDateKey] ?? {
                  present: 0,
                  absent: 0,
                };
                const hasAny = rec.present > 0 || rec.absent > 0;

                return (
                  <View
                    key={subject.id}
                    style={{
                      backgroundColor: DarkPalette.surfaceElevated,
                      borderRadius: 16,
                      borderWidth: 1,
                      borderColor: DarkPalette.border,
                      padding: 12,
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
                        gap: 10,
                        flex: 1,
                      }}
                    >
                      <View
                        style={{
                          width: 9,
                          height: 24,
                          borderRadius: 4,
                          backgroundColor: subject.color,
                        }}
                      />
                      <View style={{ flex: 1 }}>
                        <Text
                          numberOfLines={1}
                          style={{
                            fontFamily: "sans-semibold",
                            fontSize: 14,
                            color: DarkPalette.textPrimary,
                          }}
                        >
                          {subject.name}
                        </Text>
                        <View
                          style={{
                            flexDirection: "row",
                            alignItems: "center",
                            gap: 8,
                            marginTop: 2,
                          }}
                        >
                          {!hasAny ? (
                            <Text
                              style={{
                                fontFamily: "sans-regular",
                                fontSize: 11.5,
                                color: DarkPalette.textMuted,
                              }}
                            >
                              Not logged
                            </Text>
                          ) : (
                            <>
                              {rec.present > 0 && (
                                <Text
                                  style={{
                                    fontFamily: "mono-bold",
                                    fontSize: 11.5,
                                    color: DarkPalette.presentBright,
                                  }}
                                >
                                  Present ×{rec.present}
                                </Text>
                              )}
                              {rec.absent > 0 && (
                                <Text
                                  style={{
                                    fontFamily: "mono-bold",
                                    fontSize: 11.5,
                                    color: DarkPalette.absentBright,
                                  }}
                                >
                                  Absent ×{rec.absent}
                                </Text>
                              )}
                            </>
                          )}
                        </View>
                      </View>
                    </View>

                    <View style={{ flexDirection: "row", alignItems: "center", gap: 6 }}>
                      <Pressable
                        onPress={() => {
                          triggerSuccessHaptic();
                          logAttendance(subject.id, "present", selectedDateKey);
                        }}
                        style={{
                          paddingHorizontal: 10,
                          paddingVertical: 7,
                          borderRadius: 10,
                          backgroundColor: DarkPalette.presentBg,
                          borderWidth: 1,
                          borderColor: DarkPalette.presentBorder,
                        }}
                      >
                        <Text
                          style={{
                            fontFamily: "mono-bold",
                            fontSize: 12,
                            color: DarkPalette.presentBright,
                          }}
                        >
                          +P
                        </Text>
                      </Pressable>

                      <Pressable
                        onPress={() => {
                          triggerLightHaptic();
                          logAttendance(subject.id, "absent", selectedDateKey);
                        }}
                        style={{
                          paddingHorizontal: 10,
                          paddingVertical: 7,
                          borderRadius: 10,
                          backgroundColor: DarkPalette.absentBg,
                          borderWidth: 1,
                          borderColor: DarkPalette.absentBorder,
                        }}
                      >
                        <Text
                          style={{
                            fontFamily: "mono-bold",
                            fontSize: 12,
                            color: DarkPalette.absentBright,
                          }}
                        >
                          +A
                        </Text>
                      </Pressable>

                      {hasAny && (
                        <Pressable
                          onPress={() => {
                            triggerLightHaptic();
                            setDayAttendance(subject.id, selectedDateKey, 0, 0);
                          }}
                          style={{
                            width: 30,
                            height: 30,
                            borderRadius: 10,
                            backgroundColor: DarkPalette.surface,
                            alignItems: "center",
                            justifyContent: "center",
                          }}
                        >
                          <Ionicons
                            name="close"
                            size={15}
                            color={DarkPalette.textMuted}
                          />
                        </Pressable>
                      )}
                    </View>
                  </View>
                );
              })}
            </View>
          )}
        </View>
      </ScrollView>
    </View>
  );
}
