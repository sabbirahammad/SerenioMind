import React, { useState } from "react";
import { Image, Pressable, ScrollView, StyleSheet, Text, View, Platform, StatusBar } from "react-native";
import { Ionicons, Feather } from "@expo/vector-icons";
import { LinearGradient } from "expo-linear-gradient";
import { SafeAreaView } from "react-native-safe-area-context";

import { useAppState } from "../context/AppState";

// --- Types & Data ---

type TabId = "home" | "meditate" | "chat" | "focus" | "sleep";
type MoodId = "calm" | "steady" | "neutral" | "tired";

const MOODS = [
  { id: "calm" as MoodId, icon: "smile", iconFamily: "Feather", label: "Calm" },
  { id: "steady" as MoodId, icon: "meh", iconFamily: "Feather", label: "Steady" },
  { id: "neutral" as MoodId, icon: "minus", iconFamily: "Feather", label: "Neutral" },
  { id: "tired" as MoodId, icon: "frown", iconFamily: "Feather", label: "Tired" },
];

const FEATURES = [
  { id: "chat", label: "AI Chat", sub: "Instant support", icon: "chatbubble-ellipses-outline", color: "rgba(210, 226, 236, 0.4)", route: "Chat" as const },
  { id: "timer", label: "Focus Timer", sub: "Deep work", icon: "timer-outline", color: "rgba(226, 227, 223, 0.4)", route: "FocusTimer" as const },
  { id: "meditate", label: "Meditate", sub: "Guided paths", icon: "headset-outline", color: "rgba(209, 233, 212, 0.4)", route: "Meditate" as const },
  { id: "sleep", label: "Sleep Tools", sub: "Restful nights", icon: "moon-outline", color: "rgba(213, 229, 239, 0.4)", route: "Sleep" as const },
  { id: "panic", label: "Panic Relief", sub: "Grounding", icon: "shield-checkmark-outline", color: "rgba(239, 68, 68, 0.2)", route: "PanicRelief" as const },
  { id: "games", label: "Joy Games", sub: "Play & Relax", icon: "game-controller-outline", color: "rgba(255, 171, 171, 0.3)", route: "JoyGames" as const },
];

// --- Theme Tokens ---
const theme = {
  colors: {
    primary: "#4c6151",
    primaryLight: "#647a69",
    primarySoft: "#f1f5f2",
    onPrimary: "#ffffff",
    background: "#fbf9f6",
    surface: "#ffffff",
    onSurface: "#1b1c1a",
    onSurfaceVariant: "#434843",
    outline: "#e4e2e0",
  },
  fonts: {
    sans: "Inter_400Regular",
    sansMedium: "Inter_500Medium",
    sansSemiBold: "Inter_600SemiBold",
    sansBold: "Inter_700Bold",
    serif: "Newsreader_400Regular",
    serifMedium: "Newsreader_500Medium",
    serifSemiBold: "Newsreader_600SemiBold",
  }
};

export function HomeScreen({ navigation }: any) {
  const { user, dailyTask, communityPosts } = useAppState();
  const [activeMood, setActiveMood] = useState<MoodId>("calm");

  const openProtectedRoute = (routeName: "Chat" | "FocusTimer" | "Meditate" | "Community" | "Sleep" | "Plan" | "PanicRelief" | "JoyGames") => {
    if (routeName === "Sleep" || routeName === "Chat" || routeName === "Plan") {
      navigation.navigate("MainTabs", { screen: routeName } as never);
      return;
    }

    navigation.navigate(routeName);
  };

  return (
    <SafeAreaView style={styles.safeArea} edges={['top']}>
      <View style={styles.header}>
        <View style={styles.headerLeft}>
          <Ionicons name="leaf" size={24} color={theme.colors.primary} />
          <Text style={styles.headerTitle}>SerenioMind</Text>
        </View>
        <Pressable 
          style={styles.profilePicWrapper}
          onPress={() => !user ? navigation.navigate("Auth") : null}
        >
          {user ? (
            <Image 
              source={{ uri: (user as any).avatar || "https://images.unsplash.com/photo-1544005313-94ddf0286df2?auto=format&fit=crop&q=80&w=128&h=128" }} 
              style={styles.profilePic} 
            />
          ) : (
            <View style={{ flex: 1, alignItems: "center", justifyContent: "center", backgroundColor: "rgba(76, 97, 81, 0.1)" }}>
              <Ionicons name="person" size={20} color={theme.colors.primary} />
            </View>
          )}
        </Pressable>
      </View>

      <ScrollView 
        showsVerticalScrollIndicator={false}
        contentContainerStyle={styles.scrollContent}
      >
        {/* Welcome Section */}
        <View style={styles.welcomeSection}>
          <Text style={styles.welcomeTitle}>
            {user ? `${user.name}, mental clarity starts here.` : "Sabbir, mental clarity starts here."}
          </Text>
          
          <View style={styles.moodSelectorCard}>
            <Text style={styles.moodSelectorTitle}>HOW ARE YOU FEELING?</Text>
            <View style={styles.moodsRow}>
              {MOODS.map((mood) => {
                const isActive = activeMood === mood.id;
                return (
                  <Pressable
                    key={mood.id}
                    onPress={() => setActiveMood(mood.id)}
                    style={styles.moodButton}
                  >
                    <View style={[
                      styles.moodIconWrapper, 
                      isActive && styles.moodIconWrapperActive
                    ]}>
                      {mood.iconFamily === "Feather" ? (
                        <Feather 
                          name={mood.icon as any} 
                          size={28} 
                          color={isActive ? theme.colors.surface : "rgba(76, 97, 81, 0.5)"} 
                        />
                      ) : (
                        <Ionicons 
                          name={mood.icon as any} 
                          size={28} 
                          color={isActive ? theme.colors.surface : "rgba(76, 97, 81, 0.5)"} 
                        />
                      )}
                    </View>
                    <Text style={[
                      styles.moodLabel,
                      isActive ? styles.moodLabelActive : {}
                    ]}>
                      {mood.label}
                    </Text>
                  </Pressable>
                );
              })}
            </View>
          </View>
        </View>

        {/* Hero Area */}
        <Pressable onPress={() => openProtectedRoute("Meditate")} style={styles.heroSection}>
          <LinearGradient
            colors={[theme.colors.primaryLight, theme.colors.primary]}
            start={{ x: 0, y: 0 }}
            end={{ x: 1, y: 1 }}
            style={styles.heroCard}
          >
            <View style={styles.heroTopRow}>
              <View style={styles.heroBadge}>
                <Ionicons name="sparkles" size={12} color={theme.colors.onPrimary} />
              </View>
              <Text style={styles.heroBadgeText}>TODAY'S FOCUS</Text>
            </View>
            
            <View style={styles.heroContent}>
              <Text style={styles.heroTitle}>{dailyTask?.title ?? "Deep Breathing"}</Text>
              <Text style={styles.heroSubtitle}>
                {dailyTask?.description ?? "Find your rhythm and release the tension of the morning."}
              </Text>
            </View>
            
            <View style={styles.heroButton}>
              <Text style={styles.heroButtonText}>Start Session</Text>
              <View style={styles.heroButtonIconWrapper}>
                <Ionicons name="play" size={14} color={theme.colors.primary} />
              </View>
            </View>
          </LinearGradient>
        </Pressable>

        {/* Action Grid */}
        <View style={styles.actionGrid}>
          {FEATURES.map((feature) => (
            <Pressable
              key={feature.id}
              onPress={() => openProtectedRoute(feature.route)}
              style={[styles.featureCard, { backgroundColor: feature.color }]}
            >
              <View style={styles.featureIconWrapper}>
                <Ionicons name={feature.icon as any} size={24} color={theme.colors.primary} />
              </View>
              <View>
                <Text style={styles.featureTitle}>{feature.label}</Text>
                <Text style={styles.featureSubtitle}>{feature.sub}</Text>
                <View style={styles.exploreRow}>
                  <Text style={styles.exploreText}>EXPLORE</Text>
                  <Ionicons name="chevron-forward" size={12} color="rgba(76, 97, 81, 0.6)" />
                </View>
              </View>
            </Pressable>
          ))}
        </View>

        {/* Live Signal Area */}
        <View style={styles.signalSection}>
          <View style={styles.signalHeader}>
            <View style={styles.liveIndicatorRow}>
              <View style={styles.liveDot} />
              <Text style={styles.liveText}>LIVE SIGNAL</Text>
            </View>
            <View style={styles.communityBadge}>
              <Text style={styles.communityBadgeText}>COMMUNITY</Text>
            </View>
          </View>
          
          <Text style={styles.quoteText}>
            "{communityPosts[0]?.content ?? "Finding peace isn't about removing the noise, it's about learning to be okay within it."}"
          </Text>
          
          <View style={styles.authorRow}>
            <View style={styles.authorAvatar}>
              <Text style={styles.authorInitial}>
                {(communityPosts[0] as any)?.authorName ? (communityPosts[0] as any).authorName.charAt(0).toUpperCase() : "M"}
              </Text>
            </View>
            <View>
              <Text style={styles.authorName}>{(communityPosts[0] as any)?.authorName ?? "Maya R."}</Text>
              <Text style={styles.authorTime}>GUIDE • 5 MINS AGO</Text>
            </View>
          </View>
        </View>

        {/* Global Support Actions */}
        <View style={styles.supportActionsRow}>
          <Pressable 
            style={styles.talkNowButton}
            onPress={() => openProtectedRoute("Chat")}
          >
            <Ionicons name="chatbubble-ellipses-outline" size={20} color={theme.colors.onPrimary} />
            <Text style={styles.talkNowText}>Talk Now</Text>
          </Pressable>
          
          <Pressable 
            style={styles.readOthersButton}
            onPress={() => openProtectedRoute("Community")}
          >
            <Ionicons name="people-outline" size={20} color={theme.colors.onSurface} />
            <Text style={styles.readOthersText}>Read Others</Text>
          </Pressable>
        </View>

      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safeArea: {
    flex: 1,
    backgroundColor: theme.colors.background,
  },
  header: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    paddingHorizontal: 24,
    height: 64,
    borderBottomWidth: 1,
    borderBottomColor: "rgba(228, 226, 224, 0.3)",
    backgroundColor: "rgba(251, 249, 246, 0.85)",
  },
  headerLeft: {
    flexDirection: "row",
    alignItems: "center",
    gap: 8,
  },
  headerTitle: {
    fontFamily: theme.fonts.serifSemiBold,
    fontSize: 20,
    color: theme.colors.primary,
    letterSpacing: -0.5,
  },
  profilePicWrapper: {
    width: 40,
    height: 40,
    borderRadius: 20,
    borderWidth: 2,
    borderColor: "rgba(76, 97, 81, 0.1)",
    overflow: "hidden",
  },
  profilePic: {
    width: "100%",
    height: "100%",
  },
  scrollContent: {
    paddingTop: 24,
    paddingHorizontal: 24,
    paddingBottom: 40,
    gap: 40,
  },
  welcomeSection: {
    gap: 24,
  },
  welcomeTitle: {
    fontFamily: theme.fonts.serifMedium,
    fontSize: 34,
    lineHeight: 38,
    color: theme.colors.onSurface,
    letterSpacing: -0.5,
  },
  moodSelectorCard: {
    backgroundColor: theme.colors.surface,
    borderRadius: 32,
    padding: 24,
    shadowColor: "#2F3E46",
    shadowOffset: { width: 0, height: 10 },
    shadowOpacity: 0.05,
    shadowRadius: 30,
    elevation: 3,
    borderWidth: 1,
    borderColor: "rgba(228, 226, 224, 0.5)",
  },
  moodSelectorTitle: {
    fontFamily: theme.fonts.sansBold,
    fontSize: 10,
    color: "rgba(67, 72, 67, 0.6)",
    letterSpacing: 2,
    marginBottom: 24,
  },
  moodsRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    paddingHorizontal: 8,
  },
  moodButton: {
    alignItems: "center",
    gap: 8,
  },
  moodIconWrapper: {
    width: 56,
    height: 56,
    borderRadius: 28,
    alignItems: "center",
    justifyContent: "center",
    backgroundColor: "transparent",
  },
  moodIconWrapperActive: {
    backgroundColor: theme.colors.primary,
    shadowColor: theme.colors.primary,
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.2,
    shadowRadius: 8,
    elevation: 4,
    transform: [{ scale: 1.1 }],
  },
  moodLabel: {
    fontFamily: theme.fonts.sansSemiBold,
    fontSize: 11,
    color: "rgba(67, 72, 67, 0.4)",
  },
  moodLabelActive: {
    color: theme.colors.onSurface,
  },
  heroSection: {},
  heroCard: {
    borderRadius: 40,
    padding: 32,
    gap: 20,
    shadowColor: theme.colors.primary,
    shadowOffset: { width: 0, height: 20 },
    shadowOpacity: 0.1,
    shadowRadius: 40,
    elevation: 6,
    overflow: "hidden",
  },
  heroTopRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: 8,
  },
  heroBadge: {
    backgroundColor: "rgba(255, 255, 255, 0.2)",
    padding: 6,
    borderRadius: 16,
  },
  heroBadgeText: {
    fontFamily: theme.fonts.sansBold,
    fontSize: 10,
    color: theme.colors.onPrimary,
    letterSpacing: 2,
    opacity: 0.9,
  },
  heroContent: {
    gap: 8,
  },
  heroTitle: {
    fontFamily: theme.fonts.serifSemiBold,
    fontSize: 32,
    lineHeight: 38,
    color: theme.colors.onPrimary,
  },
  heroSubtitle: {
    fontFamily: theme.fonts.sansMedium,
    fontSize: 14,
    lineHeight: 22,
    color: theme.colors.onPrimary,
    opacity: 0.8,
    maxWidth: 260,
  },
  heroButton: {
    flexDirection: "row",
    alignItems: "center",
    alignSelf: "flex-start",
    backgroundColor: theme.colors.surface,
    paddingHorizontal: 28,
    paddingVertical: 14,
    borderRadius: 30,
    gap: 12,
    marginTop: 8,
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.05,
    shadowRadius: 10,
    elevation: 2,
  },
  heroButtonText: {
    fontFamily: theme.fonts.sansBold,
    fontSize: 13,
    color: theme.colors.primary,
  },
  heroButtonIconWrapper: {
    backgroundColor: "rgba(76, 97, 81, 0.1)",
    padding: 4,
    borderRadius: 12,
  },
  actionGrid: {
    flexDirection: "row",
    flexWrap: "wrap",
    gap: 16,
    justifyContent: "space-between",
  },
  featureCard: {
    width: "47%",
    height: 176,
    borderRadius: 32,
    padding: 24,
    justifyContent: "space-between",
    borderWidth: 1,
    borderColor: "rgba(228, 226, 224, 0.2)",
  },
  featureIconWrapper: {
    width: 48,
    height: 48,
    backgroundColor: "rgba(255, 255, 255, 0.8)",
    borderRadius: 16,
    alignItems: "center",
    justifyContent: "center",
  },
  featureTitle: {
    fontFamily: theme.fonts.sansBold,
    fontSize: 15,
    color: theme.colors.onSurface,
  },
  featureSubtitle: {
    fontFamily: theme.fonts.sans,
    fontSize: 11,
    color: "rgba(67, 72, 67, 0.7)",
    marginBottom: 8,
    marginTop: 2,
  },
  exploreRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: 4,
  },
  exploreText: {
    fontFamily: theme.fonts.sansBold,
    fontSize: 10,
    color: "rgba(76, 97, 81, 0.6)",
    letterSpacing: 1,
  },
  signalSection: {
    backgroundColor: "#f5f3f1",
    borderRadius: 40,
    padding: 36,
    gap: 28,
    borderWidth: 1,
    borderColor: "rgba(228, 226, 224, 0.3)",
  },
  signalHeader: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
  },
  liveIndicatorRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: 10,
  },
  liveDot: {
    width: 8,
    height: 8,
    borderRadius: 4,
    backgroundColor: "#ef4444",
    shadowColor: "#ef4444",
    shadowOffset: { width: 0, height: 0 },
    shadowOpacity: 0.5,
    shadowRadius: 8,
    elevation: 3,
  },
  liveText: {
    fontFamily: theme.fonts.sansBold,
    fontSize: 10,
    color: "rgba(67, 72, 67, 0.6)",
    letterSpacing: 2.5,
  },
  communityBadge: {
    backgroundColor: "rgba(255, 255, 255, 0.8)",
    paddingHorizontal: 12,
    paddingVertical: 4,
    borderRadius: 16,
  },
  communityBadgeText: {
    fontFamily: theme.fonts.sansBold,
    fontSize: 10,
    color: theme.colors.primary,
    letterSpacing: 1,
  },
  quoteText: {
    fontFamily: theme.fonts.serif,
    fontSize: 26,
    lineHeight: 34,
    fontStyle: "italic",
    color: theme.colors.onSurface,
  },
  authorRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: 14,
  },
  authorAvatar: {
    width: 44,
    height: 44,
    borderRadius: 22,
    backgroundColor: theme.colors.primary,
    alignItems: "center",
    justifyContent: "center",
    shadowColor: theme.colors.primary,
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.2,
    shadowRadius: 8,
    elevation: 3,
  },
  authorInitial: {
    fontFamily: theme.fonts.sansBold,
    fontSize: 18,
    color: theme.colors.onPrimary,
  },
  authorName: {
    fontFamily: theme.fonts.sansBold,
    fontSize: 14,
    color: theme.colors.onSurface,
  },
  authorTime: {
    fontFamily: theme.fonts.sansMedium,
    fontSize: 11,
    color: "rgba(67, 72, 67, 0.5)",
    letterSpacing: 1,
    marginTop: 2,
  },
  supportActionsRow: {
    flexDirection: "row",
    gap: 16,
  },
  talkNowButton: {
    flex: 1,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    backgroundColor: theme.colors.onSurface,
    paddingVertical: 20,
    borderRadius: 24,
    gap: 12,
    shadowColor: theme.colors.onSurface,
    shadowOffset: { width: 0, height: 8 },
    shadowOpacity: 0.1,
    shadowRadius: 20,
    elevation: 4,
  },
  talkNowText: {
    fontFamily: theme.fonts.sansBold,
    fontSize: 16,
    color: theme.colors.onPrimary,
  },
  readOthersButton: {
    flex: 1,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    borderWidth: 2,
    borderColor: "rgba(27, 28, 26, 0.1)",
    paddingVertical: 20,
    borderRadius: 24,
    gap: 12,
    backgroundColor: "transparent",
  },
  readOthersText: {
    fontFamily: theme.fonts.sansBold,
    fontSize: 16,
    color: theme.colors.onSurface,
  },
});
