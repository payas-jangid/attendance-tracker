import React, { useEffect, useState } from "react";
import {
  Pressable,
  ScrollView,
  Text,
  TextInput,
  View,
} from "react-native";
import { Ionicons } from "@expo/vector-icons";
import BlurredCenteredModal from "@/components/BlurredCenteredModal";
import { WeekdayIndex } from "@/constants/subjectData";
import { DarkPalette } from "@/constants/theme";
import { Portal } from "@/context/PortalContext";
import { sortWeekdaysMondayFirst, WEEKDAY_OPTIONS } from "@/utils/attendance";
import { triggerLightHaptic, triggerSelectionHaptic } from "@/utils/haptics";

const TARGET_PRESETS = [70, 75, 80, 85, 90] as const;

export interface SubjectFormValues {
  name: string;
  targetPercentage: number;
  classDays: WeekdayIndex[];
  present: number;
  absent: number;
}

interface SubjectFormModalProps {
  visible: boolean;
  mode: "create" | "edit";
  initialValues?: Partial<SubjectFormValues>;
  onClose: () => void;
  onSubmit: (values: SubjectFormValues) => void;
}

function SubjectFormBody({
  mode,
  initialValues,
  onClose,
  onSubmit,
}: Omit<SubjectFormModalProps, "visible">) {
  const [name, setName] = useState(initialValues?.name ?? "");
  const [targetPercentage, setTargetPercentage] = useState(
    initialValues?.targetPercentage ?? 75,
  );
  const [classDays, setClassDays] = useState<WeekdayIndex[]>(
    sortWeekdaysMondayFirst(initialValues?.classDays ?? []),
  );
  const [presentText, setPresentText] = useState(
    String(initialValues?.present ?? 0),
  );
  const [absentText, setAbsentText] = useState(
    String(initialValues?.absent ?? 0),
  );
  const [nameError, setNameError] = useState(false);

  useEffect(() => {
    setName(initialValues?.name ?? "");
    setTargetPercentage(initialValues?.targetPercentage ?? 75);
    setClassDays(sortWeekdaysMondayFirst(initialValues?.classDays ?? []));
    setPresentText(String(initialValues?.present ?? 0));
    setAbsentText(String(initialValues?.absent ?? 0));
    setNameError(false);
  }, [initialValues]);

  const parseNonNegInt = (val: string) => {
    const num = parseInt(val.replace(/[^0-9]/g, ""), 10);
    return Number.isFinite(num) ? Math.max(0, num) : 0;
  };

  const adjustCounter = (
    current: string,
    setter: (v: string) => void,
    delta: number,
  ) => {
    triggerSelectionHaptic();
    const next = Math.max(0, parseNonNegInt(current) + delta);
    setter(String(next));
  };

  const toggleDay = (day: WeekdayIndex) => {
    triggerSelectionHaptic();
    setClassDays((prev) => {
      if (prev.includes(day)) {
        return prev.filter((d) => d !== day);
      }
      return sortWeekdaysMondayFirst([...prev, day]);
    });
  };

  const toggleWeekdaysPreset = () => {
    triggerSelectionHaptic();
    const weekdays: WeekdayIndex[] = [1, 2, 3, 4, 5];
    const isAlreadyWeekdays =
      classDays.length === 5 && weekdays.every((d) => classDays.includes(d));
    setClassDays(isAlreadyWeekdays ? [] : weekdays);
  };

  const handleSave = () => {
    const trimmed = name.trim();
    if (!trimmed) {
      setNameError(true);
      return;
    }
    triggerLightHaptic();
    onSubmit({
      name: trimmed,
      targetPercentage,
      classDays,
      present: parseNonNegInt(presentText),
      absent: parseNonNegInt(absentText),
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
          marginBottom: 16,
        }}
      >
        <Text
          style={{
            fontFamily: "display-bold",
            fontSize: 20,
            color: DarkPalette.textPrimary,
          }}
        >
          {mode === "create" ? "New Subject" : "Edit Subject"}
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
        {/* Subject Name */}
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
          Subject Name
        </Text>
        <TextInput
          value={name}
          onChangeText={(t) => {
            setName(t);
            if (nameError && t.trim()) setNameError(false);
          }}
          placeholder="e.g. Data Structures, Operating Systems..."
          placeholderTextColor={DarkPalette.textMuted}
          autoFocus={mode === "create"}
          style={{
            backgroundColor: DarkPalette.surfaceElevated,
            borderRadius: 14,
            borderWidth: 1,
            borderColor: nameError
              ? DarkPalette.absent
              : DarkPalette.borderStrong,
            paddingHorizontal: 14,
            paddingVertical: 12,
            fontFamily: "sans-medium",
            fontSize: 14.5,
            color: DarkPalette.textPrimary,
            marginBottom: nameError ? 6 : 16,
          }}
        />
        {nameError && (
          <Text
            style={{
              fontFamily: "sans-medium",
              fontSize: 12,
              color: DarkPalette.absentBright,
              marginBottom: 12,
            }}
          >
            Please enter a subject name
          </Text>
        )}

        {/* Class Days */}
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
            Class Days
          </Text>
          <Pressable onPress={toggleWeekdaysPreset}>
            <Text
              style={{
                fontFamily: "sans-semibold",
                fontSize: 12,
                color: DarkPalette.textSecondary,
              }}
            >
              Mon–Fri
            </Text>
          </Pressable>
        </View>

        <View
          style={{
            flexDirection: "row",
            gap: 5,
            marginBottom: 16,
          }}
        >
          {WEEKDAY_OPTIONS.map((opt) => {
            const selected = classDays.includes(opt.value);
            return (
              <Pressable
                key={opt.value}
                onPress={() => toggleDay(opt.value)}
                style={{
                  flex: 1,
                  paddingVertical: 9,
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
                    fontFamily: "sans-bold",
                    fontSize: 11,
                    color: selected
                      ? DarkPalette.accentSolidText
                      : DarkPalette.textSecondary,
                  }}
                >
                  {opt.short}
                </Text>
              </Pressable>
            );
          })}
        </View>

        {/* Target Percentage */}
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
          Minimum Target
        </Text>
        <View
          style={{
            flexDirection: "row",
            gap: 7,
            marginBottom: 16,
          }}
        >
          {TARGET_PRESETS.map((preset) => {
            const active = targetPercentage === preset;
            return (
              <Pressable
                key={preset}
                onPress={() => {
                  triggerSelectionHaptic();
                  setTargetPercentage(preset);
                }}
                style={{
                  flex: 1,
                  paddingVertical: 9,
                  borderRadius: 10,
                  alignItems: "center",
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
                    fontFamily: "mono-bold",
                    fontSize: 12,
                    color: active
                      ? DarkPalette.accentSolidText
                      : DarkPalette.textSecondary,
                  }}
                >
                  {preset}%
                </Text>
              </Pressable>
            );
          })}
        </View>

        {/* Present / Absent Counts */}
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
          {mode === "create"
            ? "Starting Counts (Optional)"
            : "Adjust Total Counts"}
        </Text>
        <View style={{ flexDirection: "row", gap: 10, marginBottom: 18 }}>
          <View
            style={{
              flex: 1,
              backgroundColor: DarkPalette.surfaceElevated,
              borderRadius: 13,
              borderWidth: 1,
              borderColor: DarkPalette.border,
              padding: 10,
            }}
          >
            <Text
              style={{
                fontFamily: "sans-semibold",
                fontSize: 11,
                color: DarkPalette.presentBright,
                marginBottom: 6,
              }}
            >
              Present
            </Text>
            <View
              style={{
                flexDirection: "row",
                alignItems: "center",
                justifyContent: "space-between",
              }}
            >
              <Pressable
                onPress={() => adjustCounter(presentText, setPresentText, -1)}
                style={{
                  width: 28,
                  height: 28,
                  borderRadius: 8,
                  backgroundColor: DarkPalette.surface,
                  alignItems: "center",
                  justifyContent: "center",
                }}
              >
                <Ionicons
                  name="remove"
                  size={15}
                  color={DarkPalette.textPrimary}
                />
              </Pressable>
              <TextInput
                value={presentText}
                onChangeText={(v) => setPresentText(v.replace(/[^0-9]/g, ""))}
                keyboardType="number-pad"
                style={{
                  fontFamily: "mono-bold",
                  fontSize: 16,
                  color: DarkPalette.textPrimary,
                  textAlign: "center",
                  minWidth: 32,
                }}
              />
              <Pressable
                onPress={() => adjustCounter(presentText, setPresentText, 1)}
                style={{
                  width: 28,
                  height: 28,
                  borderRadius: 8,
                  backgroundColor: DarkPalette.presentBg,
                  alignItems: "center",
                  justifyContent: "center",
                }}
              >
                <Ionicons
                  name="add"
                  size={15}
                  color={DarkPalette.presentBright}
                />
              </Pressable>
            </View>
          </View>

          <View
            style={{
              flex: 1,
              backgroundColor: DarkPalette.surfaceElevated,
              borderRadius: 13,
              borderWidth: 1,
              borderColor: DarkPalette.border,
              padding: 10,
            }}
          >
            <Text
              style={{
                fontFamily: "sans-semibold",
                fontSize: 11,
                color: DarkPalette.absentBright,
                marginBottom: 6,
              }}
            >
              Absent
            </Text>
            <View
              style={{
                flexDirection: "row",
                alignItems: "center",
                justifyContent: "space-between",
              }}
            >
              <Pressable
                onPress={() => adjustCounter(absentText, setAbsentText, -1)}
                style={{
                  width: 28,
                  height: 28,
                  borderRadius: 8,
                  backgroundColor: DarkPalette.surface,
                  alignItems: "center",
                  justifyContent: "center",
                }}
              >
                <Ionicons
                  name="remove"
                  size={15}
                  color={DarkPalette.textPrimary}
                />
              </Pressable>
              <TextInput
                value={absentText}
                onChangeText={(v) => setAbsentText(v.replace(/[^0-9]/g, ""))}
                keyboardType="number-pad"
                style={{
                  fontFamily: "mono-bold",
                  fontSize: 16,
                  color: DarkPalette.textPrimary,
                  textAlign: "center",
                  minWidth: 32,
                }}
              />
              <Pressable
                onPress={() => adjustCounter(absentText, setAbsentText, 1)}
                style={{
                  width: 28,
                  height: 28,
                  borderRadius: 8,
                  backgroundColor: DarkPalette.absentBg,
                  alignItems: "center",
                  justifyContent: "center",
                }}
              >
                <Ionicons
                  name="add"
                  size={15}
                  color={DarkPalette.absentBright}
                />
              </Pressable>
            </View>
          </View>
        </View>
      </ScrollView>

      {/* Footer Actions */}
      <View style={{ flexDirection: "row", gap: 10 }}>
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
            {mode === "create" ? "Add Subject" : "Save Changes"}
          </Text>
        </Pressable>
      </View>
    </>
  );
}

export default function SubjectFormModal({
  visible,
  mode,
  initialValues,
  onClose,
  onSubmit,
}: SubjectFormModalProps) {
  if (!visible) return null;

  return (
    <Portal name="subject-form-modal">
      <BlurredCenteredModal onClose={onClose}>
        <SubjectFormBody
          mode={mode}
          initialValues={initialValues}
          onClose={onClose}
          onSubmit={onSubmit}
        />
      </BlurredCenteredModal>
    </Portal>
  );
}
