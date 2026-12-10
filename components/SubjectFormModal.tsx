import React, { useEffect, useState } from "react";
import {
  KeyboardAvoidingView,
  Modal,
  Platform,
  Pressable,
  ScrollView,
  Text,
  TextInput,
  View,
} from "react-native";
import { Ionicons } from "@expo/vector-icons";
import { WeekdayIndex } from "@/constants/subjectData";
import { DarkPalette } from "@/constants/theme";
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

export default function SubjectFormModal({
  visible,
  mode,
  initialValues,
  onClose,
  onSubmit,
}: SubjectFormModalProps) {
  const [name, setName] = useState("");
  const [targetPercentage, setTargetPercentage] = useState(75);
  const [classDays, setClassDays] = useState<WeekdayIndex[]>([]);
  const [presentText, setPresentText] = useState("0");
  const [absentText, setAbsentText] = useState("0");
  const [nameError, setNameError] = useState(false);

  useEffect(() => {
    if (!visible) return;
    setName(initialValues?.name ?? "");
    setTargetPercentage(initialValues?.targetPercentage ?? 75);
    setClassDays(sortWeekdaysMondayFirst(initialValues?.classDays ?? []));
    setPresentText(String(initialValues?.present ?? 0));
    setAbsentText(String(initialValues?.absent ?? 0));
    setNameError(false);
  }, [visible, initialValues]);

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
    <Modal
      animationType="slide"
      transparent
      visible={visible}
      statusBarTranslucent
      navigationBarTranslucent
      onRequestClose={onClose}
    >
      <View
        style={{
          flex: 1,
          backgroundColor: "rgba(3, 5, 10, 0.78)",
          justifyContent: "flex-end",
        }}
      >
        <Pressable style={{ flex: 1 }} onPress={onClose} />
        <KeyboardAvoidingView
          behavior={Platform.OS === "ios" ? "padding" : "height"}
        >
          <View
            style={{
              backgroundColor: DarkPalette.surface,
              borderTopLeftRadius: 26,
              borderTopRightRadius: 26,
              borderTopWidth: 1,
              borderLeftWidth: 1,
              borderRightWidth: 1,
              borderColor: DarkPalette.borderStrong,
              paddingHorizontal: 20,
              paddingTop: 12,
              paddingBottom: Platform.OS === "ios" ? 34 : 22,
              maxHeight: "90%",
            }}
          >
            <View
              style={{
                width: 40,
                height: 4,
                borderRadius: 2,
                backgroundColor: DarkPalette.borderStrong,
                alignSelf: "center",
                marginBottom: 16,
              }}
            />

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
                  fontSize: 21,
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
                  paddingHorizontal: 15,
                  paddingVertical: 13,
                  fontFamily: "sans-medium",
                  fontSize: 15,
                  color: DarkPalette.textPrimary,
                  marginBottom: nameError ? 6 : 18,
                }}
              />
              {nameError && (
                <Text
                  style={{
                    fontFamily: "sans-medium",
                    fontSize: 12,
                    color: DarkPalette.absentBright,
                    marginBottom: 14,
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
                  marginBottom: 10,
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
                  gap: 6,
                  marginBottom: 18,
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
                        paddingVertical: 10,
                        borderRadius: 11,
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
                          fontSize: 12,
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
                  marginBottom: 10,
                  letterSpacing: 0.5,
                  textTransform: "uppercase",
                }}
              >
                Minimum Target
              </Text>
              <View
                style={{
                  flexDirection: "row",
                  gap: 8,
                  marginBottom: 18,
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
                        paddingVertical: 10,
                        borderRadius: 11,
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
                          fontSize: 12.5,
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
                  marginBottom: 10,
                  letterSpacing: 0.5,
                  textTransform: "uppercase",
                }}
              >
                {mode === "create"
                  ? "Starting Counts (Optional)"
                  : "Adjust Total Counts"}
              </Text>
              <View style={{ flexDirection: "row", gap: 10, marginBottom: 22 }}>
                <View
                  style={{
                    flex: 1,
                    backgroundColor: DarkPalette.surfaceElevated,
                    borderRadius: 14,
                    borderWidth: 1,
                    borderColor: DarkPalette.border,
                    padding: 11,
                  }}
                >
                  <Text
                    style={{
                      fontFamily: "sans-semibold",
                      fontSize: 11.5,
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
                        width: 30,
                        height: 30,
                        borderRadius: 9,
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
                        fontSize: 17,
                        color: DarkPalette.textPrimary,
                        textAlign: "center",
                        minWidth: 36,
                      }}
                    />
                    <Pressable
                      onPress={() => adjustCounter(presentText, setPresentText, 1)}
                      style={{
                        width: 30,
                        height: 30,
                        borderRadius: 9,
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
                    borderRadius: 14,
                    borderWidth: 1,
                    borderColor: DarkPalette.border,
                    padding: 11,
                  }}
                >
                  <Text
                    style={{
                      fontFamily: "sans-semibold",
                      fontSize: 11.5,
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
                        width: 30,
                        height: 30,
                        borderRadius: 9,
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
                        fontSize: 17,
                        color: DarkPalette.textPrimary,
                        textAlign: "center",
                        minWidth: 36,
                      }}
                    />
                    <Pressable
                      onPress={() => adjustCounter(absentText, setAbsentText, 1)}
                      style={{
                        width: 30,
                        height: 30,
                        borderRadius: 9,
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
                    fontSize: 14.5,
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
                  paddingVertical: 14,
                  borderRadius: 14,
                  backgroundColor: DarkPalette.accentSolid,
                  alignItems: "center",
                }}
              >
                <Text
                  style={{
                    fontFamily: "sans-bold",
                    fontSize: 14.5,
                    color: DarkPalette.accentSolidText,
                  }}
                >
                  {mode === "create" ? "Add Subject" : "Save Changes"}
                </Text>
              </Pressable>
            </View>
          </View>
        </KeyboardAvoidingView>
      </View>
    </Modal>
  );
}
