import React, { useState, useEffect } from "react";
import { Alert, Pressable, StyleSheet, Text, View } from "react-native";
import { LinearGradient } from "expo-linear-gradient";
import { useAppState } from "../context/AppState";
import { Body, Eyebrow, Headline, Input, PrimaryButton, Screen, SectionCard } from "../components/ui";
import { colors, radius, spacing } from "../theme/tokens";
import { useNavigation, useRoute } from "@react-navigation/native";

export function WelcomeScreen() {
  const navigation = useNavigation<any>();
  const route = useRoute();
  const { apiBaseUrl, configureApi, signInWithTokens, openGoogleSignIn, error, loading, setError, user } = useAppState();
  const [baseUrl, setBaseUrl] = useState(apiBaseUrl);
  const [accessToken, setAccessToken] = useState("");
  const [refreshToken, setRefreshToken] = useState("");
  const [showAdvanced, setShowAdvanced] = useState(false);

  useEffect(() => {
    // যদি ইউজার লগইন থাকে এবং সে সরাসরি Auth স্ক্রিনে থাকে, তবে তাকে মেইন ট্যাবে পাঠিয়ে দাও
    if (user && route.name === "Auth") {
      navigation.replace("MainTabs");
    }
  }, [user, navigation, route.name]);

  return (
    <Screen>
      <LinearGradient colors={["#F7FBF8", "#EEF4F0", "#F9F9FF"]} style={styles.hero}>
        <Eyebrow>Sign in</Eyebrow>
        <Headline>Welcome back.</Headline>
        <Body>Sign in to continue your quiet space.</Body>
        <View style={styles.metricRow}>
          <View>
            <Text style={styles.metricValue}>24/7</Text>
            <Text style={styles.metricLabel}>support</Text>
          </View>
          <View>
            <Text style={styles.metricValue}>Private</Text>
            <Text style={styles.metricLabel}>history</Text>
          </View>
          <View>
            <Text style={styles.metricValue}>Calm</Text>
            <Text style={styles.metricLabel}>space</Text>
          </View>
        </View>
      </LinearGradient>

      <SectionCard>
        <Text style={styles.cardTitle}>Sign in to continue</Text>
        {error ? <Text style={styles.errorText}>{error}</Text> : null}
        <View style={{ marginTop: 18, gap: 12 }}>
          <PrimaryButton
            label={loading ? "Opening..." : "Continue with Google"}
            disabled={loading}
            onPress={async () => {
              try {
                setError(null);
                await openGoogleSignIn();
                Alert.alert("Browser opened", "Complete sign-in there. If the mobile app does not receive tokens automatically, open Advanced setup below.");
              } catch {
                // Error handled in context
              }
            }}
          />
          <Pressable onPress={() => setShowAdvanced((value) => !value)}>
            <Text style={styles.link}>
              {showAdvanced ? "Hide advanced setup" : "Show advanced setup"}
            </Text>
          </Pressable>
        </View>

        {showAdvanced ? (
          <View style={styles.advancedPanel}>
            <Text style={styles.advancedTitle}>Advanced setup</Text>
            <View style={{ marginTop: 16, gap: 10 }}>
              <Input value={baseUrl} onChangeText={setBaseUrl} autoCapitalize="none" placeholder="http://192.168.0.10:8000" />
              <Input value={accessToken} onChangeText={setAccessToken} autoCapitalize="none" placeholder="Access token" />
              <Input value={refreshToken} onChangeText={setRefreshToken} autoCapitalize="none" placeholder="Refresh token (optional)" />
            </View>
            <View style={{ marginTop: 14 }}>
              <PrimaryButton
                label={loading ? "Connecting..." : "Save URL and use tokens"}
                disabled={loading}
                onPress={async () => {
                  try {
                    setError(null);
                    await configureApi(baseUrl);
                    await signInWithTokens(accessToken, refreshToken);
                  } catch {
                    // Error handled in context
                  }
                }}
              />
            </View>
          </View>
        ) : null}
      </SectionCard>
    </Screen>
  );
}

const styles = StyleSheet.create({
  hero: {
    borderRadius: radius.xl,
    padding: 24,
    gap: spacing.sm,
    marginTop: 10,
  },
  metricRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    marginTop: 12,
  },
  metricValue: {
    fontFamily: "Newsreader_600SemiBold",
    fontSize: 22,
    color: colors.onBackground,
  },
  metricLabel: {
    fontFamily: "Inter_400Regular",
    fontSize: 12,
    color: colors.mutedText,
    marginTop: 4,
  },
  cardTitle: {
    fontFamily: "Newsreader_600SemiBold",
    fontSize: 26,
    color: colors.onBackground,
  },
  link: {
    fontFamily: "Inter_500Medium",
    color: colors.primary,
    textAlign: "center",
    fontSize: 14,
  },
  advancedPanel: {
    marginTop: 18,
    borderTopWidth: 1,
    borderTopColor: colors.outlineVariant,
    paddingTop: 18,
    gap: 8,
  },
  advancedTitle: {
    fontFamily: "Inter_600SemiBold",
    color: colors.onBackground,
    fontSize: 15,
  },
  errorText: {
    marginTop: 12,
    color: colors.error,
    fontFamily: "Inter_500Medium",
    fontSize: 13,
    lineHeight: 20,
  },
});
