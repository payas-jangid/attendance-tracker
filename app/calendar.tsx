import React, { useEffect, useMemo, useState } from "react";
import { Pressable, ScrollView, Text, View } from "react-native";
import { useLocalSearchParams, useRouter } from "expo-router";
import { Ionicons } from "@expo/vector-icons";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import AttendanceCalendar from "@/components/AttendanceCalendar";
import EventFormModal, { EventFormValues } from "@/components/EventFormModal";
import {
  DayAttendanceRecord,
  SubjectEventItem,
  WeekdayIndex,
} from "@/constants/subjectData";
import { DarkPalette } from "@/constants/theme";
import { useSubjects } from "@/context/SubjectContext";
import {
  formatReadableDate,
  formatTime12h,
  getDayBoxStatus,
  getEventDateTime,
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
  const {
    subjects,
    logAttendance,
    decrementAttendance,
    setDayAttendance,
    addSubjectEvent,
    updateSubjectEvent,
    deleteSubjectEvent,
  } = useSubjects();

  const today = new Date();
  const todayKey = toDateKey(today);

  const [viewYear, setViewYear] = useState(today.getFullYear());
  const [viewMonth, setViewMonth] = useState(today.getMonth());
  const [selectedDateKey, setSelectedDateKey] = useState(todayKey);
  const [selectedSubjectId, setSelectedSubjectId] = useState<string>("all");

  const [eventModalVisible, setEventModalVisible] = useState(false);
  const [editingEvent, setEditingEvent] = useState<{
    subjectId: string;
    event: SubjectEventItem;
  } | null>(null);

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

  const eventDates = useMemo(() => {
    const dates = new Set<string>();
    const source = activeSubject ? [activeSubject] : subjects;
    for (const sub of source) {
      for (const ev of sub.events) {
        dates.add(ev.dateKey);
      }
    }
    return dates;
  }, [subjects, activeSubject]);

  const scheduledWeekdays = useMemo(() => {
    const days = new Set<WeekdayIndex>();
    const source = activeSubject ? [activeSubject] : subjects;
    for (const sub of source) {
      for (const d of sub.classDays) {
        days.add(d);
      }
    }
    return days;
  }, [subjects, activeSubject]);

  const selectedDateEvents = useMemo(() => {
    const source = activeSubject ? [activeSubject] : subjects;
    const list: {
      subjectId: string;
      subjectName: string;
      event: SubjectEventItem;
    }[] = [];

    for (const sub of source) {
      for (const ev of sub.events) {
        if (ev.dateKey === selectedDateKey) {
          list.push({
            subjectId: sub.id,
            subjectName: sub.name,
            event: ev,
          });
        }
      }
    }
    list.sort(
      (a, b) =>
        getEventDateTime(a.event.dateKey, a.event.time).getTime() -
        getEventDateTime(b.event.dateKey, b.event.time).getTime(),
    );
    return list;
  }, [subjects, activeSubject, selectedDateKey]);

  const selectedWeekday = parseDateKey(selectedDateKey).getDay() as WeekdayIndex;

  const sortedSubjectsForSelectedDay = useMemo(() => {
    return [...subjects].sort((a, b) => {
      const aScheduled = a.classDays.includes(selectedWeekday) ? 0 : 1;
      const bScheduled = b.classDays.includes(selectedWeekday) ? 0 : 1;
      return aScheduled - bScheduled;
    });
  }, [subjects, selectedWeekday]);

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

  const handleSaveEvent = (values: EventFormValues) => {
    if (editingEvent) {
      if (editingEvent.subjectId !== values.subjectId) {
        deleteSubjectEvent(editingEvent.subjectId, editingEvent.event.id);
        addSubjectEvent(values.subjectId, {
          title: values.title,
          dateKey: values.dateKey,
          time: values.time,
          note: values.note,
        });
      } else {
        updateSubjectEvent(values.subjectId, editingEvent.event.id, {
          title: values.title,
          dateKey: values.dateKey,
          time: values.time,
          note: values.note,
        });
      }
    } else {
      addSubjectEvent(values.subjectId, {
        title: values.title,
        dateKey: values.dateKey,
        time: values.time,
        note: values.note,
      });
    }
  };

  const selectedDayRecord = aggregatedLogs[selectedDateKey];
  const selectedDayStatus = getDayBoxStatus(selectedDayRecord);

  return (
    <View
      style={{
        flex: 1,
        backgroundColor: DarkPalette.bg,
        paddingTop: Math.max(insets.top, 14) + 6,
      }}
    >
      <ScrollView
        showsVerticalScrollIndicator={false}
        contentContainerStyle={{
          paddingHorizontal: 18,
          paddingBottom: Math.max(insets.bottom, 16) + 108,
          gap: 14,
        }}
      >
        {/* Header */}
        <View>
          <Text
            style={{
              fontFamily: "display-bold",
              fontSize: 28,
              color: DarkPalette.textPrimary,
              letterSpacing: -0.5,
            }}
          >
            Calendar
          </Text>
          <Text
            style={{
              fontFamily: "sans-medium",
              fontSize: 13,
              color: DarkPalette.textSecondary,
              marginTop: 1,
            }}
          >
            Green for present, red for absent, amber dots for reminders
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
                paddingHorizontal: 13,
                paddingVertical: 8,
                borderRadius: 999,
                backgroundColor:
                  selectedSubjectId === "all"
                    ? DarkPalette.accentSolid
                    : DarkPalette.surface,
                borderWidth: 1,
                borderColor:
                  selectedSubjectId === "all"
                    ? DarkPalette.accentSolid
                    : DarkPalette.border,
              }}
            >
              <Text
                style={{
                  fontFamily: "sans-bold",
                  fontSize: 12.5,
                  color:
                    selectedSubjectId === "all"
                      ? DarkPalette.accentSolidText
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
                    paddingHorizontal: 13,
                    paddingVertical: 8,
                    borderRadius: 999,
                    backgroundColor: active
                      ? DarkPalette.accentSolid
                      : DarkPalette.surface,
                    borderWidth: 1,
                    borderColor: active
                      ? DarkPalette.accentSolid
                      : DarkPalette.border,
                  }}
                >
                  <Text
                    style={{
                      fontFamily: active ? "sans-bold" : "sans-medium",
                      fontSize: 12.5,
                      color: active
                        ? DarkPalette.accentSolidText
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
          eventDates={eventDates}
          scheduledWeekdays={scheduledWeekdays}
          onSelectDate={handleSelectDate}
          onPrevMonth={handlePrevMonth}
          onNextMonth={handleNextMonth}
          onPressToday={handlePressToday}
        />

        {/* Selected Date Inspector Card */}
        <View
          style={{
            backgroundColor: DarkPalette.surface,
            borderRadius: 20,
            borderWidth: 1,
            borderColor: DarkPalette.borderStrong,
            padding: 15,
            gap: 12,
          }}
        >
          <View
            style={{
              flexDirection: "row",
              alignItems: "center",
              justifyContent: "space-between",
              gap: 8,
            }}
          >
            <View style={{ flex: 1 }}>
              <View style={{ flexDirection: "row", alignItems: "center", gap: 7 }}>
                <Text
                  style={{
                    fontFamily: "display-semibold",
                    fontSize: 16,
                    color: DarkPalette.textPrimary,
                  }}
                >
                  {formatReadableDate(selectedDateKey)}
                </Text>
                {selectedDateKey === todayKey && (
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
              <Text
                style={{
                  fontFamily: "sans-medium",
                  fontSize: 12,
                  color: DarkPalette.textSecondary,
                  marginTop: 2,
                }}
              >
                {selectedDayStatus === "none"
                  ? "No attendance logged for this date"
                  : `${selectedDayRecord?.present ?? 0} Present · ${selectedDayRecord?.absent ?? 0} Absent`}
              </Text>
            </View>

            {subjects.length > 0 && (
              <Pressable
                onPress={() => {
                  triggerLightHaptic();
                  setEditingEvent(null);
                  setEventModalVisible(true);
                }}
                style={{
                  flexDirection: "row",
                  alignItems: "center",
                  gap: 4,
                  paddingHorizontal: 10,
                  paddingVertical: 7,
                  borderRadius: 10,
                  backgroundColor: DarkPalette.eventBg,
                  borderWidth: 1,
                  borderColor: DarkPalette.eventBorder,
                }}
              >
                <Ionicons
                  name="alarm-outline"
                  size={14}
                  color={DarkPalette.eventBright}
                />
                <Text
                  style={{
                    fontFamily: "sans-bold",
                    fontSize: 11.5,
                    color: DarkPalette.eventBright,
                  }}
                >
                  + Event
                </Text>
              </Pressable>
            )}
          </View>

          {/* Events on Selected Date */}
          {selectedDateEvents.length > 0 && (
            <View style={{ gap: 6 }}>
              {selectedDateEvents.map((item) => (
                <Pressable
                  key={`${item.subjectId}-${item.event.id}`}
                  onPress={() => {
                    triggerLightHaptic();
                    setEditingEvent({
                      subjectId: item.subjectId,
                      event: item.event,
                    });
                    setEventModalVisible(true);
                  }}
                  style={{
                    flexDirection: "row",
                    alignItems: "center",
                    justifyContent: "space-between",
                    paddingHorizontal: 11,
                    paddingVertical: 8,
                    borderRadius: 11,
                    backgroundColor: DarkPalette.eventBg,
                    borderWidth: 1,
                    borderColor: DarkPalette.eventBorder,
                    gap: 8,
                  }}
                >
                  <View style={{ flex: 1 }}>
                    <Text
                      numberOfLines={1}
                      style={{
                        fontFamily: "sans-semibold",
                        fontSize: 13,
                        color: DarkPalette.textPrimary,
                      }}
                    >
                      {item.event.title} · {item.subjectName}
                    </Text>
                    {item.event.note ? (
                      <Text
                        numberOfLines={1}
                        style={{
                          fontFamily: "sans-regular",
                          fontSize: 11,
                          color: DarkPalette.textSecondary,
                          marginTop: 1,
                        }}
                      >
                        {item.event.note}
                      </Text>
                    ) : null}
                  </View>
                  <Text
                    style={{
                      fontFamily: "mono-bold",
                      fontSize: 11.5,
                      color: DarkPalette.eventBright,
                    }}
                  >
                    {formatTime12h(item.event.time)}
                  </Text>
                </Pressable>
              ))}
            </View>
          )}

          {subjects.length === 0 ? (
            <Pressable
              onPress={() => router.push("/")}
              style={{
                paddingVertical: 13,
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
                  fontSize: 13,
                  color: DarkPalette.textPrimary,
                }}
              >
                Add subjects on the Attendance tab to start logging
              </Text>
            </Pressable>
          ) : activeSubject ? (
            (() => {
              const rec = activeSubject.logs[selectedDateKey] ?? {
                present: 0,
                absent: 0,
              };
              const isScheduled = activeSubject.classDays.includes(selectedWeekday);
              return (
                <View style={{ gap: 10 }}>
                  {isScheduled && (
                    <Text
                      style={{
                        fontFamily: "sans-medium",
                        fontSize: 11.5,
                        color: DarkPalette.textSecondary,
                      }}
                    >
                      Scheduled class day for {activeSubject.name}
                    </Text>
                  )}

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
                        paddingVertical: 11,
                        borderRadius: 12,
                        backgroundColor: DarkPalette.presentBg,
                        borderWidth: 1,
                        borderColor: DarkPalette.presentBorder,
                      }}
                    >
                      <Ionicons
                        name="checkmark-circle"
                        size={16}
                        color={DarkPalette.presentBright}
                      />
                      <Text
                        style={{
                          fontFamily: "sans-bold",
                          fontSize: 13,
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
                        paddingVertical: 11,
                        borderRadius: 12,
                        backgroundColor: DarkPalette.absentBg,
                        borderWidth: 1,
                        borderColor: DarkPalette.absentBorder,
                      }}
                    >
                      <Ionicons
                        name="close-circle"
                        size={16}
                        color={DarkPalette.absentBright}
                      />
                      <Text
                        style={{
                          fontFamily: "sans-bold",
                          fontSize: 13,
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
                            paddingVertical: 8,
                            borderRadius: 10,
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
                            paddingVertical: 8,
                            borderRadius: 10,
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
                          paddingHorizontal: 13,
                          paddingVertical: 8,
                          borderRadius: 10,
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
            <View style={{ gap: 8 }}>
              {sortedSubjectsForSelectedDay.map((subject) => {
                const rec = subject.logs[selectedDateKey] ?? {
                  present: 0,
                  absent: 0,
                };
                const hasAny = rec.present > 0 || rec.absent > 0;
                const isScheduled = subject.classDays.includes(selectedWeekday);

                return (
                  <View
                    key={subject.id}
                    style={{
                      backgroundColor: DarkPalette.surfaceElevated,
                      borderRadius: 14,
                      borderWidth: 1,
                      borderColor: DarkPalette.border,
                      paddingHorizontal: 12,
                      paddingVertical: 10,
                      flexDirection: "row",
                      alignItems: "center",
                      justifyContent: "space-between",
                      gap: 8,
                    }}
                  >
                    <View style={{ flex: 1 }}>
                      <View
                        style={{
                          flexDirection: "row",
                          alignItems: "center",
                          gap: 6,
                        }}
                      >
                        <Text
                          numberOfLines={1}
                          style={{
                            fontFamily: "sans-semibold",
                            fontSize: 13.5,
                            color: DarkPalette.textPrimary,
                            flexShrink: 1,
                          }}
                        >
                          {subject.name}
                        </Text>
                        {isScheduled && (
                          <View
                            style={{
                              paddingHorizontal: 5,
                              paddingVertical: 1.5,
                              borderRadius: 5,
                              backgroundColor: DarkPalette.accentSoft,
                            }}
                          >
                            <Text
                              style={{
                                fontFamily: "sans-bold",
                                fontSize: 9.5,
                                color: DarkPalette.textSecondary,
                              }}
                            >
                              CLASS DAY
                            </Text>
                          </View>
                        )}
                      </View>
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
                              fontSize: 11,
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
                                  fontSize: 11,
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
                                  fontSize: 11,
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

                    <View style={{ flexDirection: "row", alignItems: "center", gap: 6 }}>
                      <Pressable
                        onPress={() => {
                          triggerSuccessHaptic();
                          logAttendance(subject.id, "present", selectedDateKey);
                        }}
                        style={{
                          paddingHorizontal: 10,
                          paddingVertical: 6,
                          borderRadius: 9,
                          backgroundColor: DarkPalette.presentBg,
                          borderWidth: 1,
                          borderColor: DarkPalette.presentBorder,
                        }}
                      >
                        <Text
                          style={{
                            fontFamily: "mono-bold",
                            fontSize: 11.5,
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
                          paddingVertical: 6,
                          borderRadius: 9,
                          backgroundColor: DarkPalette.absentBg,
                          borderWidth: 1,
                          borderColor: DarkPalette.absentBorder,
                        }}
                      >
                        <Text
                          style={{
                            fontFamily: "mono-bold",
                            fontSize: 11.5,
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
                            width: 28,
                            height: 28,
                            borderRadius: 9,
                            backgroundColor: DarkPalette.surface,
                            alignItems: "center",
                            justifyContent: "center",
                          }}
                        >
                          <Ionicons
                            name="close"
                            size={14}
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

      <EventFormModal
        visible={eventModalVisible}
        mode={editingEvent ? "edit" : "create"}
        subjects={subjects}
        initialValues={
          editingEvent
            ? {
                subjectId: editingEvent.subjectId,
                title: editingEvent.event.title,
                dateKey: editingEvent.event.dateKey,
                time: editingEvent.event.time,
                note: editingEvent.event.note,
              }
            : {
                subjectId: activeSubject?.id ?? subjects[0]?.id,
                dateKey: selectedDateKey,
              }
        }
        onClose={() => {
          setEventModalVisible(false);
          setEditingEvent(null);
        }}
        onSubmit={handleSaveEvent}
        onDelete={
          editingEvent
            ? () =>
                deleteSubjectEvent(
                  editingEvent.subjectId,
                  editingEvent.event.id,
                )
            : undefined
        }
      />
    </View>
  );
}
