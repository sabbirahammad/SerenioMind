import React, { useEffect, useMemo, useState } from "react";
import {
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  View,
} from "react-native";
import { Ionicons, MaterialCommunityIcons } from "@expo/vector-icons";
import { useAppState } from "../context/AppState";
import { WelcomeScreen } from "./WelcomeScreen";
import { colors, radius } from "../theme/tokens";

const bodyScanSteps = [
  {
    title: "The Foundation",
    area: "Toes & Feet",
    text: "Relax your toes and let them soften into the surface beneath you. Feel the tension slowly draining away.",
  },
  {
    title: "Lower Body",
    area: "Legs & Hips",
    text: "Notice your legs becoming heavier. Let your hips settle and feel supported by the surface below.",
  },
  {
    title: "Open Chest",
    area: "Chest & Shoulders",
    text: "Let your shoulders drop away from your ears. Feel your chest open gently with every breath.",
  },
  {
    title: "Quiet Face",
    area: "Jaw & Eyes",
    text: "Unclench your jaw and soften the muscles around your eyes. Let your forehead become smooth.",
  },
  {
    title: "Whole Body",
    area: "Full Body",
    text: "Feel your whole body getting heavier, calmer, and safer. Nothing needs your attention right now.",
  },
];

const sleepTracks = [
  {
    title: "Gentle Rain",
    subtitle: "Soft rain for deep rest",
    icon: "weather-rainy",
  },
  {
    title: "Ocean Drift",
    subtitle: "Slow waves and calm air",
    icon: "waves",
  },
  {
    title: "Forest Hush",
    subtitle: "Night forest ambience",
    icon: "pine-tree",
  },
  {
    title: "Warm Fireplace",
    subtitle: "Crackling cozy fire",
    icon: "fireplace",
  },
] as const;

const tabs = ["Breathing", "Body Scan", "Brain Dump", "Worry Lot", "Sounds"] as const;
type Tab = typeof tabs[number];

const tabIcons: Record<Tab, keyof typeof MaterialCommunityIcons.glyphMap> = {
  Breathing: "weather-windy",
  "Body Scan": "human-male",
  "Brain Dump": "text-box-edit-outline",
  "Worry Lot": "archive-outline",
  Sounds: "cloud-outline",
};

export function SleepScreen() {
  const { user, worries, addWorry, parkWorry, clearParkedWorries } = useAppState();

  const [activeTab, setActiveTab] = useState<Tab>("Breathing");
  const [secondsLeft, setSecondsLeft] = useState(4);
  const [phase, setPhase] = useState<"Inhale" | "Hold" | "Exhale">("Inhale");
  const [running, setRunning] = useState(false);
  const [brainDump, setBrainDump] = useState("");
  const [worryInput, setWorryInput] = useState("");
  const [bodyIndex, setBodyIndex] = useState(0);
  const [track, setTrack] = useState("Gentle Rain");

  useEffect(() => {
    if (!running || activeTab !== "Breathing") return;

    const id = setInterval(() => {
      setSecondsLeft((value) => {
        if (value > 1) return value - 1;

        if (phase === "Inhale") {
          setPhase("Hold");
          return 7;
        }

        if (phase === "Hold") {
          setPhase("Exhale");
          return 8;
        }

        setPhase("Inhale");
        return 4;
      });
    }, 1000);

    return () => clearInterval(id);
  }, [running, phase, activeTab]);

  useEffect(() => {
    if (activeTab !== "Breathing") {
      setRunning(false);
      setPhase("Inhale");
      setSecondsLeft(4);
    }
  }, [activeTab]);

  const parked = useMemo(() => worries.filter((item) => item.parked), [worries]);
  const active = useMemo(() => worries.filter((item) => !item.parked), [worries]);

  const bodyProgress = useMemo(() => {
    return (bodyIndex + 1) / bodyScanSteps.length;
  }, [bodyIndex]);

  const currentBodyStep = bodyScanSteps[bodyIndex];

  if (!user) return <WelcomeScreen />;

  return (
    <View style={styles.root}>
      <ScrollView
        showsVerticalScrollIndicator={false}
        contentContainerStyle={styles.scrollContent}
      >
        <View style={styles.header}>
          <View>
            <Text style={styles.kicker}>Tonight's calm space</Text>
            <Text style={styles.headline}>Sleep Support</Text>
          </View>

          <Pressable style={styles.iconButton}>
            <Ionicons name="settings-outline" size={24} color={colors.onBackground} />
          </Pressable>
        </View>

        <View style={styles.heroCard}>
          <View style={styles.heroIcon}>
            <MaterialCommunityIcons name="weather-night" size={28} color={colors.primary} />
          </View>

          <View style={{ flex: 1 }}>
            <Text style={styles.heroTitle}>Wind down gently</Text>
            <Text style={styles.heroSubtitle}>
              Choose a calming tool and let your mind slow down.
            </Text>
          </View>
        </View>

        <ScrollView
          horizontal
          showsHorizontalScrollIndicator={false}
          contentContainerStyle={styles.tabScroll}
        >
          {tabs.map((tab) => {
            const isActive = activeTab === tab;

            return (
              <Pressable
                key={tab}
                onPress={() => setActiveTab(tab)}
                style={[styles.tabChip, isActive && styles.tabChipActive]}
              >
                <MaterialCommunityIcons
                  name={tabIcons[tab]}
                  size={18}
                  color={isActive ? colors.background : colors.mutedText}
                />
                <Text style={[styles.tabText, isActive && styles.tabTextActive]}>
                  {tab}
                </Text>
              </Pressable>
            );
          })}
        </ScrollView>

        {activeTab === "Breathing" && (
          <View style={styles.card}>
            <View style={styles.cardHeader}>
              <View>
                <Text style={styles.cardEyebrow}>BREATHING</Text>
                <Text style={styles.title}>4-7-8 Breathing</Text>
              </View>

              <View style={styles.statusPill}>
                <View style={[styles.statusDot, running && styles.statusDotActive]} />
                <Text style={styles.statusText}>{running ? "Active" : "Ready"}</Text>
              </View>
            </View>

            <View style={styles.breathCircleOuter}>
              <View style={styles.breathCircle}>
                <Text style={styles.breathPhase}>{phase}</Text>
                <Text style={styles.breathTime}>{secondsLeft}</Text>
                <Text style={styles.breathHint}>
                  {phase === "Inhale"
                    ? "Breathe in slowly"
                    : phase === "Hold"
                    ? "Hold softly"
                    : "Release completely"}
                </Text>
              </View>
            </View>

            <View style={styles.breathSteps}>
              <Text style={styles.breathStep}>Inhale 4s</Text>
              <Text style={styles.breathStep}>Hold 7s</Text>
              <Text style={styles.breathStep}>Exhale 8s</Text>
            </View>

            <Pressable
              style={styles.primaryButton}
              onPress={() => {
                setRunning((value) => !value);

                if (running) {
                  setPhase("Inhale");
                  setSecondsLeft(4);
                }
              }}
            >
              <Text style={styles.primaryButtonText}>
                {running ? "Stop cycle" : "Begin cycle"}
              </Text>
              <Ionicons
                name={running ? "pause" : "play"}
                size={20}
                color={colors.background}
              />
            </Pressable>
          </View>
        )}

        {activeTab === "Body Scan" && (
          <View style={styles.card}>
            <View style={styles.cardHeader}>
              <View>
                <Text style={styles.cardEyebrow}>BODY SCAN</Text>
                <Text style={styles.title}>{currentBodyStep.title}</Text>
              </View>

              <Text style={styles.stepCount}>
                {bodyIndex + 1}/{bodyScanSteps.length}
              </Text>
            </View>

            <View style={styles.bodyVisual}>
              <MaterialCommunityIcons name="human" size={92} color={colors.primary} />
            </View>

            <Text style={styles.areaLabel}>{currentBodyStep.area}</Text>
            <Text style={styles.bodyText}>{currentBodyStep.text}</Text>

            <View style={styles.progressTrack}>
              <View style={[styles.progressFill, { width: `${bodyProgress * 100}%` }]} />
            </View>

            <Pressable
              style={styles.primaryButton}
              onPress={() =>
                setBodyIndex((value) => (value + 1) % bodyScanSteps.length)
              }
            >
              <Text style={styles.primaryButtonText}>Next area</Text>
              <Ionicons name="arrow-forward" size={22} color={colors.background} />
            </Pressable>
          </View>
        )}

        {activeTab === "Brain Dump" && (
          <View style={styles.card}>
            <View style={styles.cardHeader}>
              <View>
                <Text style={styles.cardEyebrow}>BRAIN DUMP</Text>
                <Text style={styles.title}>Clear your thoughts</Text>
              </View>

              <View style={styles.smallIconBadge}>
                <MaterialCommunityIcons
                  name="text-box-edit-outline"
                  size={22}
                  color={colors.primary}
                />
              </View>
            </View>

            <Text style={styles.helperText}>
              Write down anything noisy. It does not need to be organized.
            </Text>

            <TextInput
              value={brainDump}
              onChangeText={setBrainDump}
              multiline
              placeholder="What is on your mind tonight?"
              placeholderTextColor={colors.mutedText}
              style={styles.textarea}
            />

            <Pressable style={styles.primaryButton} onPress={() => setBrainDump("")}>
              <Text style={styles.primaryButtonText}>Release and clear</Text>
              <Ionicons name="sparkles-outline" size={20} color={colors.background} />
            </Pressable>
          </View>
        )}

        {activeTab === "Worry Lot" && (
          <View style={styles.card}>
            <View style={styles.cardHeader}>
              <View>
                <Text style={styles.cardEyebrow}>WORRY LOT</Text>
                <Text style={styles.title}>Park it for tomorrow</Text>
              </View>

              <View style={styles.smallIconBadge}>
                <MaterialCommunityIcons
                  name="archive-outline"
                  size={22}
                  color={colors.primary}
                />
              </View>
            </View>

            <Text style={styles.helperText}>
              Capture worries here so your mind does not need to hold them tonight.
            </Text>

            <TextInput
              value={worryInput}
              onChangeText={setWorryInput}
              placeholder="What do you want to park?"
              placeholderTextColor={colors.mutedText}
              style={styles.input}
            />

            <Pressable
              style={styles.primaryButton}
              onPress={() => {
                if (!worryInput.trim()) return;

                addWorry(worryInput.trim());
                setWorryInput("");
              }}
            >
              <Text style={styles.primaryButtonText}>Add worry</Text>
              <Ionicons name="add" size={22} color={colors.background} />
            </Pressable>

            <View style={styles.worryList}>
              {active.length === 0 && parked.length === 0 ? (
                <View style={styles.emptyBox}>
                  <MaterialCommunityIcons
                    name="moon-waning-crescent"
                    size={34}
                    color={colors.primary}
                  />
                  <Text style={styles.emptyTitle}>Nothing parked yet</Text>
                  <Text style={styles.emptyText}>
                    Add a worry above and let it wait until tomorrow.
                  </Text>
                </View>
              ) : null}

              {active.map((item) => (
                <Pressable
                  key={item.id}
                  onPress={() => parkWorry(item.id)}
                  style={styles.worryItem}
                >
                  <Text style={styles.worryText}>{item.text}</Text>
                  <Text style={styles.parkLink}>Park</Text>
                </Pressable>
              ))}

              {parked.length > 0 ? (
                <View style={styles.parkedSection}>
                  <Text style={styles.smallHeading}>Parked for tomorrow</Text>

                  {parked.map((item) => (
                    <View key={item.id} style={styles.parkedItem}>
                      <Text style={styles.parkedText}>{item.text}</Text>
                    </View>
                  ))}

                  <Pressable onPress={clearParkedWorries}>
                    <Text style={styles.clearLink}>Clear parked worries</Text>
                  </Pressable>
                </View>
              ) : null}
            </View>
          </View>
        )}

        {activeTab === "Sounds" && (
          <View style={styles.card}>
            <View style={styles.cardHeader}>
              <View>
                <Text style={styles.cardEyebrow}>SOUNDS</Text>
                <Text style={styles.title}>Sleep sounds</Text>
              </View>

              <View style={styles.statusPill}>
                <View style={styles.statusDotActive} />
                <Text style={styles.statusText}>{track}</Text>
              </View>
            </View>

            <Text style={styles.helperText}>
              Pick a soft ambient background for tonight's mood.
            </Text>

            <View style={styles.soundGrid}>
              {sleepTracks.map((item) => {
                const selected = item.title === track;

                return (
                  <Pressable
                    key={item.title}
                    onPress={() => setTrack(item.title)}
                    style={[styles.soundCard, selected && styles.soundCardActive]}
                  >
                    <View style={styles.soundIcon}>
                      <MaterialCommunityIcons
                        name={item.icon}
                        size={26}
                        color={selected ? colors.background : colors.primary}
                      />
                    </View>

                    <Text style={[styles.soundTitle, selected && styles.soundTitleActive]}>
                      {item.title}
                    </Text>

                    <Text style={[styles.soundSubtitle, selected && styles.soundSubtitleActive]}>
                      {item.subtitle}
                    </Text>
                  </Pressable>
                );
              })}
            </View>
          </View>
        )}
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  root: {
    flex: 1,
    backgroundColor: colors.background,
  },

  scrollContent: {
    paddingHorizontal: 20,
    paddingTop: 42,
    paddingBottom: 40,
  },

  header: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    marginBottom: 20,
  },

  kicker: {
    fontFamily: "Inter_600SemiBold",
    fontSize: 13,
    letterSpacing: 0.8,
    textTransform: "uppercase",
    color: colors.primary,
    marginBottom: 6,
  },

  headline: {
    fontFamily: "Newsreader_600SemiBold",
    fontSize: 38,
    lineHeight: 44,
    color: colors.onBackground,
  },

  iconButton: {
    width: 46,
    height: 46,
    borderRadius: 23,
    backgroundColor: colors.surface,
    alignItems: "center",
    justifyContent: "center",
    borderWidth: 1,
    borderColor: colors.surfaceTint,
  },

  heroCard: {
    backgroundColor: colors.surfaceTint,
    borderRadius: radius.xl ?? 24,
    padding: 18,
    flexDirection: "row",
    alignItems: "center",
    gap: 15,
    borderWidth: 1,
    borderColor: colors.surface,
    marginBottom: 18,
  },

  heroIcon: {
    width: 58,
    height: 58,
    borderRadius: 20,
    backgroundColor: colors.surface,
    alignItems: "center",
    justifyContent: "center",
  },

  heroTitle: {
    fontFamily: "Newsreader_600SemiBold",
    fontSize: 24,
    color: colors.onBackground,
    marginBottom: 4,
  },

  heroSubtitle: {
    fontFamily: "Inter_400Regular",
    fontSize: 14,
    lineHeight: 21,
    color: colors.mutedText,
  },

  tabScroll: {
    gap: 10,
    paddingBottom: 20,
  },

  tabChip: {
    minHeight: 44,
    paddingHorizontal: 16,
    borderRadius: 999,
    backgroundColor: colors.surface,
    flexDirection: "row",
    alignItems: "center",
    gap: 8,
    borderWidth: 1,
    borderColor: colors.surfaceTint,
  },

  tabChipActive: {
    backgroundColor: colors.primary,
    borderColor: colors.primary,
  },

  tabText: {
    fontFamily: "Inter_600SemiBold",
    fontSize: 14,
    color: colors.mutedText,
  },

  tabTextActive: {
    color: colors.background,
  },

  card: {
    backgroundColor: colors.surfaceTint,
    borderRadius: radius.xl ?? 26,
    padding: 22,
    borderWidth: 1,
    borderColor: colors.surface,
    shadowColor: "#000",
    shadowOpacity: 0.18,
    shadowRadius: 18,
    shadowOffset: { width: 0, height: 10 },
    elevation: 8,
  },

  cardHeader: {
    flexDirection: "row",
    alignItems: "flex-start",
    justifyContent: "space-between",
    gap: 14,
    marginBottom: 20,
  },

  cardEyebrow: {
    fontFamily: "Inter_700Bold",
    fontSize: 12,
    letterSpacing: 1.5,
    color: colors.primary,
    marginBottom: 6,
  },

  title: {
    fontFamily: "Newsreader_600SemiBold",
    fontSize: 30,
    lineHeight: 36,
    color: colors.onBackground,
  },

  statusPill: {
    minHeight: 34,
    paddingHorizontal: 12,
    borderRadius: 999,
    backgroundColor: colors.surface,
    flexDirection: "row",
    alignItems: "center",
    gap: 7,
  },

  statusDot: {
    width: 8,
    height: 8,
    borderRadius: 4,
    backgroundColor: colors.mutedText,
  },

  statusDotActive: {
    width: 8,
    height: 8,
    borderRadius: 4,
    backgroundColor: colors.primary,
  },

  statusText: {
    fontFamily: "Inter_600SemiBold",
    fontSize: 12,
    color: colors.mutedText,
  },

  breathCircleOuter: {
    alignSelf: "center",
    width: 250,
    height: 250,
    borderRadius: 125,
    backgroundColor: colors.surface,
    alignItems: "center",
    justifyContent: "center",
    marginVertical: 10,
    borderWidth: 1,
    borderColor: colors.primary,
  },

  breathCircle: {
    width: 205,
    height: 205,
    borderRadius: 103,
    backgroundColor: colors.background,
    alignItems: "center",
    justifyContent: "center",
  },

  breathPhase: {
    fontFamily: "Newsreader_600SemiBold",
    fontSize: 30,
    color: colors.onBackground,
  },

  breathTime: {
    marginTop: 4,
    fontFamily: "Inter_700Bold",
    fontSize: 58,
    color: colors.primary,
  },

  breathHint: {
    marginTop: 6,
    fontFamily: "Inter_500Medium",
    fontSize: 13,
    color: colors.mutedText,
  },

  breathSteps: {
    flexDirection: "row",
    justifyContent: "space-between",
    gap: 8,
    marginTop: 14,
    marginBottom: 22,
  },

  breathStep: {
    flex: 1,
    textAlign: "center",
    fontFamily: "Inter_600SemiBold",
    fontSize: 12,
    color: colors.mutedText,
    backgroundColor: colors.surface,
    paddingVertical: 10,
    borderRadius: 999,
  },

  primaryButton: {
    minHeight: 56,
    borderRadius: 999,
    backgroundColor: colors.primary,
    alignItems: "center",
    justifyContent: "center",
    flexDirection: "row",
    gap: 10,
    marginTop: 16,
  },

  primaryButtonText: {
    fontFamily: "Inter_700Bold",
    fontSize: 16,
    color: colors.background,
  },

  bodyVisual: {
    height: 150,
    borderRadius: 28,
    backgroundColor: colors.surface,
    alignItems: "center",
    justifyContent: "center",
    marginBottom: 18,
  },

  areaLabel: {
    fontFamily: "Inter_700Bold",
    fontSize: 13,
    letterSpacing: 1,
    textTransform: "uppercase",
    color: colors.primary,
    marginBottom: 8,
  },

  bodyText: {
    fontFamily: "Inter_400Regular",
    fontSize: 16,
    lineHeight: 27,
    color: colors.onBackground,
  },

  stepCount: {
    fontFamily: "Inter_700Bold",
    fontSize: 14,
    color: colors.primary,
    backgroundColor: colors.surface,
    paddingHorizontal: 12,
    paddingVertical: 8,
    borderRadius: 999,
  },

  progressTrack: {
    height: 8,
    borderRadius: 999,
    backgroundColor: colors.surface,
    overflow: "hidden",
    marginTop: 24,
  },

  progressFill: {
    height: "100%",
    borderRadius: 999,
    backgroundColor: colors.primary,
  },

  helperText: {
    fontFamily: "Inter_400Regular",
    fontSize: 15,
    lineHeight: 24,
    color: colors.mutedText,
    marginBottom: 16,
  },

  textarea: {
    minHeight: 190,
    backgroundColor: colors.surface,
    borderRadius: radius.lg,
    paddingHorizontal: 16,
    paddingVertical: 15,
    textAlignVertical: "top",
    color: colors.onBackground,
    fontFamily: "Inter_400Regular",
    fontSize: 15,
    lineHeight: 24,
    borderWidth: 1,
    borderColor: colors.surfaceTint,
  },

  input: {
    minHeight: 56,
    backgroundColor: colors.surface,
    borderRadius: radius.lg,
    paddingHorizontal: 16,
    color: colors.onBackground,
    fontFamily: "Inter_400Regular",
    fontSize: 15,
    borderWidth: 1,
    borderColor: colors.surfaceTint,
  },

  smallIconBadge: {
    width: 44,
    height: 44,
    borderRadius: 16,
    backgroundColor: colors.surface,
    alignItems: "center",
    justifyContent: "center",
  },

  worryList: {
    marginTop: 18,
    gap: 10,
  },

  worryItem: {
    borderRadius: radius.lg,
    backgroundColor: colors.surface,
    paddingHorizontal: 15,
    paddingVertical: 14,
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    gap: 12,
    borderWidth: 1,
    borderColor: colors.surfaceTint,
  },

  worryText: {
    flex: 1,
    fontFamily: "Inter_400Regular",
    fontSize: 14,
    lineHeight: 22,
    color: colors.onBackground,
  },

  parkLink: {
    fontFamily: "Inter_700Bold",
    color: colors.primary,
    fontSize: 13,
  },

  parkedSection: {
    marginTop: 10,
    gap: 10,
  },

  smallHeading: {
    fontFamily: "Inter_700Bold",
    color: colors.mutedText,
    fontSize: 12,
    textTransform: "uppercase",
    letterSpacing: 0.9,
  },

  parkedItem: {
    borderRadius: radius.lg,
    backgroundColor: colors.background,
    paddingHorizontal: 15,
    paddingVertical: 13,
    borderWidth: 1,
    borderColor: colors.surface,
  },

  parkedText: {
    fontFamily: "Inter_400Regular",
    fontSize: 14,
    lineHeight: 22,
    color: colors.mutedText,
  },

  clearLink: {
    textAlign: "center",
    color: colors.primary,
    fontFamily: "Inter_700Bold",
    marginTop: 6,
  },

  emptyBox: {
    borderRadius: radius.lg,
    backgroundColor: colors.surface,
    padding: 18,
    alignItems: "center",
    borderWidth: 1,
    borderColor: colors.surfaceTint,
  },

  emptyTitle: {
    marginTop: 10,
    fontFamily: "Newsreader_600SemiBold",
    fontSize: 21,
    color: colors.onBackground,
  },

  emptyText: {
    marginTop: 4,
    fontFamily: "Inter_400Regular",
    fontSize: 14,
    lineHeight: 21,
    color: colors.mutedText,
    textAlign: "center",
  },

  soundGrid: {
    flexDirection: "row",
    flexWrap: "wrap",
    gap: 12,
  },

  soundCard: {
    width: "48%",
    minHeight: 150,
    borderRadius: radius.lg,
    backgroundColor: colors.surface,
    padding: 15,
    borderWidth: 1,
    borderColor: colors.surfaceTint,
  },

  soundCardActive: {
    backgroundColor: colors.primary,
    borderColor: colors.primary,
  },

  soundIcon: {
    width: 44,
    height: 44,
    borderRadius: 16,
    backgroundColor: colors.background,
    alignItems: "center",
    justifyContent: "center",
    marginBottom: 14,
  },

  soundTitle: {
    fontFamily: "Newsreader_600SemiBold",
    fontSize: 20,
    color: colors.onBackground,
    marginBottom: 5,
  },

  soundTitleActive: {
    color: colors.background,
  },

  soundSubtitle: {
    fontFamily: "Inter_400Regular",
    fontSize: 13,
    lineHeight: 19,
    color: colors.mutedText,
  },

  soundSubtitleActive: {
    color: colors.background,
    opacity: 0.82,
  },
});