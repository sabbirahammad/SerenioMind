import React, { useMemo, useState } from "react";
import {
  Alert,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  View,
} from "react-native";
import { useAppState } from "../context/AppState";
import { WelcomeScreen } from "./WelcomeScreen";
import { colors, radius } from "../theme/tokens";
import { SafeAreaView } from "react-native-safe-area-context";

// ─── Design tokens ────────────────────────────────────────────────────────────
const C = {
  bg: "#fbf9f6",
  surface: "#FFFFFF",
  surface2: "#F0EDE7",
  border: "#E8E3DA",
  primary: "#2D6A4F",
  primaryLight: "#D8EFE3",
  primaryMid: "#52B788",
  accent: "#E76F51",
  heroTop: "#1B4332",
  heroBot: "#2D6A4F",
  text: "#1A1A18",
  text2: "#6B6860",
  text3: "#A8A49E",
};

const QUESTIONS = [
  "What emotion is loudest in me right now?",
  "What do I need more of today: rest, clarity, comfort, or courage?",
  "What would kindness toward myself look like in the next hour?",
  "What am I carrying that doesn't belong entirely to me?",
];

const DAYS_SHORT = ["M", "T", "W", "T", "F", "S", "S"];

// ─── Sub-components ───────────────────────────────────────────────────────────

function SectionLabel({ children }) {
  return <Text style={s.sectionLabel}>{children}</Text>;
}

function HeroCard({ dailyTask, activeCategory, days, progress, loading, completeToday }) {
  const totalDays = dailyTask?.total_days ?? 7;
  const done = days.filter((d) => d.complete).length;

  return (
    <View style={s.heroCard}>
      {/* Tag */}
      <View style={s.heroTag}>
        <Text style={s.heroTagText}>🧘 {activeCategory?.name ?? "Mindfulness"}</Text>
      </View>

      {/* Title */}
      <Text style={s.heroDay}>
        {dailyTask ? `Day ${dailyTask.day}: ${dailyTask.title}` : "No active plan yet"}
      </Text>
      <Text style={s.heroDesc}>
        {dailyTask?.description ?? "Choose a focus below to begin."}
      </Text>

      {/* Progress */}
      <View style={s.progressWrap}>
        <View style={s.progressLabelRow}>
          <Text style={s.progressPct}>{done}/{totalDays}</Text>
          <Text style={s.progressOf}>days completed</Text>
        </View>
        <View style={s.progressTrack}>
          <View style={[s.progressFill, { width: `${progress}%` }]} />
        </View>
      </View>

      {/* CTA */}
      {dailyTask && (
        <Pressable
          style={({ pressed }) => [s.completeBtn, pressed && { opacity: 0.85 }]}
          disabled={loading || dailyTask.is_completed}
          onPress={async () => {
            try { await completeToday(); }
            catch { Alert.alert("Couldn't update plan", "Check the backend connection."); }
          }}
        >
          <Text style={s.completeBtnText}>
            {dailyTask.is_completed ? "✓ Completed!" : loading ? "Saving…" : "✦ Mark today complete"}
          </Text>
        </Pressable>
      )}
    </View>
  );
}

function WeekCard({ days }) {
  return (
    <View style={s.card}>
      <SectionLabel>Week at a glance</SectionLabel>
      <View style={s.weekStrip}>
        {days.map((item) => (
          <View key={item.day} style={s.dayChip}>
            <Text style={s.dayName}>{DAYS_SHORT[(item.day - 1) % 7]}</Text>
            <View
              style={[
                s.dayDot,
                item.complete && s.dayDotDone,
                item.current && s.dayDotCurrent,
              ]}
            >
              {item.complete
                ? <Text style={s.dayDotCheck}>✓</Text>
                : <Text style={[s.dayDotNum, item.current && { color: "#fff" }]}>{item.day}</Text>
              }
            </View>
          </View>
        ))}
      </View>
    </View>
  );
}

function FocusCard({ planCategories, activeCategory, activatePlan }) {
  return (
    <View style={s.card}>
      <SectionLabel>Choose a focus</SectionLabel>
      <View style={s.focusGrid}>
        {planCategories.map((item) => {
          const isActive = item.id === activeCategory?.id;
          return (
            <Pressable
              key={item.id}
              style={[s.focusChip, isActive && s.focusChipActive]}
              onPress={async () => {
                try { await activatePlan(item.id); }
                catch { Alert.alert("Couldn't activate plan", "Check the backend connection."); }
              }}
            >
              <Text style={[s.focusChipText, isActive && s.focusChipTextActive]}>
                {item.name}
              </Text>
            </Pressable>
          );
        })}
      </View>
    </View>
  );
}

function ReflectionCard({ saveReflection }) {
  const [entry, setEntry] = useState("");
  const [qi, setQi] = useState(0);
  const question = QUESTIONS[qi % QUESTIONS.length];

  return (
    <View style={s.card}>
      <SectionLabel>Daily reflection</SectionLabel>

      <View style={s.questionRow}>
        <View style={s.qBadge}>
          <Text style={s.qBadgeText}>?</Text>
        </View>
        <Text style={s.questionText}>{question}</Text>
      </View>

      <TextInput
        value={entry}
        onChangeText={setEntry}
        multiline
        placeholder="Write freely. This stays on your device."
        placeholderTextColor={C.text3}
        style={s.textarea}
      />

      <View style={s.actionRow}>
        <Pressable
          style={({ pressed }) => [s.saveBtn, pressed && { opacity: 0.85 }]}
          onPress={() => {
            if (!entry.trim()) return;
            saveReflection(question, entry.trim());
            setEntry("");
          }}
        >
          <Text style={s.saveBtnText}>Save reflection</Text>
        </Pressable>

        <Pressable
          style={({ pressed }) => [s.newQBtn, pressed && { opacity: 0.75 }]}
          onPress={() => setQi((v) => v + 1)}
        >
          <Text style={s.newQBtnText}>New question ↻</Text>
        </Pressable>
      </View>
    </View>
  );
}

function RecentReflections({ reflections }) {
  if (!reflections?.length) return null;
  return (
    <View style={s.card}>
      <SectionLabel>Recent reflections</SectionLabel>
      <View style={{ marginTop: 4 }}>
        {reflections.slice(0, 3).map((item, i) => (
          <View key={item.id} style={[s.reflItem, i < Math.min(2, reflections.length - 1) && s.reflItemBorder]}>
            <Text style={s.reflQ}>{item.question}</Text>
            <Text style={s.reflA}>{item.answer}</Text>
          </View>
        ))}
      </View>
    </View>
  );
}

// ─── Main screen ──────────────────────────────────────────────────────────────

export function PlanScreen() {
  const {
    user, dailyTask, planCategories, reflections,
    activatePlan, completeToday, saveReflection, loading,
  } = useAppState();

  if (!user) return <WelcomeScreen />;

  const activeCategory = planCategories.find((c) => c.name === dailyTask?.category) ?? planCategories[0];
  const totalDays = dailyTask?.total_days ?? 7;

  const days = useMemo(() =>
    Array.from({ length: totalDays }, (_, i) => {
      const day = i + 1;
      return {
        day,
        complete: day < (dailyTask?.day ?? 1) || (day === dailyTask?.day && Boolean(dailyTask?.is_completed)),
        current: day === (dailyTask?.day ?? 1),
      };
    }), [dailyTask, totalDays]);

  const progress = Math.min((days.filter((d) => d.complete).length / totalDays) * 100, 100);

  return (
    <SafeAreaView style={s.safeArea} edges={['top']}>
    <ScrollView
      style={s.screen}
      contentContainerStyle={s.screenContent}
      showsVerticalScrollIndicator={false}
    >
      {/* Header */}
      <View style={s.topBar}>
        <View>
          <Text style={s.greeting}>Good morning</Text>
          <Text style={s.pageTitle}>Your{" "}
            <Text style={s.pageTitleAccent}>7-day</Text>
            {"\n"}journey
          </Text>
        </View>
        <View style={s.avatar}>
          <Text style={{ fontSize: 20 }}>🌱</Text>
        </View>
      </View>

      <HeroCard
        dailyTask={dailyTask}
        activeCategory={activeCategory}
        days={days}
        progress={progress}
        loading={loading}
        completeToday={completeToday}
      />

      <WeekCard days={days} />

      <FocusCard
        planCategories={planCategories}
        activeCategory={activeCategory}
        activatePlan={activatePlan}
      />

      <ReflectionCard saveReflection={saveReflection} />

      <RecentReflections reflections={reflections} />
    </ScrollView>
    </SafeAreaView>
  );
}

// ─── Styles ───────────────────────────────────────────────────────────────────

const s = StyleSheet.create({
  safeArea: { flex: 1, backgroundColor: "#fbf9f6" },
  screen: { flex: 1, backgroundColor: C.bg },
  screenContent: { padding: 16, paddingBottom: 48, gap: 14 },

  // Header
  topBar: { flexDirection: "row", alignItems: "flex-start", justifyContent: "space-between", paddingVertical: 6, marginBottom: 4 },
  greeting: { fontSize: 11, color: C.text3, letterSpacing: 1.2, textTransform: "uppercase", fontFamily: "Inter_500Medium", fontWeight: "500", marginBottom: 2 },
  pageTitle: { fontFamily: "Newsreader_600SemiBold", fontSize: 30, color: C.text, lineHeight: 36 },
  pageTitleAccent: { color: C.primary, fontStyle: "italic" },
  avatar: { width: 44, height: 44, borderRadius: 22, backgroundColor: C.primaryLight, alignItems: "center", justifyContent: "center", borderWidth: 1.5, borderColor: C.border },

  // Shared card
  card: {
    backgroundColor: C.surface,
    borderRadius: 20,
    borderWidth: 1,
    borderColor: C.border,
    padding: 20,
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.06,
    shadowRadius: 8,
    elevation: 2,
  },
  sectionLabel: {
    fontSize: 11,
    color: C.text3,
    textTransform: "uppercase",
    letterSpacing: 1.2,
    fontWeight: "600",
    marginBottom: 14,
  },

  // Hero card
  heroCard: {
    borderRadius: 20,
    backgroundColor: C.heroBot,
    padding: 24,
    shadowColor: C.primary,
    shadowOffset: { width: 0, height: 6 },
    shadowOpacity: 0.25,
    shadowRadius: 16,
    elevation: 6,
  },
  heroTag: { flexDirection: "row", alignSelf: "flex-start", paddingHorizontal: 10, paddingVertical: 4, borderRadius: 30, backgroundColor: "rgba(255,255,255,0.12)", borderWidth: 1, borderColor: "rgba(255,255,255,0.18)", marginBottom: 14 },
  heroTagText: { fontSize: 11, fontWeight: "600", letterSpacing: 1, color: "rgba(255,255,255,0.85)" },
  heroDay: { fontSize: 26, fontFamily: "Newsreader_600SemiBold", color: "#fff", lineHeight: 32, marginBottom: 8 },
  heroDesc: { fontSize: 14, color: "rgba(255,255,255,0.65)", lineHeight: 22 },
  progressWrap: { marginTop: 20 },
  progressLabelRow: { flexDirection: "row", justifyContent: "space-between", alignItems: "center", marginBottom: 8 },
  progressPct: { fontSize: 22, fontWeight: "700", color: "#fff" },
  progressOf: { fontSize: 12, color: "rgba(255,255,255,0.5)" },
  progressTrack: { height: 6, borderRadius: 3, backgroundColor: "rgba(255,255,255,0.15)", overflow: "hidden" },
  progressFill: { height: "100%", borderRadius: 3, backgroundColor: C.primaryMid },
  completeBtn: { marginTop: 18, backgroundColor: "#fff", borderRadius: 12, padding: 14, alignItems: "center" },
  completeBtnText: { fontSize: 14, fontWeight: "700", color: C.primary },

  // Week
  weekStrip: { flexDirection: "row", justifyContent: "space-between" },
  dayChip: { flex: 1, alignItems: "center", gap: 5 },
  dayName: { fontSize: 10, color: C.text3, fontWeight: "600", textTransform: "uppercase" },
  dayDot: { width: "85%", aspectRatio: 1, borderRadius: 10, backgroundColor: C.surface2, alignItems: "center", justifyContent: "center", borderWidth: 1.5, borderColor: "transparent" },
  dayDotDone: { backgroundColor: C.primaryLight, borderColor: C.primaryMid },
  dayDotCurrent: { backgroundColor: C.primary, borderColor: C.primary },
  dayDotCheck: { fontSize: 11, color: C.primary, fontWeight: "700" },
  dayDotNum: { fontSize: 12, fontWeight: "600", color: C.text3 },

  // Focus
  focusGrid: { flexDirection: "row", flexWrap: "wrap", gap: 8 },
  focusChip: { paddingHorizontal: 16, paddingVertical: 9, borderRadius: 30, borderWidth: 1.5, borderColor: C.border, backgroundColor: C.surface },
  focusChipActive: { backgroundColor: C.primary, borderColor: C.primary },
  focusChipText: { fontSize: 13, fontWeight: "500", color: C.text2 },
  focusChipTextActive: { color: "#fff" },

  // Reflection
  questionRow: { flexDirection: "row", alignItems: "flex-start", gap: 10, marginBottom: 14 },
  qBadge: { width: 26, height: 26, borderRadius: 13, backgroundColor: C.primaryLight, alignItems: "center", justifyContent: "center", flexShrink: 0 },
  qBadgeText: { fontSize: 13, fontWeight: "700", color: C.primary },
  questionText: { flex: 1, fontSize: 15, fontWeight: "600", color: C.text, lineHeight: 23 },
  textarea: {
    minHeight: 110, borderRadius: 14, backgroundColor: C.surface2,
    borderWidth: 1.5, borderColor: C.border, paddingHorizontal: 16,
    paddingVertical: 14, fontSize: 14, color: C.text, lineHeight: 22,
    textAlignVertical: "top", marginBottom: 12,
  },
  actionRow: { flexDirection: "row", gap: 10 },
  saveBtn: { flex: 1, backgroundColor: C.primary, borderRadius: 12, padding: 13, alignItems: "center" },
  saveBtnText: { fontSize: 14, fontWeight: "700", color: "#fff" },
  newQBtn: { paddingHorizontal: 14, paddingVertical: 13, borderRadius: 12, backgroundColor: C.surface2, borderWidth: 1.5, borderColor: C.border },
  newQBtnText: { fontSize: 13, fontWeight: "500", color: C.text2 },

  // Recent reflections
  reflItem: { paddingVertical: 13 },
  reflItemBorder: { borderBottomWidth: 1, borderBottomColor: C.border },
  reflQ: { fontSize: 12, fontWeight: "700", color: C.primary, letterSpacing: 0.3, marginBottom: 5 },
  reflA: { fontSize: 14, color: C.text2, lineHeight: 21 },
});
