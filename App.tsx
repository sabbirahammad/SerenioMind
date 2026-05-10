import "react-native-gesture-handler";
import React from "react";
import { ActivityIndicator, Image, Modal, Pressable, StyleSheet, Text, View } from "react-native";
import { NavigationContainer, DefaultTheme } from "@react-navigation/native";
import { createBottomTabNavigator } from "@react-navigation/bottom-tabs";
import { createNativeStackNavigator } from "@react-navigation/native-stack";
import { GestureHandlerRootView } from "react-native-gesture-handler";
import { SafeAreaProvider, SafeAreaView } from "react-native-safe-area-context";
import { StatusBar } from "expo-status-bar";
import { useFonts } from "expo-font";
import {
  Inter_400Regular,
  Inter_500Medium,
  Inter_600SemiBold,
} from "@expo-google-fonts/inter";
import {
  Newsreader_500Medium,
  Newsreader_600SemiBold,
} from "@expo-google-fonts/newsreader";
import { Ionicons } from "@expo/vector-icons";

import { AppProvider, useAppState } from "./src/context/AppState";
import { colors } from "./src/theme/tokens";
import { WelcomeScreen } from "./src/screens/WelcomeScreen";
import { HomeScreen } from "./src/screens/HomeScreen";
import { ChatScreen } from "./src/screens/ChatScreen";
import { PlanScreen } from "./src/screens/PlanScreen";
import { SleepScreen } from "./src/screens/SleepScreen";
import { CommunityScreen } from "./src/screens/CommunityScreen";
import { ProfileScreen } from "./src/screens/ProfileScreen";
import { FocusTimerScreen } from "./src/screens/FocusTimerScreen";
import { MeditateScreen } from "./src/screens/MeditateScreen";
import { PanicReliefScreen } from "./src/screens/PanicReliefScreen";
import { JoyGamesScreen } from "./src/screens/JoyGamesScreen";
import { BubblePopGame } from "./src/screens/games/BubblePopGame";
import { ColorMatchGame } from "./src/screens/games/ColorMatchGame";
import { BreathCatchGame } from "./src/screens/games/BreathCatchGame";
import { GratitudeJarGame } from "./src/screens/games/GratitudeJarGame";

const appLogo = require("./assets/sereniomind-logo.png");

export type RootStackParamList = {
  MainTabs: undefined;
  FocusTimer: undefined;
  Meditate: undefined;
  Community: undefined;
  Auth: undefined;
  PanicRelief: undefined;
  JoyGames: undefined;
  BubblePopGame: undefined;
  ColorMatchGame: undefined;
  BreathCatchGame: undefined;
  GratitudeJarGame: undefined;
};

export type MainTabParamList = {
  Home: undefined;
  Chat: undefined;
  Plan: undefined;
  Sleep: undefined;
  Profile: undefined;
};

const Stack = createNativeStackNavigator<RootStackParamList>();
const Tab = createBottomTabNavigator<MainTabParamList>();

const navTheme = {
  ...DefaultTheme,
  colors: {
    ...DefaultTheme.colors,
    background: colors.background,
    card: colors.surfaceLowest,
    text: colors.onBackground,
    border: colors.outlineVariant,
    primary: colors.primary,
    notification: colors.secondary,
  },
};

function AppLoadingScreen({ label }: { label?: string }) {
  return (
    <View style={styles.loadingScreen}>
      <Image source={appLogo} style={styles.loadingLogo} resizeMode="contain" />
      <ActivityIndicator size="large" color={colors.primary} style={styles.loadingSpinner} />
      {label ? <Text style={styles.loadingLabel}>{label}</Text> : null}
    </View>
  );
}

function UpdatePrompt() {
  const { appUpdate, dismissAppUpdate, openStoreUpdate } = useAppState();

  if (!appUpdate) return null;

  return (
    <Modal transparent animationType="fade" visible>
      <View style={styles.updateOverlay}>
        <View style={styles.updateCard}>
          <Image source={appLogo} style={styles.updateLogo} resizeMode="contain" />
          <Text style={styles.updateEyebrow}>{appUpdate.forceUpdate ? "Update Required" : "Update Available"}</Text>
          <Text style={styles.updateTitle}>SerenioMind {appUpdate.latestVersion}</Text>
          <Text style={styles.updateMessage}>{appUpdate.updateMessage}</Text>
          <Text style={styles.updateMeta}>Current version: {appUpdate.currentVersion}</Text>
          <Text style={styles.updateMeta}>Minimum supported: {appUpdate.minimumSupportedVersion}</Text>

          <View style={styles.updateActions}>
            {!appUpdate.forceUpdate ? (
              <Pressable onPress={dismissAppUpdate} style={[styles.updateButton, styles.updateButtonSecondary]}>
                <Text style={[styles.updateButtonText, styles.updateButtonTextSecondary]}>Later</Text>
              </Pressable>
            ) : null}
            <Pressable onPress={() => openStoreUpdate().catch(() => undefined)} style={[styles.updateButton, styles.updateButtonPrimary]}>
              <Text style={styles.updateButtonText}>Update now</Text>
            </Pressable>
          </View>
        </View>
      </View>
    </Modal>
  );
}

function ProtectedScreen({ children }: { children: React.ReactNode }) {
  const { user } = useAppState();
  if (!user) return <WelcomeScreen />;
  return <>{children}</>;
}

function Tabs() {
  const { user } = useAppState();

  return (
    <Tab.Navigator
      screenOptions={({ route }: any) => ({
        headerShown: false,
        tabBarActiveTintColor: colors.primary,
        tabBarInactiveTintColor: colors.mutedText,
        tabBarStyle: {
          backgroundColor: colors.surfaceLowest,
          borderTopColor: colors.outlineVariant,
          height: 74,
          paddingBottom: 10,
          paddingTop: 10,
        },
        tabBarLabelStyle: {
          fontFamily: "Inter_500Medium",
          fontSize: 11,
        },
        tabBarIcon: ({ color, size }: any) => {
          const icons: Record<keyof MainTabParamList, keyof typeof Ionicons.glyphMap> = {
            Home: "leaf-outline",
            Chat: "chatbubble-ellipses-outline",
            Plan: "calendar-outline",
            Sleep: "moon-outline",
            Profile: "person-circle-outline",
          };
          return <Ionicons name={icons[route.name as keyof MainTabParamList]} size={size} color={color} />;
        },
      })}
    >
      <Tab.Screen name="Home" component={HomeScreen} />
      <Tab.Screen name="Chat" options={{ tabBarStyle: { display: 'none' } }}>{(props) => <ProtectedScreen><ChatScreen {...props} /></ProtectedScreen>}</Tab.Screen>
      <Tab.Screen name="Plan">{(props) => <ProtectedScreen><PlanScreen {...props} /></ProtectedScreen>}</Tab.Screen>
      <Tab.Screen name="Sleep">{(props) => <ProtectedScreen><SleepScreen {...props} /></ProtectedScreen>}</Tab.Screen>
      <Tab.Screen name="Profile">{(props) => <ProtectedScreen><ProfileScreen {...props} /></ProtectedScreen>}</Tab.Screen>
    </Tab.Navigator>
  );
}

function RootNavigator() {
  const { hydrated } = useAppState();

  if (!hydrated) {
    return <AppLoadingScreen label="Preparing your quiet space..." />;
  }

  return (
    <Stack.Navigator
      screenOptions={{
        headerTintColor: colors.onBackground,
        headerStyle: { backgroundColor: colors.background },
        headerShadowVisible: false,
        headerTitleStyle: { fontFamily: "Newsreader_600SemiBold", fontSize: 24 },
        contentStyle: { backgroundColor: colors.background },
      }}
    >
      <Stack.Screen name="MainTabs" component={Tabs} options={{ headerShown: false }} />
      <Stack.Screen name="FocusTimer" options={{ title: "Focus Timer" }}>
        {(props) => <ProtectedScreen><FocusTimerScreen {...props} /></ProtectedScreen>}
      </Stack.Screen>
      <Stack.Screen name="Meditate" options={{ title: "Meditate" }}>
        {(props) => <ProtectedScreen><MeditateScreen {...props} /></ProtectedScreen>}
      </Stack.Screen>
      <Stack.Screen name="Community" options={{ title: "Community" }}>
        {(props) => <ProtectedScreen><CommunityScreen {...props} /></ProtectedScreen>}
      </Stack.Screen>
      <Stack.Screen name="PanicRelief" component={PanicReliefScreen} options={{ headerShown: false }} />
      <Stack.Screen name="JoyGames" options={{ title: "Joy Games" }}>
        {(props) => <ProtectedScreen><JoyGamesScreen {...props} /></ProtectedScreen>}
      </Stack.Screen>
      <Stack.Screen name="BubblePopGame" options={{ title: "Bubble Pop" }}>
        {(props) => <ProtectedScreen><BubblePopGame {...props} /></ProtectedScreen>}
      </Stack.Screen>
      <Stack.Screen name="ColorMatchGame" options={{ title: "Color Match" }}>
        {(props) => <ProtectedScreen><ColorMatchGame {...props} /></ProtectedScreen>}
      </Stack.Screen>
      <Stack.Screen name="BreathCatchGame" options={{ title: "Breath Catch" }}>
        {(props) => <ProtectedScreen><BreathCatchGame {...props} /></ProtectedScreen>}
      </Stack.Screen>
      <Stack.Screen name="GratitudeJarGame" options={{ title: "Gratitude Jar" }}>
        {(props) => <ProtectedScreen><GratitudeJarGame {...props} /></ProtectedScreen>}
      </Stack.Screen>
      <Stack.Screen name="Auth" component={WelcomeScreen} options={{ title: "Sign in" }} />
    </Stack.Navigator>
  );
}

export default function App() {
  const [fontsLoaded] = useFonts({
    Inter_400Regular,
    Inter_500Medium,
    Inter_600SemiBold,
    Newsreader_500Medium,
    Newsreader_600SemiBold,
  });

  if (!fontsLoaded) {
    return <AppLoadingScreen />;
  }

  return (
    <GestureHandlerRootView style={{ flex: 1 }}>
      <SafeAreaProvider>
        <View style={{ flex: 1, backgroundColor: colors.background }}>
          <AppProvider>
            <NavigationContainer theme={navTheme}>
              <StatusBar style="dark" />
              <RootNavigator />
              <UpdatePrompt />
            </NavigationContainer>
          </AppProvider>
        </View>
      </SafeAreaProvider>
    </GestureHandlerRootView>
  );
}

const styles = StyleSheet.create({
  loadingScreen: {
    flex: 1,
    alignItems: "center",
    justifyContent: "center",
    backgroundColor: colors.background,
    paddingHorizontal: 24,
  },
  loadingLogo: {
    width: 220,
    height: 220,
  },
  loadingSpinner: {
    marginTop: 20,
  },
  loadingLabel: {
    marginTop: 12,
    color: colors.mutedText,
    fontFamily: "Inter_500Medium",
    textAlign: "center",
  },
  updateOverlay: {
    flex: 1,
    backgroundColor: "rgba(21, 28, 39, 0.42)",
    alignItems: "center",
    justifyContent: "center",
    paddingHorizontal: 24,
  },
  updateCard: {
    width: "100%",
    maxWidth: 360,
    backgroundColor: colors.surfaceLowest,
    borderRadius: 28,
    padding: 24,
    alignItems: "center",
  },
  updateLogo: {
    width: 92,
    height: 92,
    marginBottom: 14,
  },
  updateEyebrow: {
    fontFamily: "Inter_600SemiBold",
    fontSize: 12,
    letterSpacing: 1,
    textTransform: "uppercase",
    color: colors.primary,
  },
  updateTitle: {
    marginTop: 8,
    fontFamily: "Newsreader_600SemiBold",
    fontSize: 30,
    color: colors.onBackground,
    textAlign: "center",
  },
  updateMessage: {
    marginTop: 10,
    fontFamily: "Inter_400Regular",
    fontSize: 15,
    lineHeight: 23,
    color: colors.mutedText,
    textAlign: "center",
  },
  updateMeta: {
    marginTop: 8,
    fontFamily: "Inter_500Medium",
    fontSize: 13,
    color: colors.onBackground,
    textAlign: "center",
  },
  updateActions: {
    width: "100%",
    flexDirection: "row",
    gap: 12,
    marginTop: 22,
  },
  updateButton: {
    flex: 1,
    minHeight: 50,
    borderRadius: 999,
    alignItems: "center",
    justifyContent: "center",
    paddingHorizontal: 16,
  },
  updateButtonPrimary: {
    backgroundColor: colors.primary,
  },
  updateButtonSecondary: {
    backgroundColor: colors.surface,
  },
  updateButtonText: {
    fontFamily: "Inter_600SemiBold",
    fontSize: 14,
    color: colors.surfaceLowest,
  },
  updateButtonTextSecondary: {
    color: colors.primaryDark,
  },
});
