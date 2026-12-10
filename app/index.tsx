import React, { useMemo, useState } from "react";
import { FlatList, Pressable, Text, View } from "react-native";
import { useRouter } from "expo-router";
import { Ionicons } from "@expo/vector-icons";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import ConfirmDeleteModal from "@/components/ConfirmDeleteModal";
import EventFormModal, { EventFormValues } from "@/components/EventFormModal";
import Subject from "@/components/Subject";
import SubjectFormModal, { SubjectFormValues } from "@/components/SubjectFormModal";
import {
  SubjectEventItem,
  SubjectItem,
  WeekdayIndex,
} from "@/constants/subjectData";
import { DarkPalette } from "@/constants/theme";
import { useSubjects } from "@/context/SubjectContext";
import {
  formatReadableDate,
  formatTime12h,
  getAttendanceStats,
  getEventCountdownLabel,
  getUpcomingSubjectEvents,
  toDateKey,
} from "@/utils/attendance";
import { triggerLightHaptic, triggerSelectionHaptic } from "@/utils/haptics";

export default function AttendanceScreen() {
  const router = useRouter();
  const insets = useSafeAreaInsets();
  const {
    subjects,
    addSubject,
    editSubject,
    logAttendance,
    decrementAttendance,
    addSubjectEvent,
    updateSubjectEvent,
    deleteSubjectEvent,
    deleteSubject,
  } = useSubjects();

  const [expandedId, setExpandedId] = useState<string | null>(null);
  const [dayFilter, setDayFilter] = useState<"all" | "today">("all");
  const [showAllUpcoming, setShowAllUpcoming] = useState(false);

  const [formVisible, setFormVisible] = useState(false);
  const [editingSubject, setEditingSubject] = useState<SubjectItem | null>(null);
  const [deleteTarget, setDeleteTarget] = useState<SubjectItem | null>(null);

  const [eventModalVisible, setEventModalVisible] = useState(false);
  const [eventSubjectId, setEventSubjectId] = useState<string>("");
  const [editingEvent, setEditingEvent] = useState<SubjectEventItem | null>(null);

  const now = new Date();
  const todayKey = toDateKey(now);
  const todayLabel = formatReadableDate(todayKey, false);
  const todayWeekday = now.getDay() as WeekdayIndex;

  const overview = useMemo(() => {
    let totalPresent = 0;
    let totalAbsent = 0;
    let safeSubjects = 0;

    for (const sub of subjects) {
      totalPresent += sub.present;
      totalAbsent += sub.absent;
      const stats = getAttendanceStats(
        sub.present,
        sub.absent,
        sub.targetPercentage,
      );
      if (stats.isSafe) safeSubjects += 1;
    }

    const overallStats = getAttendanceStats(totalPresent, totalAbsent, 75);
    return {
      totalPresent,
      totalAbsent,
      safeSubjects,
      overallStats,
    };
  }, [subjects]);

  const upcomingEvents = useMemo(
    () => getUpcomingSubjectEvents(subjects),
    [subjects],
  );

  const todaysSubjects = useMemo(
    () => subjects.filter((s) => s.classDays.includes(todayWeekday)),
    [subjects, todayWeekday],
  );

  const hasAnyClassDaysConfigured = useMemo(
    () => subjects.some((s) => s.classDays.length > 0),
    [subjects],
  );

  const displayedSubjects = useMemo(() => {
    if (dayFilter === "today" && hasAnyClassDaysConfigured) {
      return todaysSubjects;
    }
    return subjects;
  }, [dayFilter, hasAnyClassDaysConfigured, todaysSubjects, subjects]);

  const openCreateModal = () => {
    triggerLightHaptic();
    setEditingSubject(null);
    setFormVisible(true);
  };

  const openEditModal = (subject: SubjectItem) => {
    triggerLightHaptic();
    setEditingSubject(subject);
    setFormVisible(true);
  };

  const openCreateEventModal = (subjectId?: string) => {
    triggerLightHaptic();
    setEditingEvent(null);
    setEventSubjectId(subjectId ?? subjects[0]?.id ?? "");
    setEventModalVisible(true);
  };

  const openEditEventModal = (subjectId: string, event: SubjectEventItem) => {
    triggerLightHaptic();
    setEditingEvent(event);
    setEventSubjectId(subjectId);
    setEventModalVisible(true);
  };

  const handleSubmitForm = (values: SubjectFormValues) => {
    if (editingSubject) {
      editSubject(editingSubject.id, {
        name: values.name,
        targetPercentage: values.targetPercentage,
        classDays: values.classDays,
        present: values.present,
        absent: values.absent,
      });
    } else {
      addSubject(values.name, {
        targetPercentage: values.targetPercentage,
        classDays: values.classDays,
        initialPresent: values.present,
        initialAbsent: values.absent,
      });
    }
  };

  const handleSubmitEvent = (values: EventFormValues) => {
    if (editingEvent) {
      if (eventSubjectId && eventSubjectId !== values.subjectId) {
        deleteSubjectEvent(eventSubjectId, editingEvent.id);
        addSubjectEvent(values.subjectId, {
          title: values.title,
          dateKey: values.dateKey,
          time: values.time,
          note: values.note,
        });
      } else {
        updateSubjectEvent(values.subjectId, editingEvent.id, {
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

  const visibleUpcomingEvents = showAllUpcoming
    ? upcomingEvents
    : upcomingEvents.slice(0, 3);

  const renderHeader = () => (
    <View style={{ paddingHorizontal: 18, paddingBottom: 12, gap: 12 }}>
      {/* Top Header */}
      <View
        style={{
          flexDirection: "row",
          alignItems: "center",
          justifyContent: "space-between",
        }}
      >
        <View>
          <Text
            style={{
              fontFamily: "display-bold",
              fontSize: 28,
              color: DarkPalette.textPrimary,
              letterSpacing: -0.5,
            }}
          >
            Attendance
          </Text>
          <Text
            style={{
              fontFamily: "sans-medium",
              fontSize: 13,
              color: DarkPalette.textSecondary,
              marginTop: 1,
            }}
          >
            {todayLabel}
          </Text>
        </View>

        <View style={{ flexDirection: "row", alignItems: "center", gap: 8 }}>
          {subjects.length > 0 && (
            <Pressable
              onPress={() => openCreateEventModal()}
              style={{
                flexDirection: "row",
                alignItems: "center",
                gap: 5,
                paddingHorizontal: 11,
                paddingVertical: 9,
                borderRadius: 12,
                backgroundColor: DarkPalette.surface,
                borderWidth: 1,
                borderColor: DarkPalette.borderStrong,
              }}
            >
              <Ionicons
                name="alarm-outline"
                size={16}
                color={DarkPalette.eventBright}
              />
              <Text
                style={{
                  fontFamily: "sans-semibold",
                  fontSize: 13,
                  color: DarkPalette.textPrimary,
                }}
              >
                Event
              </Text>
            </Pressable>
          )}

          <Pressable
            onPress={openCreateModal}
            style={{
              flexDirection: "row",
              alignItems: "center",
              gap: 4,
              paddingHorizontal: 13,
              paddingVertical: 9,
              borderRadius: 12,
              backgroundColor: DarkPalette.accentSolid,
            }}
          >
            <Ionicons name="add" size={17} color={DarkPalette.accentSolidText} />
            <Text
              style={{
                fontFamily: "sans-bold",
                fontSize: 13,
                color: DarkPalette.accentSolidText,
              }}
            >
              Subject
            </Text>
          </Pressable>
        </View>
      </View>

      {/* Compact Overall Summary Strip */}
      {subjects.length > 0 && (
        <View
          style={{
            backgroundColor: DarkPalette.surface,
            borderRadius: 16,
            borderWidth: 1,
            borderColor: DarkPalette.border,
            paddingHorizontal: 14,
            paddingVertical: 12,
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
                color: DarkPalette.textMuted,
                textTransform: "uppercase",
                letterSpacing: 0.5,
              }}
            >
              Overall
            </Text>
            <Text
              style={{
                fontFamily: "mono-bold",
                fontSize: 24,
                color: overview.overallStats.isSafe
                  ? DarkPalette.presentBright
                  : DarkPalette.absentBright,
                marginTop: 1,
              }}
            >
              {overview.overallStats.percentageLabel}
            </Text>
          </View>

          <View style={{ flexDirection: "row", gap: 16 }}>
            <View style={{ alignItems: "flex-end" }}>
              <Text
                style={{
                  fontFamily: "sans-medium",
                  fontSize: 11,
                  color: DarkPalette.textMuted,
                }}
              >
                Present
              </Text>
              <Text
                style={{
                  fontFamily: "mono-bold",
                  fontSize: 15,
                  color: DarkPalette.presentBright,
                  marginTop: 1,
                }}
              >
                {overview.totalPresent}
              </Text>
            </View>

            <View style={{ alignItems: "flex-end" }}>
              <Text
                style={{
                  fontFamily: "sans-medium",
                  fontSize: 11,
                  color: DarkPalette.textMuted,
                }}
              >
                Absent
              </Text>
              <Text
                style={{
                  fontFamily: "mono-bold",
                  fontSize: 15,
                  color: DarkPalette.absentBright,
                  marginTop: 1,
                }}
              >
                {overview.totalAbsent}
              </Text>
            </View>

            <View style={{ alignItems: "flex-end" }}>
              <Text
                style={{
                  fontFamily: "sans-medium",
                  fontSize: 11,
                  color: DarkPalette.textMuted,
                }}
              >
                On Target
              </Text>
              <Text
                style={{
                  fontFamily: "mono-bold",
                  fontSize: 15,
                  color: DarkPalette.textPrimary,
                  marginTop: 1,
                }}
              >
                {overview.safeSubjects}/{subjects.length}
              </Text>
            </View>
          </View>
        </View>
      )}

      {/* Upcoming Events Card */}
      {subjects.length > 0 && upcomingEvents.length > 0 && (
        <View
          style={{
            backgroundColor: DarkPalette.surface,
            borderRadius: 16,
            borderWidth: 1,
            borderColor: DarkPalette.border,
            paddingHorizontal: 14,
            paddingVertical: 12,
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
            <View style={{ flexDirection: "row", alignItems: "center", gap: 6 }}>
              <Ionicons
                name="alarm-outline"
                size={15}
                color={DarkPalette.eventBright}
              />
              <Text
                style={{
                  fontFamily: "display-semibold",
                  fontSize: 14,
                  color: DarkPalette.textPrimary,
                }}
              >
                Upcoming Events
              </Text>
            </View>

            <View style={{ flexDirection: "row", alignItems: "center", gap: 10 }}>
              {upcomingEvents.length > 3 && (
                <Pressable onPress={() => setShowAllUpcoming((v) => !v)}>
                  <Text
                    style={{
                      fontFamily: "sans-semibold",
                      fontSize: 12,
                      color: DarkPalette.textSecondary,
                    }}
                  >
                    {showAllUpcoming ? "Less" : `All (${upcomingEvents.length})`}
                  </Text>
                </Pressable>
              )}
              <Pressable onPress={() => openCreateEventModal()}>
                <Text
                  style={{
                    fontFamily: "sans-bold",
                    fontSize: 12,
                    color: DarkPalette.eventBright,
                  }}
                >
                  + Add
                </Text>
              </Pressable>
            </View>
          </View>

          {visibleUpcomingEvents.map((item) => (
            <Pressable
              key={`${item.subjectId}-${item.event.id}`}
              onPress={() => openEditEventModal(item.subjectId, item.event)}
              style={{
                flexDirection: "row",
                alignItems: "center",
                justifyContent: "space-between",
                paddingHorizontal: 10,
                paddingVertical: 8,
                borderRadius: 11,
                backgroundColor: DarkPalette.surfaceElevated,
                borderWidth: 1,
                borderColor: DarkPalette.border,
                gap: 8,
              }}
            >
              <View style={{ flex: 1, gap: 1 }}>
                <View style={{ flexDirection: "row", alignItems: "center", gap: 6 }}>
                  <Text
                    numberOfLines={1}
                    style={{
                      fontFamily: "sans-semibold",
                      fontSize: 13,
                      color: DarkPalette.textPrimary,
                      flexShrink: 1,
                    }}
                  >
                    {item.event.title}
                  </Text>
                  <Text
                    numberOfLines={1}
                    style={{
                      fontFamily: "sans-medium",
                      fontSize: 11.5,
                      color: DarkPalette.textMuted,
                    }}
                  >
                    · {item.subjectName}
                  </Text>
                </View>

                <Text
                  numberOfLines={1}
                  style={{
                    fontFamily: "mono-medium",
                    fontSize: 11,
                    color: DarkPalette.textSecondary,
                  }}
                >
                  {formatReadableDate(item.event.dateKey, false)} ·{" "}
                  {formatTime12h(item.event.time)}
                  {item.event.note ? ` · ${item.event.note}` : ""}
                </Text>
              </View>

              <View
                style={{
                  paddingHorizontal: 8,
                  paddingVertical: 4,
                  borderRadius: 8,
                  backgroundColor: DarkPalette.eventBg,
                  borderWidth: 1,
                  borderColor: DarkPalette.eventBorder,
                }}
              >
                <Text
                  style={{
                    fontFamily: "mono-bold",
                    fontSize: 10.5,
                    color: DarkPalette.eventBright,
                  }}
                >
                  {getEventCountdownLabel(item.event.dateKey, item.event.time, now)}
                </Text>
              </View>
            </Pressable>
          ))}
        </View>
      )}

      {/* All vs Today's Classes Filter */}
      {subjects.length > 0 && hasAnyClassDaysConfigured && (
        <View
          style={{
            flexDirection: "row",
            backgroundColor: DarkPalette.surface,
            borderRadius: 12,
            borderWidth: 1,
            borderColor: DarkPalette.border,
            padding: 3,
            gap: 4,
          }}
        >
          <Pressable
            onPress={() => {
              triggerSelectionHaptic();
              setDayFilter("all");
            }}
            style={{
              flex: 1,
              paddingVertical: 7,
              borderRadius: 9,
              alignItems: "center",
              backgroundColor:
                dayFilter === "all"
                  ? DarkPalette.surfaceElevated
                  : "transparent",
            }}
          >
            <Text
              style={{
                fontFamily: dayFilter === "all" ? "sans-bold" : "sans-medium",
                fontSize: 12.5,
                color:
                  dayFilter === "all"
                    ? DarkPalette.textPrimary
                    : DarkPalette.textMuted,
              }}
            >
              All Subjects ({subjects.length})
            </Text>
          </Pressable>

          <Pressable
            onPress={() => {
              triggerSelectionHaptic();
              setDayFilter("today");
            }}
            style={{
              flex: 1,
              paddingVertical: 7,
              borderRadius: 9,
              alignItems: "center",
              backgroundColor:
                dayFilter === "today"
                  ? DarkPalette.surfaceElevated
                  : "transparent",
            }}
          >
            <Text
              style={{
                fontFamily: dayFilter === "today" ? "sans-bold" : "sans-medium",
                fontSize: 12.5,
                color:
                  dayFilter === "today"
                    ? DarkPalette.textPrimary
                    : DarkPalette.textMuted,
              }}
            >
              Today&apos;s Classes ({todaysSubjects.length})
            </Text>
          </Pressable>
        </View>
      )}
    </View>
  );

  return (
    <View
      style={{
        flex: 1,
        backgroundColor: DarkPalette.bg,
        paddingTop: Math.max(insets.top, 14) + 6,
      }}
    >
      <FlatList
        data={displayedSubjects}
        keyExtractor={(item) => item.id}
        ListHeaderComponent={renderHeader}
        showsVerticalScrollIndicator={false}
        contentContainerStyle={{
          paddingBottom: Math.max(insets.bottom, 16) + 108,
          flexGrow: 1,
        }}
        ItemSeparatorComponent={() => <View style={{ height: 10 }} />}
        renderItem={({ item }) => (
          <View style={{ paddingHorizontal: 18 }}>
            <Subject
              subject={item}
              isExpanded={expandedId === item.id}
              onToggleExpand={() =>
                setExpandedId((prev) => (prev === item.id ? null : item.id))
              }
              onPressPresent={() => logAttendance(item.id, "present")}
              onPressAbsent={() => logAttendance(item.id, "absent")}
              onDecrementPresent={() => decrementAttendance(item.id, "present")}
              onDecrementAbsent={() => decrementAttendance(item.id, "absent")}
              onPressAddEvent={() => openCreateEventModal(item.id)}
              onPressEvent={(ev) => openEditEventModal(item.id, ev)}
              onPressEdit={() => openEditModal(item)}
              onPressCalendar={() =>
                router.push({
                  pathname: "/calendar",
                  params: { subjectId: item.id },
                })
              }
              onPressDelete={() => setDeleteTarget(item)}
            />
          </View>
        )}
        ListEmptyComponent={
          subjects.length > 0 && dayFilter === "today" ? (
            <View
              style={{
                marginHorizontal: 18,
                backgroundColor: DarkPalette.surface,
                borderRadius: 16,
                borderWidth: 1,
                borderColor: DarkPalette.border,
                padding: 22,
                alignItems: "center",
                gap: 8,
              }}
            >
              <Text
                style={{
                  fontFamily: "display-semibold",
                  fontSize: 16,
                  color: DarkPalette.textPrimary,
                }}
              >
                No classes scheduled today
              </Text>
              <Text
                style={{
                  fontFamily: "sans-regular",
                  fontSize: 13,
                  color: DarkPalette.textSecondary,
                  textAlign: "center",
                }}
              >
                Switch back to All Subjects to view every course or edit class days.
              </Text>
              <Pressable
                onPress={() => setDayFilter("all")}
                style={{
                  marginTop: 6,
                  paddingHorizontal: 16,
                  paddingVertical: 9,
                  borderRadius: 10,
                  backgroundColor: DarkPalette.surfaceElevated,
                  borderWidth: 1,
                  borderColor: DarkPalette.borderStrong,
                }}
              >
                <Text
                  style={{
                    fontFamily: "sans-semibold",
                    fontSize: 13,
                    color: DarkPalette.textPrimary,
                  }}
                >
                  Show All Subjects
                </Text>
              </Pressable>
            </View>
          ) : (
            <View
              style={{
                marginHorizontal: 18,
                marginTop: 8,
                backgroundColor: DarkPalette.surface,
                borderRadius: 20,
                borderWidth: 1,
                borderColor: DarkPalette.borderStrong,
                padding: 24,
                alignItems: "center",
              }}
            >
              <View
                style={{
                  width: 52,
                  height: 52,
                  borderRadius: 16,
                  backgroundColor: DarkPalette.surfaceElevated,
                  borderWidth: 1,
                  borderColor: DarkPalette.borderStrong,
                  alignItems: "center",
                  justifyContent: "center",
                  marginBottom: 14,
                }}
              >
                <Ionicons
                  name="school-outline"
                  size={25}
                  color={DarkPalette.textPrimary}
                />
              </View>
              <Text
                style={{
                  fontFamily: "display-bold",
                  fontSize: 19,
                  color: DarkPalette.textPrimary,
                  textAlign: "center",
                }}
              >
                Start Tracking Your Classes
              </Text>
              <Text
                style={{
                  fontFamily: "sans-regular",
                  fontSize: 13.5,
                  lineHeight: 19,
                  color: DarkPalette.textSecondary,
                  textAlign: "center",
                  marginTop: 6,
                  marginBottom: 18,
                }}
              >
                Add subjects, set class days, log attendance on the calendar, and add quiz or exam reminders.
              </Text>
              <Pressable
                onPress={openCreateModal}
                style={{
                  flexDirection: "row",
                  alignItems: "center",
                  gap: 6,
                  paddingHorizontal: 20,
                  paddingVertical: 12,
                  borderRadius: 13,
                  backgroundColor: DarkPalette.accentSolid,
                }}
              >
                <Ionicons
                  name="add"
                  size={18}
                  color={DarkPalette.accentSolidText}
                />
                <Text
                  style={{
                    fontFamily: "sans-bold",
                    fontSize: 14,
                    color: DarkPalette.accentSolidText,
                  }}
                >
                  Add First Subject
                </Text>
              </Pressable>
            </View>
          )
        }
      />

      <SubjectFormModal
        visible={formVisible}
        mode={editingSubject ? "edit" : "create"}
        initialValues={
          editingSubject
            ? {
                name: editingSubject.name,
                targetPercentage: editingSubject.targetPercentage,
                classDays: editingSubject.classDays,
                present: editingSubject.present,
                absent: editingSubject.absent,
              }
            : undefined
        }
        onClose={() => {
          setFormVisible(false);
          setEditingSubject(null);
        }}
        onSubmit={handleSubmitForm}
      />

      <EventFormModal
        visible={eventModalVisible}
        mode={editingEvent ? "edit" : "create"}
        subjects={subjects}
        initialValues={
          editingEvent
            ? {
                subjectId: eventSubjectId,
                title: editingEvent.title,
                dateKey: editingEvent.dateKey,
                time: editingEvent.time,
                note: editingEvent.note,
              }
            : { subjectId: eventSubjectId }
        }
        onClose={() => {
          setEventModalVisible(false);
          setEditingEvent(null);
        }}
        onSubmit={handleSubmitEvent}
        onDelete={
          editingEvent && eventSubjectId
            ? () => deleteSubjectEvent(eventSubjectId, editingEvent.id)
            : undefined
        }
      />

      <ConfirmDeleteModal
        visible={deleteTarget !== null}
        subjectName={deleteTarget?.name ?? ""}
        onCancel={() => setDeleteTarget(null)}
        onConfirm={() => {
          if (deleteTarget) {
            deleteSubject(deleteTarget.id);
            if (expandedId === deleteTarget.id) setExpandedId(null);
          }
          setDeleteTarget(null);
        }}
      />
    </View>
  );
}
