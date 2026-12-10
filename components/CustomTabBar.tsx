import React, { useEffect, useState } from "react";
import { Keyboard, LayoutChangeEvent, Platform, Pressable, Text, View } from "react-native";
import { BottomTabBarProps } from "@react-navigation/bottom-tabs";
import { Ionicons } from "@expo/vector-icons";
import Animated, {
  useAnimatedStyle,
  useSharedValue,
  withSpring,
} from "react-native-reanimated";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { DarkPalette } from "@/constants/theme";
import { triggerSelectionHaptic } from "@/utils/haptics";

type IconName = React.ComponentProps<typeof Ionicons>["name"];

function getTabIcon(routeName: string, focused: boolean): IconName {
  switch (routeName) {
    case "index":
      return focused ? "layers" : "layers-outline";
    case "calendar":
      return focused ? "calendar" : "calendar-outline";
    case "TestScores":
      return focused ? "trophy" : "trophy-outline";
    default:
      return focused ? "ellipse" : "ellipse-outline";
  }
}

function getTabLabel(routeName: string, fallbackTitle?: string): string {
  switch (routeName) {
    case "index":
      return "Attendance";
    case "calendar":
      return "Calendar";
    case "TestScores":
      return "Scores";
    default:
      return fallbackTitle ?? routeName;
  }
}

const BAR_HORIZONTAL_PADDING = 6;

export default function CustomTabBar({
  state,
  descriptors,
  navigation,
}: BottomTabBarProps) {
  const insets = useSafeAreaInsets();
  const [barWidth, setBarWidth] = useState(0);
  const [keyboardVisible, setKeyboardVisible] = useState(false);

  const activeIndex = state.index;
  const routeCount = state.routes.length;
  const slotWidth =
    barWidth > 0 && routeCount > 0
      ? (barWidth - BAR_HORIZONTAL_PADDING * 2) / routeCount
      : 0;

  const indicatorX = useSharedValue(0);

  useEffect(() => {
    if (slotWidth > 0) {
      indicatorX.value = withSpring(activeIndex * slotWidth, {
        damping: 18,
        stiffness: 220,
        mass: 0.7,
      });
    }
  }, [activeIndex, slotWidth, indicatorX]);

  useEffect(() => {
    const showEvent = Platform.OS === "ios" ? "keyboardWillShow" : "keyboardDidShow";
    const hideEvent = Platform.OS === "ios" ? "keyboardWillHide" : "keyboardDidHide";

    const showSub = Keyboard.addListener(showEvent, () => setKeyboardVisible(true));
    const hideSub = Keyboard.addListener(hideEvent, () => setKeyboardVisible(false));
    return () => {
      showSub.remove();
      hideSub.remove();
    };
  }, []);

  const indicatorStyle = useAnimatedStyle(() => ({
    transform: [{ translateX: indicatorX.value }],
  }));

  if (keyboardVisible) {
    return null;
  }

  const handleLayout = (event: LayoutChangeEvent) => {
    setBarWidth(event.nativeEvent.layout.width);
  };

  return (
    <View
      pointerEvents="box-none"
      style={{
        position: "absolute",
        left: 18,
        right: 18,
        bottom: Math.max(insets.bottom, 12) + 4,
      }}
    >
      <View
        onLayout={handleLayout}
        style={{
          flexDirection: "row",
          alignItems: "center",
          backgroundColor: DarkPalette.tabBarBg,
          borderRadius: 28,
          borderWidth: 1,
          borderColor: DarkPalette.tabBarBorder,
          padding: BAR_HORIZONTAL_PADDING,
          shadowColor: "#000000",
          shadowOffset: { width: 0, height: 12 },
          shadowOpacity: 0.55,
          shadowRadius: 20,
          elevation: 14,
        }}
      >
        {slotWidth > 0 && (
          <Animated.View
            pointerEvents="none"
            style={[
              {
                position: "absolute",
                left: BAR_HORIZONTAL_PADDING,
                top: BAR_HORIZONTAL_PADDING,
                bottom: BAR_HORIZONTAL_PADDING,
                width: slotWidth,
                borderRadius: 22,
                backgroundColor: "rgba(255, 255, 255, 0.10)",
                borderWidth: 1,
                borderColor: "rgba(255, 255, 255, 0.16)",
              },
              indicatorStyle,
            ]}
          />
        )}

        {state.routes.map((route, index) => {
          const { options } = descriptors[route.key];
          const isFocused = state.index === index;
          const label = getTabLabel(route.name, options.title);
          const iconName = getTabIcon(route.name, isFocused);

          const onPress = () => {
            const event = navigation.emit({
              type: "tabPress",
              target: route.key,
              canPreventDefault: true,
            });

            if (!isFocused && !event.defaultPrevented) {
              triggerSelectionHaptic();
              navigation.navigate(route.name, route.params);
            }
          };

          const onLongPress = () => {
            navigation.emit({
              type: "tabLongPress",
              target: route.key,
            });
          };

          return (
            <Pressable
              key={route.key}
              accessibilityRole="button"
              accessibilityState={isFocused ? { selected: true } : {}}
              accessibilityLabel={options.tabBarAccessibilityLabel ?? label}
              testID={options.tabBarButtonTestID}
              onPress={onPress}
              onLongPress={onLongPress}
              style={{
                flex: 1,
                alignItems: "center",
                justifyContent: "center",
                paddingVertical: 10,
                borderRadius: 22,
                gap: 3,
              }}
            >
              <Ionicons
                name={iconName}
                size={20}
                color={isFocused ? DarkPalette.textPrimary : DarkPalette.textMuted}
              />
              <Text
                numberOfLines={1}
                style={{
                  fontFamily: isFocused ? "sans-bold" : "sans-medium",
                  fontSize: 11,
                  letterSpacing: 0.2,
                  color: isFocused ? DarkPalette.textPrimary : DarkPalette.textMuted,
                }}
              >
                {label}
              </Text>
            </Pressable>
          );
        })}
      </View>
    </View>
  );
}
