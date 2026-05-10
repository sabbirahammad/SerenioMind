import React, { useState, useEffect, useRef, useCallback } from "react";
import { View, Text, StyleSheet, Pressable, ScrollView, Dimensions, Animated } from "react-native";
import { Ionicons } from "@expo/vector-icons";
import * as Speech from 'expo-speech';
import { useNavigation } from "@react-navigation/native";
import { SafeAreaView } from "react-native-safe-area-context";

const { width } = Dimensions.get("window");

const theme = {
  colors: {
    primary: "#4c6151",
    background: "#fbf9f6",
    surface: "#ffffff",
    text: "#1b1c1a",
    textMuted: "rgba(67, 72, 67, 0.7)",
    border: "rgba(228, 226, 224, 0.5)",
    success: "#00C9A7",
  },
  fonts: {
    sansBold: "Inter_700Bold",
    sansMedium: "Inter_500Medium",
  }
};

const GROUNDING_STEPS = [
  { id: 1, sense: "👁️ দেখো", count: 5, label: "পাঁচটি", prompt: "তোমার চারপাশে ৫টি জিনিস দেখো — রঙ, আকার, বিবরণ লক্ষ্য করো।", color: "#6C63FF", waitSeconds: 18 },
  { id: 2, sense: "✋ ছুঁয়ে দেখো", count: 4, label: "চারটি", prompt: "৪টি জিনিস স্পর্শ করো — এর গঠন, তাপমাত্রা অনুভব করো।", color: "#00C9A7", waitSeconds: 16 },
  { id: 3, sense: "👂 শোনো", count: 3, label: "তিনটি", prompt: "৩টি শব্দ শোনো — কাছের বা দূরের, যেকোনো আওয়াজ।", color: "#FF6B9D", waitSeconds: 14 },
  { id: 4, sense: "👃 ঘ্রাণ নাও", count: 2, label: "দুটি", prompt: "২টি গন্ধ অনুভব করো — পরিচিত বা নতুন যেকোনো সুগন্ধ।", color: "#FFB347", waitSeconds: 12 },
  { id: 5, sense: "👅 স্বাদ নাও", count: 1, label: "একটি", prompt: "১টি স্বাদ অনুভব করো — এই মুহূর্তে মুখে কী অনুভব হচ্ছে।", color: "#FF6363", waitSeconds: 10 },
];

const BREATHING_DURATION = 6;

function BreathingOrb({ color, phase, isSpeaking }: any) {
  const pulseAnim = useRef(new Animated.Value(1)).current;

  useEffect(() => {
    if (phase === "breathing") {
      Animated.loop(
        Animated.sequence([
          Animated.timing(pulseAnim, {
            toValue: 1.15,
            duration: 2000,
            useNativeDriver: true,
          }),
          Animated.timing(pulseAnim, {
            toValue: 1,
            duration: 2000,
            useNativeDriver: true,
          }),
        ])
      ).start();
    } else {
      pulseAnim.setValue(1);
    }
  }, [phase]);

  return (
    <View style={styles.orbContainer}>
      <Animated.View 
        style={[styles.orbOuter, { backgroundColor: color + '18', transform: [{ scale: pulseAnim }] }]} 
      />
      <Animated.View 
        style={[styles.orbMid, { backgroundColor: color + '28', transform: [{ scale: pulseAnim }] }]} 
      />
      <Animated.View 
        style={[styles.orbInner, { backgroundColor: color + '55', borderColor: color + '40', transform: [{ scale: pulseAnim }] }]} 
      />
      <View style={[styles.orbCore, { backgroundColor: color, shadowColor: color, shadowOffset: { width: 0, height: 4 }, shadowOpacity: 0.3, shadowRadius: 8, elevation: 4 }]}>
        <Text style={{ fontSize: 32, opacity: isSpeaking ? 0.7 : 1 }}>
          {phase === "breathing" ? (isSpeaking ? "🎵" : "🫁") : "🛡️"}
        </Text>
      </View>
    </View>
  );
}

export function PanicReliefScreen() {
  const navigation = useNavigation();
  const [phase, setPhase] = useState<"idle" | "breathing" | "complete">("idle");
  const [stepIndex, setStepIndex] = useState(-1);
  const [isSpeaking, setIsSpeaking] = useState(false);
  const [count, setCount] = useState(0);
  const cancelRef = useRef(false);
  const intervalRef = useRef<any>(null);

  const currentStep = stepIndex >= 0 ? GROUNDING_STEPS[stepIndex] : null;
  const accentColor = currentStep?.color ?? theme.colors.primary;

  const clearTimer = useCallback(() => {
    if (intervalRef.current) {
      clearInterval(intervalRef.current);
      intervalRef.current = null;
    }
  }, []);

  const startCountdown = (secs: number) => new Promise<void>((resolve) => {
    setCount(secs);
    let rem = secs;
    intervalRef.current = setInterval(() => {
      rem -= 1;
      if (rem <= 0) {
        clearTimer();
        setCount(0);
        resolve();
      } else {
        setCount(rem);
      }
    }, 1000);
  });

  const speak = async (text: string) => {
    return new Promise<void>((resolve) => {
      Speech.speak(text, {
        language: 'bn-BD',
        rate: 0.85,
        onDone: () => resolve(),
        onError: () => resolve(),
      });
    });
  };

  const stop = useCallback(() => {
    cancelRef.current = true;
    Speech.stop();
    clearTimer();
    setPhase("idle");
    setStepIndex(-1);
    setIsSpeaking(false);
    setCount(0);
  }, [clearTimer]);

  const runSequence = useCallback(async () => {
    cancelRef.current = false;
    setPhase("breathing");
    setStepIndex(-1);

    setIsSpeaking(true);
    await speak("চোখ বন্ধ করো। ধীরে শ্বাস নাও। তুমি নিরাপদ আছো।");
    setIsSpeaking(false);
    if (cancelRef.current) return;

    await startCountdown(BREATHING_DURATION);
    if (cancelRef.current) return;

    for (let i = 0; i < GROUNDING_STEPS.length; i++) {
      const step = GROUNDING_STEPS[i];
      setStepIndex(i);
      setIsSpeaking(true);
      await speak(step.prompt);
      setIsSpeaking(false);
      if (cancelRef.current) return;
      await startCountdown(step.waitSeconds);
      if (cancelRef.current) return;
    }

    setStepIndex(-1);
    setIsSpeaking(true);
    await speak("অসাধারণ। তুমি এটি করেছ। তুমি শান্ত, তুমি শক্তিশালী।");
    setIsSpeaking(false);
    if (cancelRef.current) return;
    setPhase("complete");
  }, []);

  useEffect(() => {
    return () => {
      Speech.stop();
      clearTimer();
    };
  }, [clearTimer]);

  const progress = phase === "complete" ? 1
    : phase === "idle" ? 0
    : stepIndex < 0 ? 0.12
    : 0.2 + ((stepIndex + 1) / GROUNDING_STEPS.length) * 0.8;

  return (
    <SafeAreaView style={styles.safeArea} edges={['top']}>
      <View style={styles.phoneFrame}>
        {/* Background Glow */}
        <View style={[styles.glow, { backgroundColor: accentColor + '12' }]} />

        {/* Header */}
        <View style={styles.header}>
          <View style={styles.headerLeftContainer}>
            <Pressable onPress={() => navigation.goBack()} style={({ pressed }) => ({ opacity: pressed ? 0.7 : 1 })}>
              <Ionicons name="chevron-back" size={28} color={theme.colors.text} />
            </Pressable>
            <View>
              <Text style={styles.headerEyebrow}>RELIEF</Text>
              <Text style={styles.headerTitle}>Panic Relief</Text>
            </View>
          </View>
          {phase !== "idle" && (
            <Pressable onPress={stop} style={({ pressed }) => [styles.closeBtn, { opacity: pressed ? 0.7 : 1 }]}>
              <Ionicons name="close" size={20} color={theme.colors.textMuted} />
            </Pressable>
          )}
        </View>

        {/* IDLE PHASE */}
        {phase === "idle" && (
          <View style={styles.contentCenter}>
            <Pressable onPress={runSequence} style={styles.startBtn}>
              <Text style={{ fontSize: 44 }}>🛡️</Text>
              <Text style={styles.startBtnText}>শান্ত হও</Text>
              <Text style={styles.startBtnSub}>TAP TO START</Text>
            </Pressable>
            <Text style={styles.infoText}>
              ৫-৪-৩-২-১ গ্রাউন্ডিং কৌশল — যেকোনো মুহূর্তে তোমাকে বর্তমানে ফিরিয়ে আনবে।
            </Text>
            <View style={styles.pillsContainer}>
              {GROUNDING_STEPS.map((s) => (
                <View key={s.id} style={[styles.pill, { backgroundColor: s.color + '15', borderColor: s.color + '30' }]}>
                  <Text style={[styles.pillText, { color: s.color + 'CC' }]}>{s.label} {s.sense}</Text>
                </View>
              ))}
            </View>
          </View>
        )}

        {/* ACTIVE PHASE */}
        {phase === "breathing" && (
          <View style={styles.contentActive}>
            <View style={styles.progressTrack}>
              <View style={[styles.progressFill, { width: `${progress * 100}%`, backgroundColor: accentColor }]} />
            </View>

            <BreathingOrb color={accentColor} phase={phase} isSpeaking={isSpeaking} />

            <View style={styles.instructionBox}>
              {currentStep && (
                <View style={[styles.stepBadge, { backgroundColor: currentStep.color + '15', borderColor: currentStep.color + '30' }]}>
                  <Text style={{ color: currentStep.color, fontWeight: '600', fontSize: 13 }}>
                    ধাপ {currentStep.id}/5 — {currentStep.sense}
                  </Text>
                </View>
              )}
              <Text style={styles.promptText}>
                {currentStep?.prompt ?? "চোখ বন্ধ করো। ধীরে শ্বাস নাও। তুমি নিরাপদ আছো।"}
              </Text>

              {count > 0 && <Text style={[styles.countdown, { color: accentColor, textShadowColor: 'rgba(0,0,0,0.1)', textShadowOffset: { width: 0, height: 2 }, textShadowRadius: 4 }]}>{count}</Text>}
            </View>

            <Pressable onPress={stop} style={({ pressed }) => [styles.stopBtnWide, { opacity: pressed ? 0.8 : 1 }]}>
              <Ionicons name="close-circle-outline" size={18} color={theme.colors.textMuted} />
              <Text style={styles.stopBtnText}>আমি ঠিক আছি — থামো</Text>
            </Pressable>
          </View>
        )}

        {/* COMPLETE PHASE */}
        {phase === "complete" && (
          <ScrollView contentContainerStyle={styles.contentComplete} showsVerticalScrollIndicator={false}>
            <View style={styles.successOrb}>
              <Text style={{ fontSize: 44 }}>✨</Text>
            </View>
            <Text style={styles.successTitle}>অসাধারণ। তুমি পেরেছ।</Text>
            <Text style={styles.infoText}>তুমি শান্ত, তুমি শক্তিশালী। যেকোনো মুহূর্তে আবার করতে পারো।</Text>
            
            <View style={styles.doneStepsList}>
              {GROUNDING_STEPS.map((s) => (
                <View key={s.id} style={[styles.doneStep, { backgroundColor: s.color + '0D', borderColor: s.color + '20' }]}>
                  <Ionicons name="checkmark-circle" size={18} color={s.color} />
                  <Text style={[styles.doneStepText, { color: theme.colors.text }]}>
                    {s.label} {s.sense} — সম্পন্ন
                  </Text>
                </View>
              ))}
            </View>

            <Pressable onPress={() => { setPhase("idle"); setStepIndex(-1); }} style={styles.restartBtn}>
              <Ionicons name="refresh" size={18} color="#fff" />
              <Text style={styles.restartBtnText}>আবার করো</Text>
            </Pressable>
          </ScrollView>
        )}
      </View>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safeArea: { flex: 1, backgroundColor: theme.colors.background },
  phoneFrame: {
    width: "100%", height: "100%", backgroundColor: theme.colors.background,
    padding: 24, paddingTop: 0, position: "relative", overflow: "hidden" },
  glow: { position: "absolute", top: -100, alignSelf: "center", width: 300, height: 300, borderRadius: 150 },
  header: { flexDirection: "row", justifyContent: "space-between", alignItems: "center", marginBottom: 30 },
  headerLeftContainer: { flexDirection: "row", alignItems: "center", gap: 12 },
  headerEyebrow: { fontSize: 11, color: theme.colors.textMuted, letterSpacing: 2 },
  headerTitle: { fontSize: 20, color: theme.colors.text, fontWeight: "600" },
  closeBtn: { width: 36, height: 36, borderRadius: 18, backgroundColor: "rgba(0,0,0,0.05)", alignItems: "center", justifyContent: "center" },
  contentCenter: { flex: 1, alignItems: "center", justifyContent: "center", gap: 30 },
  startBtn: {
    width: 180, height: 180, borderRadius: 90, 
    backgroundColor: theme.colors.primary, alignItems: "center", justifyContent: "center", gap: 5,
    shadowColor: theme.colors.primary, shadowOpacity: 0.5, shadowRadius: 20, elevation: 10
  },
  startBtnText: { color: "#ffffff", fontSize: 18, fontWeight: "700" },
  startBtnSub: { color: "rgba(255,255,255,0.6)", fontSize: 10 },
  infoText: { color: theme.colors.textMuted, textAlign: "center", fontSize: 14, lineHeight: 22, maxWidth: 260 },
  pillsContainer: { flexDirection: "row", flexWrap: "wrap", justifyContent: "center", gap: 8 },
  pill: { paddingVertical: 6, paddingHorizontal: 12, borderRadius: 20, borderWidth: 1 },
  pillText: { fontSize: 12, fontWeight: "500" },
  contentActive: { flex: 1, alignItems: "center", justifyContent: "space-between" },
  progressTrack: { width: "100%", height: 4, backgroundColor: "rgba(0,0,0,0.05)", borderRadius: 2, marginBottom: 20 },
  progressFill: { height: "100%", borderRadius: 2 },
  orbContainer: { width: 220, height: 220, alignItems: "center", justifyContent: "center" },
  orbOuter: { position: "absolute", width: 220, height: 220, borderRadius: 110 },
  orbMid: { position: "absolute", width: 170, height: 170, borderRadius: 85 },
  orbInner: { position: "absolute", width: 120, height: 120, borderRadius: 60, borderWidth: 1 },
  orbCore: { width: 80, height: 80, borderRadius: 40, alignItems: "center", justifyContent: "center" },
  instructionBox: { alignItems: "center", flex: 1, justifyContent: "center", gap: 15 },
  stepBadge: { paddingVertical: 6, paddingHorizontal: 16, borderRadius: 20, borderWidth: 1 },
  promptText: { color: theme.colors.text, fontSize: 16, textAlign: "center", lineHeight: 26, maxWidth: 280 },
  countdown: { fontSize: 64, fontWeight: "800" },
  stopBtnWide: { 
    flexDirection: "row", alignItems: "center", gap: 8, paddingVertical: 14, 
    paddingHorizontal: 30, borderRadius: 30, backgroundColor: "rgba(0,0,0,0.03)",
    borderWidth: 1, borderColor: theme.colors.border, marginBottom: 20
  },
  stopBtnText: { color: theme.colors.textMuted, fontSize: 13 },
  contentComplete: { alignItems: "center", gap: 25, paddingBottom: 40 },
  successOrb: { 
    width: 120, height: 120, borderRadius: 60, backgroundColor: "rgba(0,201,167,0.1)", 
    borderWidth: 1, borderColor: "rgba(0,201,167,0.3)", alignItems: "center", justifyContent: "center" 
  },
  successTitle: { color: theme.colors.text, fontSize: 24, fontWeight: "700", textAlign: "center" },
  doneStepsList: { width: "100%", gap: 10 },
  doneStep: { flexDirection: "row", alignItems: "center", gap: 12, padding: 12, borderRadius: 12, borderWidth: 1 },
  doneStepText: { fontSize: 13, fontWeight: "500" },
  restartBtn: { 
    flexDirection: "row", alignItems: "center", gap: 10, paddingVertical: 16, 
    paddingHorizontal: 40, borderRadius: 30, backgroundColor: theme.colors.primary,
    shadowColor: theme.colors.primary, shadowOpacity: 0.4, shadowRadius: 10, elevation: 5
  },
  restartBtnText: { color: "#ffffff", fontSize: 16, fontWeight: "600" }
});