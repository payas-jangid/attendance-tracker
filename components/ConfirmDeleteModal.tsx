import React from "react";
import { Modal, Pressable, Text, View } from "react-native";
import { Ionicons } from "@expo/vector-icons";
import { DarkPalette } from "@/constants/theme";

interface ConfirmDeleteModalProps {
  visible: boolean;
  subjectName: string;
  onCancel: () => void;
  onConfirm: () => void;
}

export default function ConfirmDeleteModal({
  visible,
  subjectName,
  onCancel,
  onConfirm,
}: ConfirmDeleteModalProps) {
  return (
    <Modal
      animationType="fade"
      transparent
      visible={visible}
      statusBarTranslucent
      navigationBarTranslucent
      onRequestClose={onCancel}
    >
      <View
        style={{
          flex: 1,
          backgroundColor: "rgba(3, 5, 10, 0.80)",
          justifyContent: "center",
          alignItems: "center",
          paddingHorizontal: 24,
        }}
      >
        <View
          style={{
            width: "100%",
            maxWidth: 380,
            backgroundColor: DarkPalette.surface,
            borderRadius: 24,
            borderWidth: 1,
            borderColor: DarkPalette.borderStrong,
            padding: 22,
          }}
        >
          <View
            style={{
              width: 46,
              height: 46,
              borderRadius: 15,
              backgroundColor: DarkPalette.absentBg,
              borderWidth: 1,
              borderColor: DarkPalette.absentBorder,
              alignItems: "center",
              justifyContent: "center",
              marginBottom: 16,
            }}
          >
            <Ionicons name="trash-outline" size={22} color={DarkPalette.absentBright} />
          </View>

          <Text
            style={{
              fontFamily: "display-bold",
              fontSize: 20,
              color: DarkPalette.textPrimary,
              marginBottom: 8,
            }}
          >
            Delete &ldquo;{subjectName}&rdquo;?
          </Text>
          <Text
            style={{
              fontFamily: "sans-regular",
              fontSize: 14,
              lineHeight: 20,
              color: DarkPalette.textSecondary,
              marginBottom: 22,
            }}
          >
            This will remove all logged attendance dates and test scores for this subject.
          </Text>

          <View style={{ flexDirection: "row", gap: 12 }}>
            <Pressable
              onPress={onCancel}
              style={{
                flex: 1,
                paddingVertical: 13,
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
                  fontSize: 14,
                  color: DarkPalette.textPrimary,
                }}
              >
                Keep
              </Text>
            </Pressable>
            <Pressable
              onPress={onConfirm}
              style={{
                flex: 1,
                paddingVertical: 13,
                borderRadius: 14,
                backgroundColor: DarkPalette.absent,
                alignItems: "center",
              }}
            >
              <Text
                style={{
                  fontFamily: "sans-bold",
                  fontSize: 14,
                  color: "#FFFFFF",
                }}
              >
                Delete
              </Text>
            </Pressable>
          </View>
        </View>
      </View>
    </Modal>
  );
}
