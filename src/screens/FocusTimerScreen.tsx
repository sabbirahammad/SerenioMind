import React, { useEffect, useState } from "react";
import { Pressable, StyleSheet, Text, View } from "react-native";
import { Body, Headline, Screen, SectionCard } from "../components/ui";
import { colors, radius } from "../theme/tokens";

const durations = {
  work: 25 * 60,
  short: 5 * 60,
  long: 15 * 60,
};

type Mode = keyof typeof durations;

export function FocusTimerScreen() {
  const [mode, setMode] = useState<Mode>("work");
  const [seconds, setSeconds] = useState(durations.work);
  const [running, setRunning] = useState(false);
  const [sessions, setSessions] = useState(0);

  useEffect(() => {
    if (!running) return;
    const id = setInterval(() => {
      setSeconds((value) => {
        if (value > 1) return value - 1;
        setRunning(false);
        if (mode === "work") {
          const nextSessions = sessions + 1;
          setSessions(nextSessions);
          const nextMode = nextSessions % 4 === 0 ? "long" : "short";
          setMode(nextMode);
          return durations[nextMode];
        }
        setMode("work");
        return durations.work;
      });
    }, 1000);
    return () => clearInterval(id);
  }, [running, mode, sessions]);

  const minutes = String(Math.floor(seconds / 60)).padStart(2, "0");
  const secs = String(seconds % 60).padStart(2, "0");
  const totalSeconds = durations[mode];
  const progress = ((totalSeconds - seconds) / totalSeconds) * 100;
  const circle = 2 * Math.PI * 90;
  const sessionDots = sessions % 4 === 0 && sessions > 0 ? 4 : sessions % 4;

  return (
    <Screen>
      <View style={{ marginTop: 10, gap: 8 }}>
        <Headline>Focus timer</Headline>
      </View>

      <SectionCard style={{ alignItems: "center" }}>
        <View style={styles.modeRow}>
          {(["work", "short", "long"] as Mode[]).map((item) => (
            <Pressable
              key={item}
              onPress={() => {
                setMode(item);
                setSeconds(durations[item]);
                setRunning(false);
              }}
            >
              <View style={[styles.modeChip, item === mode && styles.modeChipActive]}>
                <Text style={[styles.modeText, item === mode && styles.modeTextActive]}>
                  {item === "work" ? "Focus" : item === "short" ? "Short Break" : "Long Break"}
                </Text>
              </View>
            </Pressable>
          ))}
        </View>
        <View style={styles.timerWrap}>
          <View style={styles.timerCircleBase} />
          <View
            style={[
              styles.timerCircleProgress,
              {
                transform: [{ rotate: `${Math.max(progress, 1) * 3.6}deg` }],
              },
            ]}
          />
          <View style={styles.timerInner}>
            <Text style={styles.timer}>{minutes}:{secs}</Text>
            <Text style={styles.modeLabel}>
              {mode === "work" ? "Focus Time" : mode === "short" ? "Short Break" : "Long Break"}
            </Text>
          </View>
        </View>
        <View style={styles.actionRow}>
          <Pressable onPress={() => setRunning((value) => !value)} style={styles.primaryAction}>
            <Text style={styles.primaryActionText}>{running ? "Pause" : "Start"}</Text>
          </Pressable>
          <Pressable
            onPress={() => {
              setRunning(false);
              setSeconds(durations[mode]);
            }}
            style={styles.secondaryAction}
          >
            <Text style={styles.secondaryActionText}>Reset</Text>
          </Pressable>
        </View>
        <View style={styles.sessionDots}>
          {[1, 2, 3, 4].map((item) => (
            <View key={item} style={[styles.sessionDot, item <= sessionDots && styles.sessionDotActive]} />
          ))}
        </View>
        <Text style={styles.sessionMeta}>{sessions} focus session(s) completed</Text>
      </SectionCard>
    </Screen>
  );
}

const styles = StyleSheet.create({
  modeRow: {
    flexDirection: "row",
    flexWrap: "wrap",
    justifyContent: "center",
    gap: 10,
  },
  modeChip: {
    borderRadius: radius.full,
    paddingHorizontal: 14,
    paddingVertical: 10,
    backgroundColor: colors.surface,
  },
  modeChipActive: {
    backgroundColor: colors.primary,
  },
  modeText: {
    color: colors.onBackground,
    fontFamily: "Inter_500Medium",
    fontSize: 12,
  },
  modeTextActive: {
    color: colors.surfaceLowest,
  },
  timer: {
    fontFamily: "Newsreader_600SemiBold",
    fontSize: 54,
    color: colors.onBackground,
  },
  timerWrap: {
    width: 220,
    height: 220,
    marginTop: 28,
    marginBottom: 8,
    alignItems: "center",
    justifyContent: "center",
  },
  timerCircleBase: {
    position: "absolute",
    width: 200,
    height: 200,
    borderRadius: 100,
    borderWidth: 6,
    borderColor: colors.surface,
  },
  timerCircleProgress: {
    position: "absolute",
    width: 200,
    height: 200,
    borderRadius: 100,
    borderWidth: 6,
    borderColor: colors.primary,
    borderTopColor: "transparent",
    borderLeftColor: "transparent",
  },
  timerInner: {
    alignItems: "center",
    justifyContent: "center",
  },
  modeLabel: {
    marginTop: 4,
    color: colors.mutedText,
    fontFamily: "Inter_500Medium",
    fontSize: 14,
  },
  actionRow: {
    flexDirection: "row",
    gap: 12,
    marginTop: 26,
  },
  primaryAction: {
    borderRadius: radius.full,
    backgroundColor: colors.primary,
    paddingHorizontal: 24,
    paddingVertical: 14,
  },
  primaryActionText: {
    color: colors.surfaceLowest,
    fontFamily: "Inter_600SemiBold",
    fontSize: 14,
  },
  secondaryAction: {
    borderRadius: radius.full,
    borderWidth: 1,
    borderColor: colors.primary,
    paddingHorizontal: 24,
    paddingVertical: 14,
  },
  secondaryActionText: {
    color: colors.primary,
    fontFamily: "Inter_600SemiBold",
    fontSize: 14,
  },
  sessionMeta: {
    marginTop: 14,
    color: colors.mutedText,
    fontFamily: "Inter_500Medium",
    fontSize: 13,
  },
  sessionDots: {
    flexDirection: "row",
    gap: 8,
    marginTop: 18,
  },
  sessionDot: {
    width: 12,
    height: 12,
    borderRadius: 999,
    backgroundColor: colors.surface,
  },
  sessionDotActive: {
    backgroundColor: colors.primary,
  },
});
