import React, { useEffect, useMemo, useRef, useState } from "react";
import {
  Animated,
  Easing,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  View,
} from "react-native";
import {
  setAudioModeAsync,
  useAudioPlayer,
  useAudioPlayerStatus,
} from "expo-audio";

// ─── Design tokens ────────────────────────────────────────────────────────────
const C = {
  bg: "#F7F5F0",
  surface: "#FFFFFF",
  surface2: "#F0EDE7",
  surface3: "#E8E4DC",
  border: "#E8E3DA",
  border2: "rgba(0,0,0,0.10)",
  primary: "#2D6A4F",
  primaryLight: "#D8EFE3",
  primaryMid: "#52B788",
  heroTop: "#1B4332",
  heroBot: "#2D6A4F",
  text: "#1A1A18",
  text2: "#6B6860",
  text3: "#A8A49E",
};

const TRACKS = [
  {
    title: "Gentle Rain",
    desc: "Soft rain on a window",
    emoji: "🌧",
    color: "#4A9B7F",
    url: "https://actions.google.com/sounds/v1/water/rain_on_roof.ogg",
  },
  {
    title: "Ocean Drift",
    desc: "Rhythmic waves on shore",
    emoji: "🌊",
    color: "#3B82C4",
    url: "https://actions.google.com/sounds/v1/water/waves_crashing_on_rocks.ogg",
  },
  {
    title: "Forest Breath",
    desc: "Birds and rustling leaves",
    emoji: "🌲",
    color: "#5A9B52",
    url: "https://actions.google.com/sounds/v1/ambient/morning_forest.ogg",
  },
  {
    title: "Firelight",
    desc: "Warm crackling fire",
    emoji: "🔥",
    color: "#C4693B",
    url: "https://actions.google.com/sounds/v1/ambient/fireplace.ogg",
  },
  {
    title: "Soft Wind",
    desc: "Gentle breeze through trees",
    emoji: "🍃",
    color: "#82A860",
    url: "https://actions.google.com/sounds/v1/ambient/wind_through_trees.ogg",
  },
  {
    title: "Singing Bowl",
    desc: "Tibetan bowl resonance",
    emoji: "🪘",
    color: "#9B7B4A",
    url: "https://actions.google.com/sounds/v1/ambient/singing_bowl.ogg",
  },
];

const TIMERS = [5, 10, 20, 30, 60];

function Orb({ color, emoji, playing }: any) {
  const pulse = useRef(new Animated.Value(1)).current;
  const ring = useRef(new Animated.Value(1)).current;

  useEffect(() => {
    const speed = playing ? 2800 : 5000;

    const pulseAnim = Animated.loop(
      Animated.sequence([
        Animated.timing(pulse, {
          toValue: 1.07,
          duration: speed,
          easing: Easing.inOut(Easing.ease),
          useNativeDriver: true,
        }),
        Animated.timing(pulse, {
          toValue: 1,
          duration: speed,
          easing: Easing.inOut(Easing.ease),
          useNativeDriver: true,
        }),
      ])
    );

    const ringAnim = Animated.loop(
      Animated.sequence([
        Animated.timing(ring, {
          toValue: 1.14,
          duration: speed + 400,
          easing: Easing.inOut(Easing.ease),
          useNativeDriver: true,
        }),
        Animated.timing(ring, {
          toValue: 1,
          duration: speed + 400,
          easing: Easing.inOut(Easing.ease),
          useNativeDriver: true,
        }),
      ])
    );

    pulseAnim.start();
    ringAnim.start();

    return () => {
      pulseAnim.stop();
      ringAnim.stop();
    };
  }, [playing, pulse, ring]);

  return (
    <View style={s.orbArea}>
      <Animated.View
        style={[s.orbRing, { borderColor: color, transform: [{ scale: ring }] }]}
      />
      <Animated.View
        style={[
          s.orbRingInner,
          { borderColor: color, transform: [{ scale: pulse }] },
        ]}
      />
      <Animated.View style={[s.orbCore, { transform: [{ scale: pulse }] }]}>
        <Text style={s.orbEmoji}>{emoji}</Text>
      </Animated.View>
    </View>
  );
}

function Waveform({ playing }: any) {
  const bars = useRef(
    Array.from({ length: 24 }, () => new Animated.Value(4))
  ).current;

  useEffect(() => {
    const anims = bars.map((bar) =>
      Animated.loop(
        Animated.sequence([
          Animated.timing(bar, {
            toValue: playing ? 8 + Math.random() * 18 : 4,
            duration: 200 + Math.random() * 300,
            useNativeDriver: false,
          }),
          Animated.timing(bar, {
            toValue: playing ? 4 + Math.random() * 10 : 4,
            duration: 200 + Math.random() * 300,
            useNativeDriver: false,
          }),
        ])
      )
    );

    anims.forEach((a) => a.start());

    return () => anims.forEach((a) => a.stop());
  }, [playing, bars]);

  return (
    <View style={s.waveform}>
      {bars.map((bar, i) => (
        <Animated.View
          key={i}
          style={[s.waveBar, { height: bar, opacity: playing ? 0.85 : 0.3 }]}
        />
      ))}
    </View>
  );
}

function ProgressBar({ color, progress, elapsed }: any) {
  const fmt = (sec: number) =>
    `${Math.floor(sec / 60)}:${String(sec % 60).padStart(2, "0")}`;

  return (
    <View style={s.progressArea}>
      <Text style={s.progTime}>{fmt(elapsed)}</Text>
      <View style={s.progTrack}>
        <View
          style={[
            s.progFill,
            {
              width: `${progress}%`,
              backgroundColor: color,
            },
          ]}
        />
      </View>
      <Text style={s.progTime}>∞</Text>
    </View>
  );
}

function TrackItem({ track, isActive, isPlaying, onPress }: any) {
  return (
    <Pressable
      onPress={onPress}
      style={({ pressed }) => [
        s.trackItem,
        isActive && s.trackItemActive,
        pressed && { opacity: 0.8 },
      ]}
    >
      <View style={[s.trackIcon, isActive && s.trackIconActive]}>
        <Text style={s.trackEmoji}>{track.emoji}</Text>
      </View>

      <View style={s.trackInfo}>
        <Text style={[s.trackName, isActive && s.trackNameActive]}>
          {track.title}
        </Text>
        <Text style={s.trackDesc}>{track.desc}</Text>
      </View>

      <View style={[s.trackPlayIcon, isActive && s.trackPlayIconActive]}>
        <Text style={{ color: isActive ? C.primary : C.text2, fontSize: 10 }}>
          {isActive && isPlaying ? "⏸" : "▶"}
        </Text>
      </View>
    </Pressable>
  );
}

export function MeditateScreen() {
  const [activeIdx, setActiveIdx] = useState(0);
  const [timerIdx, setTimerIdx] = useState(1);
  const [elapsed, setElapsed] = useState(0);
  const [progress, setProgress] = useState(0);

  const intervalRef = useRef<ReturnType<typeof setInterval> | null>(null);

  const track = TRACKS[activeIdx];

  // ✅ This is the missing player
  const player = useAudioPlayer(track.url, {
    updateInterval: 500,
    downloadFirst: false,
  });

  const status = useAudioPlayerStatus(player);
  const playing = !!status?.playing;

  useEffect(() => {
    setAudioModeAsync({
      playsInSilentMode: true,
      interruptionMode: "mixWithOthers",
    });
  }, []);

  useEffect(() => {
    if (playing) {
      if (intervalRef.current) clearInterval(intervalRef.current);

      intervalRef.current = setInterval(() => {
        setElapsed((e) => e + 1);
        setProgress((p) => Math.min(p + 0.25, 100));
      }, 1000);
    } else if (intervalRef.current) {
      clearInterval(intervalRef.current);
      intervalRef.current = null;
    }

    return () => {
      if (intervalRef.current) clearInterval(intervalRef.current);
    };
  }, [playing]);

  const togglePlay = () => {
    if (playing) {
      player.pause();
    } else {
      player.play();
    }
  };

  const selectTrack = (index: number) => {
    const selectedTrack = TRACKS[index];

    player.pause();
    player.replace(selectedTrack.url);

    setActiveIdx(index);
    setElapsed(0);
    setProgress(0);
  };

  const goPrevious = () => {
    const nextIndex = activeIdx === 0 ? TRACKS.length - 1 : activeIdx - 1;
    selectTrack(nextIndex);
  };

  const goNext = () => {
    const nextIndex = activeIdx === TRACKS.length - 1 ? 0 : activeIdx + 1;
    selectTrack(nextIndex);
  };

  return (
    <ScrollView
      style={s.screen}
      contentContainerStyle={s.content}
      showsVerticalScrollIndicator={false}
    >
      <View style={s.topBar}>
        <View>
          <Text style={s.topSub}>Soundscape</Text>
          <Text style={s.topTitle}>
            Medi
            <Text style={[s.topTitleItalic, { color: track.color }]}>tate</Text>
          </Text>
        </View>

        <View style={s.sessionBadge}>
          <Text style={s.sessionNum}>
            {Math.floor(elapsed / 60)}:{String(elapsed % 60).padStart(2, "0")}
          </Text>
          <Text style={s.sessionLabel}>Session time</Text>
        </View>
      </View>

      <View style={[s.hero, { shadowColor: track.color }]}>
        <View
          style={[
            s.heroTag,
            {
              backgroundColor: `${track.color}18`,
              borderColor: `${track.color}40`,
            },
          ]}
        >
          <Text style={[s.heroTagText, { color: track.color }]}>
            {track.emoji} {track.title}
          </Text>
        </View>

        <Orb color={track.color} emoji={track.emoji} playing={playing} />

        <Text style={s.heroTitle}>{track.title}</Text>
        <Text style={s.heroDesc}>{track.desc}</Text>

        <Waveform color={track.color} playing={playing} />

        <View style={s.controls}>
          <Pressable style={s.ctrlBtn} onPress={goPrevious}>
            <Text style={{ color: C.text2, fontSize: 16 }}>⏮</Text>
          </Pressable>

          <Pressable style={s.playBtn} onPress={togglePlay}>
            <Text style={s.playBtnText}>{playing ? "⏸" : "▶"}</Text>
          </Pressable>

          <Pressable style={s.ctrlBtn} onPress={goNext}>
            <Text style={{ color: C.text2, fontSize: 16 }}>⏭</Text>
          </Pressable>
        </View>

        <ProgressBar color={track.color} progress={progress} elapsed={elapsed} />

        <View style={s.volRow}>
          <Text style={s.volIcon}>🔈</Text>
          <View style={s.volTrack}>
            <View
              style={[
                s.volFill,
                {
                  width: "65%",
                  backgroundColor: track.color,
                },
              ]}
            />
          </View>
          <Text style={s.volIcon}>🔊</Text>
        </View>
      </View>

      <View style={s.card}>
        <Text style={s.secLabel}>Soundscapes</Text>

        <View style={s.trackList}>
          {TRACKS.map((t, i) => (
            <TrackItem
              key={t.title}
              track={t}
              isActive={i === activeIdx}
              isPlaying={playing}
              onPress={() => selectTrack(i)}
            />
          ))}
        </View>
      </View>

      <View style={s.card}>
        <Text style={s.secLabel}>Session timer</Text>

        <View style={s.timerGrid}>
          {TIMERS.map((min, i) => {
            const isActive = i === timerIdx;

            return (
              <Pressable
                key={min}
                style={[
                  s.timerChip,
                  isActive && {
                    backgroundColor: `${track.color}18`,
                    borderColor: track.color,
                  },
                ]}
                onPress={() => setTimerIdx(i)}
              >
                <Text style={[s.timerNum, isActive && { color: track.color }]}>
                  {min}
                </Text>
                <Text style={[s.timerLabel, isActive && { color: track.color }]}>
                  min
                </Text>
              </Pressable>
            );
          })}
        </View>
      </View>
    </ScrollView>
  );
}

const s = StyleSheet.create({
  screen: { flex: 1, backgroundColor: C.bg },
  content: { padding: 16, paddingBottom: 56, gap: 14 },

  topBar: {
    flexDirection: "row",
    alignItems: "flex-end",
    justifyContent: "space-between",
    paddingVertical: 6,
    marginBottom: 4,
  },
  topSub: {
    fontSize: 11,
    color: C.text3,
    letterSpacing: 1.4,
    textTransform: "uppercase",
    fontWeight: "600",
    marginBottom: 2,
  },
  topTitle: {
    fontSize: 34,
    fontWeight: "700",
    color: C.text,
    letterSpacing: -0.5,
    lineHeight: 38,
  },
  topTitleItalic: { fontStyle: "italic" },
  sessionBadge: { alignItems: "flex-end" },
  sessionNum: {
    fontSize: 22,
    fontWeight: "700",
    color: C.text,
    letterSpacing: -1,
  },
  sessionLabel: {
    fontSize: 10,
    color: C.text3,
    textTransform: "uppercase",
    letterSpacing: 0.8,
    marginTop: 2,
  },

  hero: {
    backgroundColor: C.heroBot,
    borderRadius: 22,
    padding: 24,
    alignItems: "center",
    shadowColor: C.primary,
    shadowOffset: { width: 0, height: 6 },
    shadowOpacity: 0.25,
    shadowRadius: 18,
    elevation: 6,
  },
  heroTag: {
    flexDirection: "row",
    alignSelf: "flex-start",
    paddingHorizontal: 12,
    paddingVertical: 5,
    borderRadius: 30,
    borderWidth: 1,
    marginBottom: 18,
  },
  heroTagText: {
    fontSize: 11,
    fontWeight: "700",
    letterSpacing: 0.8,
  },
  heroTitle: {
    fontSize: 26,
    fontWeight: "700",
    color: "#fff",
    marginBottom: 6,
    letterSpacing: -0.4,
  },
  heroDesc: {
    fontSize: 13,
    color: "rgba(255,255,255,0.6)",
    lineHeight: 20,
    marginBottom: 20,
  },

  orbArea: {
    width: 180,
    height: 180,
    alignItems: "center",
    justifyContent: "center",
    marginBottom: 20,
  },
  orbRing: {
    position: "absolute",
    width: 220,
    height: 220,
    borderRadius: 110,
    borderWidth: 1,
    opacity: 0.25,
  },
  orbRingInner: {
    position: "absolute",
    width: 195,
    height: 195,
    borderRadius: 98,
    borderWidth: 1,
    opacity: 0.35,
  },
  orbCore: {
    width: 165,
    height: 165,
    borderRadius: 83,
    backgroundColor: "rgba(255,255,255,0.10)",
    borderWidth: 1,
    borderColor: "rgba(255,255,255,0.15)",
    alignItems: "center",
    justifyContent: "center",
    shadowColor: "#fff",
    shadowOffset: { width: 0, height: 0 },
    shadowOpacity: 0.06,
    shadowRadius: 24,
    elevation: 3,
  },
  orbEmoji: { fontSize: 60 },

  waveform: {
    flexDirection: "row",
    gap: 3,
    alignItems: "center",
    height: 34,
    marginBottom: 20,
  },
  waveBar: {
    width: 3,
    borderRadius: 2,
    minHeight: 4,
    backgroundColor: "rgba(255,255,255,0.5)",
  },

  controls: {
    flexDirection: "row",
    alignItems: "center",
    gap: 18,
    marginBottom: 18,
  },
  ctrlBtn: {
    width: 44,
    height: 44,
    borderRadius: 22,
    backgroundColor: "rgba(255,255,255,0.1)",
    borderWidth: 1,
    borderColor: "rgba(255,255,255,0.18)",
    alignItems: "center",
    justifyContent: "center",
  },
  playBtn: {
    width: 66,
    height: 66,
    borderRadius: 33,
    backgroundColor: "#fff",
    alignItems: "center",
    justifyContent: "center",
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.15,
    shadowRadius: 12,
    elevation: 6,
  },
  playBtnText: {
    fontSize: 22,
    color: C.primary,
  },

  progressArea: {
    flexDirection: "row",
    alignItems: "center",
    gap: 10,
    width: "100%",
    marginBottom: 14,
  },
  progTime: {
    fontSize: 11,
    color: "rgba(255,255,255,0.45)",
    width: 30,
  },
  progTrack: {
    flex: 1,
    height: 3,
    backgroundColor: "rgba(255,255,255,0.15)",
    borderRadius: 2,
    overflow: "hidden",
  },
  progFill: {
    height: "100%",
    borderRadius: 2,
  },

  volRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: 10,
    width: "100%",
  },
  volIcon: {
    fontSize: 14,
    width: 20,
    textAlign: "center",
  },
  volTrack: {
    flex: 1,
    height: 4,
    backgroundColor: "rgba(255,255,255,0.15)",
    borderRadius: 2,
    overflow: "hidden",
  },
  volFill: {
    height: "100%",
    borderRadius: 2,
  },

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
  secLabel: {
    fontSize: 11,
    color: C.text3,
    textTransform: "uppercase",
    letterSpacing: 1.2,
    fontWeight: "600",
    marginBottom: 14,
  },

  trackList: { gap: 8 },
  trackItem: {
    flexDirection: "row",
    alignItems: "center",
    gap: 13,
    padding: 13,
    borderRadius: 14,
    backgroundColor: C.surface2,
    borderWidth: 1.5,
    borderColor: "transparent",
  },
  trackItemActive: {
    backgroundColor: C.primaryLight,
    borderColor: C.primaryMid,
  },
  trackIcon: {
    width: 46,
    height: 46,
    borderRadius: 12,
    alignItems: "center",
    justifyContent: "center",
    borderWidth: 1,
    borderColor: C.border,
    backgroundColor: C.surface,
  },
  trackIconActive: {
    backgroundColor: "rgba(45,106,79,0.1)",
    borderColor: "rgba(82,183,136,0.3)",
  },
  trackEmoji: { fontSize: 22 },
  trackInfo: { flex: 1 },
  trackName: {
    fontSize: 14,
    fontWeight: "600",
    color: C.text,
    marginBottom: 2,
  },
  trackNameActive: { color: C.primary },
  trackDesc: { fontSize: 12, color: C.text2 },
  trackPlayIcon: {
    width: 30,
    height: 30,
    borderRadius: 15,
    borderWidth: 1.5,
    borderColor: C.border2,
    backgroundColor: C.surface,
    alignItems: "center",
    justifyContent: "center",
  },
  trackPlayIconActive: {
    borderColor: C.primaryMid,
    backgroundColor: C.primaryLight,
  },

  timerGrid: {
    flexDirection: "row",
    gap: 8,
  },
  timerChip: {
    flex: 1,
    paddingVertical: 12,
    borderRadius: 12,
    backgroundColor: C.surface2,
    borderWidth: 1.5,
    borderColor: "transparent",
    alignItems: "center",
  },
  timerNum: {
    fontSize: 18,
    fontWeight: "700",
    color: C.text,
  },
  timerLabel: {
    fontSize: 10,
    color: C.text3,
    textTransform: "uppercase",
    letterSpacing: 0.6,
    marginTop: 1,
  },
});