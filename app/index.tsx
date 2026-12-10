import React, { useMemo, useState } from "react";
import { FlatList, Pressable, Text, View } from "react-native";
import { useRouter } from "expo-router";
import { Ionicons } from "@expo/vector-icons";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import ConfirmDeleteModal from "@/components/ConfirmDeleteModal";
import Subject from "@/components/Subject";
import SubjectFormModal, { SubjectFormValues } from "@/components/SubjectFormModal";
import { SubjectItem } from "@/constants/subjectData";
import { DarkPalette } from "@/constants/theme";
import { useSubjects } from "@/context/SubjectContext";
import {
  formatReadableDate,
  getAttendanceStats,
  toDateKey,
} from "@/utils/attendance";
import { triggerLightHaptic } from "@/utils/haptics";

export default function AttendanceScreen() {
  const router = useRouter();
  const insets = useSafeAreaInsets();
  const {
    subjects,
    addSubject,
    editSubject,
    logAttendance,
    decrementAttendance,
    deleteSubject,
  } = useSubjects();

  const [expandedId, setExpandedId] = useState<string | null>(null);
  const [formVisible, setFormVisible] = useState(false);
  const [editingSubject, setEditingSubject] = useState<SubjectItem | null>(null);
  const [deleteTarget, setDeleteTarget] = useState<SubjectItem | null>(null);

  const todayKey = toDateKey();
  const todayLabel = formatReadableDate(todayKey, false);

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

  const handleSubmitForm = (values: SubjectFormValues) => {
    if (editingSubject) {
      editSubject(editingSubject.id, {
        name: values.name,
        color: values.color,
        targetPercentage: values.targetPercentage,
        present: values.present,
        absent: values.absent,
      });
    } else {
      addSubject(values.name, {
        color: values.color,
        targetPercentage: values.targetPercentage,
        initialPresent: values.present,
        initialAbsent: values.absent,
      });
    }
  };

  const renderHeader = () => (
    <View style={{ paddingHorizontal: 20, paddingBottom: 14 }}>
      {/* Top Bar */}
      <View
        style={{
          flexDirection: "row",
          alignItems: "center",
          justifyContent: "space-between",
          marginBottom: 18,
        }}
      >
        <View>
          <Text
            style={{
              fontFamily: "display-bold",
              fontSize: 30,
              color: DarkPalette.textPrimary,
              letterSpacing: -0.5,
            }}
          >
            Attendance
          </Text>
          <Text
            style={{
              fontFamily: "sans-medium",
              fontSize: 13.5,
              color: DarkPalette.textSecondary,
              marginTop: 2,
            }}
          >
            {todayLabel} · Personal Tracker
          </Text>
        </View>

        <Pressable
          onPress={openCreateModal}
          style={({ pressed }) => ({
            flexDirection: "row",
            alignItems: "center",
            gap: 6,
            paddingHorizontal: 15,
            paddingVertical: 11,
            borderRadius: 16,
            backgroundColor: pressed ? "#4F46E5" : DarkPalette.accentSolid,
            shadowColor: DarkPalette.accentSolid,
            shadowOffset: { width: 0, height: 6 },
            shadowOpacity: 0.35,
            shadowRadius: 12,
            elevation: 6,
          })}
        >
          <Ionicons name="add" size={19} color="#FFFFFF" />
          <Text
            style={{
              fontFamily: "sans-bold",
              fontSize: 14,
              color: "#FFFFFF",
            }}
          >
            Subject
          </Text>
        </Pressable>
      </View>

      {/* Overall Summary Hero Card */}
      {subjects.length > 0 && (
        <View
          style={{
            backgroundColor: DarkPalette.surface,
            borderRadius: 24,
            borderWidth: 1,
            borderColor: DarkPalette.borderStrong,
            padding: 18,
            shadowColor: "#000000",
            shadowOffset: { width: 0, height: 10 },
            shadowOpacity: 0.35,
            shadowRadius: 18,
            elevation: 8,
          }}
        >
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
                  fontFamily: "sans-semibold",
                  fontSize: 12,
                  color: DarkPalette.textSecondary,
                  textTransform: "uppercase",
                  letterSpacing: 0.8,
                }}
              >
                Overall Attendance
              </Text>
              <Text
                style={{
                  fontFamily: "mono-bold",
                  fontSize: 36,
                  color: overview.overallStats.isSafe
                    ? DarkPalette.presentBright
                    : DarkPalette.absentBright,
                  marginTop: 4,
                }}
              >
                {overview.overallStats.percentageLabel}
              </Text>
            </View>

            <Pressable
              onPress={() => router.push("/calendar")}
              style={{
                flexDirection: "row",
                alignItems: "center",
                gap: 6,
                paddingHorizontal: 12,
                paddingVertical: 9,
                borderRadius: 14,
                backgroundColor: DarkPalette.surfaceElevated,
                borderWidth: 1,
                borderColor: DarkPalette.border,
              }}
            >
              <Ionicons name="calendar" size={16} color="#A5B4FC" />
              <Text
                style={{
                  fontFamily: "sans-semibold",
                  fontSize: 12.5,
                  color: DarkPalette.textPrimary,
                }}
              >
                Calendar
              </Text>
            </Pressable>
          </View>

          {/* Progress Bar */}
          <View
            style={{
              marginTop: 14,
              height: 8,
              borderRadius: 999,
              backgroundColor: "#1B2234",
              overflow: "hidden",
            }}
          >
            <View
              style={{
                height: "100%",
                width: `${Math.min(100, Math.max(0, overview.overallStats.percentage))}%`,
                borderRadius: 999,
                backgroundColor: overview.overallStats.isSafe
                  ? DarkPalette.present
                  : DarkPalette.absent,
              }}
            />
          </View>

          {/* Three Metric Pills */}
          <View style={{ flexDirection: "row", gap: 10, marginTop: 16 }}>
            <View
              style={{
                flex: 1,
                backgroundColor: DarkPalette.surfaceElevated,
                borderRadius: 14,
                paddingVertical: 10,
                paddingHorizontal: 12,
                borderWidth: 1,
                borderColor: DarkPalette.border,
              }}
            >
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
                  fontSize: 17,
                  color: DarkPalette.presentBright,
                  marginTop: 2,
                }}
              >
                {overview.totalPresent}
              </Text>
            </View>

            <View
              style={{
                flex: 1,
                backgroundColor: DarkPalette.surfaceElevated,
                borderRadius: 14,
                paddingVertical: 10,
                paddingHorizontal: 12,
                borderWidth: 1,
                borderColor: DarkPalette.border,
              }}
            >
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
                  fontSize: 17,
                  color: DarkPalette.absentBright,
                  marginTop: 2,
                }}
              >
                {overview.totalAbsent}
              </Text>
            </View>

            <View
              style={{
                flex: 1,
                backgroundColor: DarkPalette.surfaceElevated,
                borderRadius: 14,
                paddingVertical: 10,
                paddingHorizontal: 12,
                borderWidth: 1,
                borderColor: DarkPalette.border,
              }}
            >
              <Text
                style={{
                  fontFamily: "sans-medium",
                  fontSize: 11,
                  color: DarkPalette.textSecondary,
                }}
              >
                On Target
              </Text>
              <Text
                style={{
                  fontFamily: "mono-bold",
                  fontSize: 17,
                  color: "#A5B4FC",
                  marginTop: 2,
                }}
              >
                {overview.safeSubjects}/{subjects.length}
              </Text>
            </View>
          </View>
        </View>
      )}
    </View>
  );

  return (
    <View
      style={{
        flex: 1,
        backgroundColor: DarkPalette.bg,
        paddingTop: Math.max(insets.top, 14) + 8,
      }}
    >
      <FlatList
        data={subjects}
        keyExtractor={(item) => item.id}
        ListHeaderComponent={renderHeader}
        showsVerticalScrollIndicator={false}
        contentContainerStyle={{
          paddingBottom: Math.max(insets.bottom, 16) + 108,
          flexGrow: 1,
        }}
        ItemSeparatorComponent={() => <View style={{ height: 12 }} />}
        renderItem={({ item }) => (
          <View style={{ paddingHorizontal: 20 }}>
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
          <View
            style={{
              marginHorizontal: 20,
              marginTop: 12,
              backgroundColor: DarkPalette.surface,
              borderRadius: 24,
              borderWidth: 1,
              borderColor: DarkPalette.borderStrong,
              padding: 28,
              alignItems: "center",
            }}
          >
            <View
              style={{
                width: 60,
                height: 60,
                borderRadius: 20,
                backgroundColor: DarkPalette.accentSoft,
                borderWidth: 1,
                borderColor: DarkPalette.accentBorder,
                alignItems: "center",
                justifyContent: "center",
                marginBottom: 16,
              }}
            >
              <Ionicons name="school-outline" size={28} color="#A5B4FC" />
            </View>
            <Text
              style={{
                fontFamily: "display-bold",
                fontSize: 21,
                color: DarkPalette.textPrimary,
                textAlign: "center",
              }}
            >
              Start Tracking Your Classes
            </Text>
            <Text
              style={{
                fontFamily: "sans-regular",
                fontSize: 14,
                lineHeight: 20,
                color: DarkPalette.textSecondary,
                textAlign: "center",
                marginTop: 8,
                marginBottom: 22,
              }}
            >
              Add your subjects to log daily attendance, view green and red calendar streaks, and track exam scores locally on your device.
            </Text>
            <Pressable
              onPress={openCreateModal}
              style={{
                flexDirection: "row",
                alignItems: "center",
                gap: 8,
                paddingHorizontal: 22,
                paddingVertical: 14,
                borderRadius: 16,
                backgroundColor: DarkPalette.accentSolid,
              }}
            >
              <Ionicons name="add-circle-outline" size={19} color="#FFFFFF" />
              <Text
                style={{
                  fontFamily: "sans-bold",
                  fontSize: 15,
                  color: "#FFFFFF",
                }}
              >
                Add First Subject
              </Text>
            </Pressable>
          </View>
        }
      />

      <SubjectFormModal
        visible={formVisible}
        mode={editingSubject ? "edit" : "create"}
        initialValues={
          editingSubject
            ? {
                name: editingSubject.name,
                color: editingSubject.color,
                targetPercentage: editingSubject.targetPercentage,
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
