import { useEffect } from "react";
import { useFonts } from "expo-font";
import { SplashScreen, Tabs } from "expo-router";
import { StatusBar } from "expo-status-bar";
import * as SystemUI from "expo-system-ui";
import { SpaceGrotesk_400Regular } from "@expo-google-fonts/space-grotesk/400Regular";
import { SpaceGrotesk_500Medium } from "@expo-google-fonts/space-grotesk/500Medium";
import { SpaceGrotesk_600SemiBold } from "@expo-google-fonts/space-grotesk/600SemiBold";
import { SpaceGrotesk_700Bold } from "@expo-google-fonts/space-grotesk/700Bold";
import { JetBrainsMono_400Regular } from "@expo-google-fonts/jetbrains-mono/400Regular";
import { JetBrainsMono_500Medium } from "@expo-google-fonts/jetbrains-mono/500Medium";
import { JetBrainsMono_600SemiBold } from "@expo-google-fonts/jetbrains-mono/600SemiBold";
import { JetBrainsMono_700Bold } from "@expo-google-fonts/jetbrains-mono/700Bold";
import { PortalProvider } from "@/context/PortalContext";
import { SubjectProvider } from "@/context/SubjectContext";
import CustomTabBar from "@/components/CustomTabBar";
import { DarkPalette } from "@/constants/theme";
import "@/global.css";

SplashScreen.preventAutoHideAsync();

export default function RootLayout() {
  const [fontsLoaded, fontError] = useFonts({
    "sans-regular": require("../assets/fonts/PlusJakartaSans-Regular.ttf"),
    "sans-bold": require("../assets/fonts/PlusJakartaSans-Bold.ttf"),
    "sans-medium": require("../assets/fonts/PlusJakartaSans-Medium.ttf"),
    "sans-semibold": require("../assets/fonts/PlusJakartaSans-SemiBold.ttf"),
    "sans-extrabold": require("../assets/fonts/PlusJakartaSans-ExtraBold.ttf"),
    "sans-light": require("../assets/fonts/PlusJakartaSans-Light.ttf"),
    "display-regular": SpaceGrotesk_400Regular,
    "display-medium": SpaceGrotesk_500Medium,
    "display-semibold": SpaceGrotesk_600SemiBold,
    "display-bold": SpaceGrotesk_700Bold,
    "mono-regular": JetBrainsMono_400Regular,
    "mono-medium": JetBrainsMono_500Medium,
    "mono-semibold": JetBrainsMono_600SemiBold,
    "mono-bold": JetBrainsMono_700Bold,
  });

  useEffect(() => {
    SystemUI.setBackgroundColorAsync(DarkPalette.bg).catch(() => {});
  }, []);

  useEffect(() => {
    if (fontsLoaded || fontError) {
      SplashScreen.hideAsync();
    }
  }, [fontsLoaded, fontError]);

  if (!fontsLoaded && !fontError) {
    return null;
  }

  return (
    <SubjectProvider>
      <PortalProvider>
        <StatusBar style="light" />
        <Tabs
          tabBar={(props) => <CustomTabBar {...props} />}
          screenOptions={{
            headerShown: false,
            animation: "fade",
            sceneStyle: {
              backgroundColor: DarkPalette.bg,
            },
          }}
        >
          <Tabs.Screen name="index" options={{ title: "Attendance" }} />
          <Tabs.Screen name="calendar" options={{ title: "Calendar" }} />
          <Tabs.Screen name="TestScores" options={{ title: "Scores" }} />
        </Tabs>
      </PortalProvider>
    </SubjectProvider>
  );
}
