import React, { useEffect } from "react";
import {
  BackHandler,
  KeyboardAvoidingView,
  Platform,
  Pressable,
  StyleSheet,
  View,
} from "react-native";
import { BlurView } from "expo-blur";
import Animated, {
  useAnimatedStyle,
  useSharedValue,
  withSpring,
  withTiming,
} from "react-native-reanimated";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { DarkPalette } from "@/constants/theme";

interface BlurredCenteredModalProps {
  onClose: () => void;
  maxWidth?: number;
  children: React.ReactNode;
}

export default function BlurredCenteredModal({
  onClose,
  maxWidth = 420,
  children,
}: BlurredCenteredModalProps) {
  const insets = useSafeAreaInsets();
  const opacity = useSharedValue(0);
  const scale = useSharedValue(0.94);

  useEffect(() => {
    opacity.value = withTiming(1, { duration: 160 });
    scale.value = withSpring(1, {
      damping: 20,
      stiffness: 260,
      mass: 0.7,
    });
  }, [opacity, scale]);

  useEffect(() => {
    const subscription = BackHandler.addEventListener(
      "hardwareBackPress",
      () => {
        onClose();
        return true;
      },
    );
    return () => subscription.remove();
  }, [onClose]);

  const backdropStyle = useAnimatedStyle(() => ({
    opacity: opacity.value,
  }));

  const cardStyle = useAnimatedStyle(() => ({
    opacity: opacity.value,
    transform: [{ scale: scale.value }],
  }));

  return (
    <View style={[StyleSheet.absoluteFill, { zIndex: 1000, elevation: 32 }]}>
      {/* Blurred backdrop covering screen + floating tab bar */}
      <Animated.View style={[StyleSheet.absoluteFill, backdropStyle]}>
        <BlurView
          intensity={46}
          tint="dark"
          experimentalBlurMethod="dimezisBlurView"
          blurReductionFactor={3}
          style={StyleSheet.absoluteFill}
        />
        <View
          style={[
            StyleSheet.absoluteFill,
            { backgroundColor: "rgba(5, 7, 12, 0.56)" },
          ]}
        />
      </Animated.View>

      <KeyboardAvoidingView
        behavior={Platform.OS === "ios" ? "padding" : "height"}
        style={{
          flex: 1,
          justifyContent: "center",
          alignItems: "center",
          paddingHorizontal: 18,
          paddingTop: Math.max(insets.top, 16) + 8,
          paddingBottom: Math.max(insets.bottom, 16) + 8,
        }}
      >
        {/* Tap outside card to close */}
        <Pressable style={StyleSheet.absoluteFill} onPress={onClose} />

        {/* Centered Dialog Card */}
        <Animated.View
          style={[
            {
              width: "100%",
              maxWidth,
              maxHeight: "90%",
              backgroundColor: DarkPalette.surface,
              borderRadius: 24,
              borderWidth: 1,
              borderColor: DarkPalette.borderStrong,
              paddingHorizontal: 20,
              paddingVertical: 18,
              shadowColor: "#000000",
              shadowOffset: { width: 0, height: 18 },
              shadowOpacity: 0.55,
              shadowRadius: 28,
              elevation: 20,
            },
            cardStyle,
          ]}
        >
          {children}
        </Animated.View>
      </KeyboardAvoidingView>
    </View>
  );
}
