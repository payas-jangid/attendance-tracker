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
import { DarkPalette, SUBJECT_COLORS } from "@/constants/theme";
import { triggerLightHaptic, triggerSelectionHaptic } from "@/utils/haptics";

const TARGET_PRESETS = [70, 75, 80, 85, 90] as const;

export interface SubjectFormValues {
  name: string;
  color: string;
  targetPercentage: number;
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
  const [color, setColor] = useState<string>(SUBJECT_COLORS[0]);
  const [targetPercentage, setTargetPercentage] = useState(75);
  const [presentText, setPresentText] = useState("0");
  const [absentText, setAbsentText] = useState("0");
  const [nameError, setNameError] = useState(false);

  useEffect(() => {
    if (!visible) return;
    setName(initialValues?.name ?? "");
    setColor(initialValues?.color ?? SUBJECT_COLORS[0]);
    setTargetPercentage(initialValues?.targetPercentage ?? 75);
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

  const handleSave = () => {
    const trimmed = name.trim();
    if (!trimmed) {
      setNameError(true);
      return;
    }
    triggerLightHaptic();
    onSubmit({
      name: trimmed,
      color,
      targetPercentage,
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
              borderTopLeftRadius: 28,
              borderTopRightRadius: 28,
              borderTopWidth: 1,
              borderLeftWidth: 1,
              borderRightWidth: 1,
              borderColor: DarkPalette.borderStrong,
              paddingHorizontal: 22,
              paddingTop: 12,
              paddingBottom: Platform.OS === "ios" ? 34 : 24,
              maxHeight: "90%",
            }}
          >
            {/* Drag Handle */}
            <View
              style={{
                width: 42,
                height: 4,
                borderRadius: 2,
                backgroundColor: DarkPalette.borderStrong,
                alignSelf: "center",
                marginBottom: 18,
              }}
            />

            <View
              style={{
                flexDirection: "row",
                alignItems: "center",
                justifyContent: "space-between",
                marginBottom: 18,
              }}
            >
              <Text
                style={{
                  fontFamily: "display-bold",
                  fontSize: 22,
                  color: DarkPalette.textPrimary,
                }}
              >
                {mode === "create" ? "New Subject" : "Edit Subject"}
              </Text>
              <Pressable
                onPress={onClose}
                style={{
                  width: 34,
                  height: 34,
                  borderRadius: 17,
                  backgroundColor: DarkPalette.surfaceElevated,
                  alignItems: "center",
                  justifyContent: "center",
                }}
              >
                <Ionicons name="close" size={18} color={DarkPalette.textSecondary} />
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
                  fontSize: 12,
                  color: DarkPalette.textSecondary,
                  marginBottom: 8,
                  letterSpacing: 0.4,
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
                  borderColor: nameError ? DarkPalette.absent : DarkPalette.borderStrong,
                  paddingHorizontal: 16,
                  paddingVertical: 14,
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

              {/* Accent Color */}
              <Text
                style={{
                  fontFamily: "sans-semibold",
                  fontSize: 12,
                  color: DarkPalette.textSecondary,
                  marginBottom: 10,
                  letterSpacing: 0.4,
                  textTransform: "uppercase",
                }}
              >
                Card Accent Color
              </Text>
              <View
                style={{
                  flexDirection: "row",
                  justifyContent: "space-between",
                  marginBottom: 20,
                }}
              >
                {SUBJECT_COLORS.map((swatch) => {
                  const selected = color === swatch;
                  return (
                    <Pressable
                      key={swatch}
                      onPress={() => {
                        triggerSelectionHaptic();
                        setColor(swatch);
                      }}
                      style={{
                        width: 34,
                        height: 34,
                        borderRadius: 17,
                        backgroundColor: swatch,
                        alignItems: "center",
                        justifyContent: "center",
                        borderWidth: selected ? 2.5 : 0,
                        borderColor: "#FFFFFF",
                        opacity: selected ? 1 : 0.72,
                      }}
                    >
                      {selected && (
                        <Ionicons name="checkmark" size={16} color="#090B10" />
                      )}
                    </Pressable>
                  );
                })}
              </View>

              {/* Target Percentage */}
              <Text
                style={{
                  fontFamily: "sans-semibold",
                  fontSize: 12,
                  color: DarkPalette.textSecondary,
                  marginBottom: 10,
                  letterSpacing: 0.4,
                  textTransform: "uppercase",
                }}
              >
                Minimum Attendance Target
              </Text>
              <View
                style={{
                  flexDirection: "row",
                  gap: 8,
                  marginBottom: 20,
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
                        borderRadius: 12,
                        alignItems: "center",
                        backgroundColor: active
                          ? DarkPalette.accentSoft
                          : DarkPalette.surfaceElevated,
                        borderWidth: 1,
                        borderColor: active
                          ? DarkPalette.accentBorder
                          : DarkPalette.border,
                      }}
                    >
                      <Text
                        style={{
                          fontFamily: "mono-bold",
                          fontSize: 13,
                          color: active ? "#A5B4FC" : DarkPalette.textSecondary,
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
                  fontSize: 12,
                  color: DarkPalette.textSecondary,
                  marginBottom: 10,
                  letterSpacing: 0.4,
                  textTransform: "uppercase",
                }}
              >
                {mode === "create"
                  ? "Starting Counts (Optional)"
                  : "Adjust Total Counts"}
              </Text>
              <View style={{ flexDirection: "row", gap: 12, marginBottom: 24 }}>
                {/* Present Stepper */}
                <View
                  style={{
                    flex: 1,
                    backgroundColor: DarkPalette.surfaceElevated,
                    borderRadius: 14,
                    borderWidth: 1,
                    borderColor: DarkPalette.border,
                    padding: 12,
                  }}
                >
                  <Text
                    style={{
                      fontFamily: "sans-semibold",
                      fontSize: 12,
                      color: DarkPalette.presentBright,
                      marginBottom: 8,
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
                        width: 32,
                        height: 32,
                        borderRadius: 10,
                        backgroundColor: DarkPalette.surface,
                        alignItems: "center",
                        justifyContent: "center",
                      }}
                    >
                      <Ionicons name="remove" size={16} color={DarkPalette.textPrimary} />
                    </Pressable>
                    <TextInput
                      value={presentText}
                      onChangeText={(v) => setPresentText(v.replace(/[^0-9]/g, ""))}
                      keyboardType="number-pad"
                      style={{
                        fontFamily: "mono-bold",
                        fontSize: 18,
                        color: DarkPalette.textPrimary,
                        textAlign: "center",
                        minWidth: 40,
                      }}
                    />
                    <Pressable
                      onPress={() => adjustCounter(presentText, setPresentText, 1)}
                      style={{
                        width: 32,
                        height: 32,
                        borderRadius: 10,
                        backgroundColor: DarkPalette.presentBg,
                        alignItems: "center",
                        justifyContent: "center",
                      }}
                    >
                      <Ionicons name="add" size={16} color={DarkPalette.presentBright} />
                    </Pressable>
                  </View>
                </View>

                {/* Absent Stepper */}
                <View
                  style={{
                    flex: 1,
                    backgroundColor: DarkPalette.surfaceElevated,
                    borderRadius: 14,
                    borderWidth: 1,
                    borderColor: DarkPalette.border,
                    padding: 12,
                  }}
                >
                  <Text
                    style={{
                      fontFamily: "sans-semibold",
                      fontSize: 12,
                      color: DarkPalette.absentBright,
                      marginBottom: 8,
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
                        width: 32,
                        height: 32,
                        borderRadius: 10,
                        backgroundColor: DarkPalette.surface,
                        alignItems: "center",
                        justifyContent: "center",
                      }}
                    >
                      <Ionicons name="remove" size={16} color={DarkPalette.textPrimary} />
                    </Pressable>
                    <TextInput
                      value={absentText}
                      onChangeText={(v) => setAbsentText(v.replace(/[^0-9]/g, ""))}
                      keyboardType="number-pad"
                      style={{
                        fontFamily: "mono-bold",
                        fontSize: 18,
                        color: DarkPalette.textPrimary,
                        textAlign: "center",
                        minWidth: 40,
                      }}
                    />
                    <Pressable
                      onPress={() => adjustCounter(absentText, setAbsentText, 1)}
                      style={{
                        width: 32,
                        height: 32,
                        borderRadius: 10,
                        backgroundColor: DarkPalette.absentBg,
                        alignItems: "center",
                        justifyContent: "center",
                      }}
                    >
                      <Ionicons name="add" size={16} color={DarkPalette.absentBright} />
                    </Pressable>
                  </View>
                </View>
              </View>
            </ScrollView>

            {/* Footer Actions */}
            <View style={{ flexDirection: "row", gap: 12 }}>
              <Pressable
                onPress={onClose}
                style={{
                  flex: 1,
                  paddingVertical: 15,
                  borderRadius: 16,
                  backgroundColor: DarkPalette.surfaceElevated,
                  borderWidth: 1,
                  borderColor: DarkPalette.border,
                  alignItems: "center",
                }}
              >
                <Text
                  style={{
                    fontFamily: "sans-semibold",
                    fontSize: 15,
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
                  paddingVertical: 15,
                  borderRadius: 16,
                  backgroundColor: DarkPalette.accentSolid,
                  alignItems: "center",
                }}
              >
                <Text
                  style={{
                    fontFamily: "sans-bold",
                    fontSize: 15,
                    color: "#FFFFFF",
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
