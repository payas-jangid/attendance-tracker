import React from "react";
import { Pressable, Text, View } from "react-native";
import { Ionicons } from "@expo/vector-icons";
import BlurredCenteredModal from "@/components/BlurredCenteredModal";
import { DarkPalette } from "@/constants/theme";
import { Portal } from "@/context/PortalContext";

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
  if (!visible) return null;

  return (
    <Portal name="confirm-delete-modal">
      <BlurredCenteredModal onClose={onCancel} maxWidth={380}>
        <View
          style={{
            width: 44,
            height: 44,
            borderRadius: 14,
            backgroundColor: DarkPalette.absentBg,
            borderWidth: 1,
            borderColor: DarkPalette.absentBorder,
            alignItems: "center",
            justifyContent: "center",
            marginBottom: 14,
          }}
        >
          <Ionicons
            name="trash-outline"
            size={21}
            color={DarkPalette.absentBright}
          />
        </View>

        <Text
          style={{
            fontFamily: "display-bold",
            fontSize: 19,
            color: DarkPalette.textPrimary,
            marginBottom: 8,
          }}
        >
          Delete &ldquo;{subjectName}&rdquo;?
        </Text>
        <Text
          style={{
            fontFamily: "sans-regular",
            fontSize: 13.5,
            lineHeight: 20,
            color: DarkPalette.textSecondary,
            marginBottom: 20,
          }}
        >
          This will remove all logged attendance dates, reminders, and test scores for this subject.
        </Text>

        <View style={{ flexDirection: "row", gap: 10 }}>
          <Pressable
            onPress={onCancel}
            style={{
              flex: 1,
              paddingVertical: 12.5,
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
              paddingVertical: 12.5,
              borderRadius: 13,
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
      </BlurredCenteredModal>
    </Portal>
  );
}
