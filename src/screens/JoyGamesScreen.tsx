import React, { useMemo, useState } from "react";
import {
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  View,
} from "react-native";
import { Ionicons, MaterialCommunityIcons } from "@expo/vector-icons";
import { colors, radius } from "../theme/tokens";

const categories = ["All", "Calming", "Focus", "Fun"] as const;
type Category = (typeof categories)[number];

type JoyGame = {
  id: string;
  title: string;
  description: string;
  category: Exclude<Category, "All">;
  icon: keyof typeof MaterialCommunityIcons.glyphMap;
  iconColor: string;
  iconBg: string;
};

const joyGames: JoyGame[] = [
  {
    id: "bubble-pop",
    title: "Bubble Pop",
    description: "Pop rising bubbles — simple and satisfying",
    category: "Calming",
    icon: "circle-outline",
    iconColor: colors.primary,
    iconBg: colors.surface,
  },
  {
    id: "color-match",
    title: "Color Match",
    description: "Flip cards and find matching colors",
    category: "Focus",
    icon: "palette-outline",
    iconColor: colors.primary,
    iconBg: colors.surface,
  },
  {
    id: "breath-catch",
    title: "Breath Catch",
    description: "Follow the breathing bubble and tap on transitions",
    category: "Calming",
    icon: "weather-windy",
    iconColor: colors.primary,
    iconBg: colors.surface,
  },
  {
    id: "gratitude-jar",
    title: "Gratitude Jar",
    description: "Collect happy moments, revisit them anytime",
    category: "Fun",
    icon: "heart-outline",
    iconColor: colors.primary,
    iconBg: colors.surface,
  },
];

function GameCard({ game, onPress }: { game: JoyGame; onPress: () => void }) {
  const [pressed, setPressed] = useState(false);

  return (
    <Pressable
      onPressIn={() => setPressed(true)}
      onPressOut={() => setPressed(false)}
      onPress={onPress}
      style={[styles.card, pressed && styles.cardPressed]}
    >
      <View style={styles.cardHead}>
        <View style={[styles.cardIcon, { backgroundColor: game.iconBg }]}>
          <MaterialCommunityIcons
            name={game.icon}
            size={25}
            color={game.iconColor}
          />
        </View>

        <View style={styles.badge}>
          <Text style={styles.badgeText}>{game.category}</Text>
        </View>
      </View>

      <Text style={styles.cardTitle}>{game.title}</Text>
      <Text style={styles.cardDesc}>{game.description}</Text>

      <View style={styles.cardFoot}>
        <View style={styles.arrCircle}>
          <Ionicons
            name="arrow-forward"
            size={16}
            color={colors.onBackground}
          />
        </View>
      </View>
    </Pressable>
  );
}

export function JoyGamesScreen({ navigation }: any) {
  const [active, setActive] = useState<Category>("All");

  const filtered = useMemo(() => {
    if (active === "All") return joyGames;
    return joyGames.filter((game) => game.category === active);
  }, [active]);

  const idToRoute: Record<string, string> = {
    "bubble-pop": "BubblePopGame",
    "color-match": "ColorMatchGame",
    "breath-catch": "BreathCatchGame",
    "gratitude-jar": "GratitudeJarGame",
  };

  return (
    <View style={styles.root}>
      <ScrollView
        showsVerticalScrollIndicator={false}
        contentContainerStyle={styles.scroll}
      >
        <View style={styles.header}>
          <View style={styles.brand}>
            <MaterialCommunityIcons
              name="weather-night"
              size={32}
              color={colors.primary}
            />

            <View>
              <Text style={styles.brandMain}>Sleep</Text>
              <Text style={styles.brandSub}>Support</Text>
            </View>
          </View>

          <Pressable style={styles.iconBtn}>
            <Ionicons
              name="settings-outline"
              size={22}
              color={colors.onBackground}
            />
          </Pressable>
        </View>

        <View style={styles.hero}>
          <View style={styles.pillTag}>
            <MaterialCommunityIcons
              name="star-four-points-outline"
              size={13}
              color={colors.primary}
            />
            <Text style={styles.pillTagText}>Play & Recharge</Text>
          </View>

          <Text style={styles.heroTitle}>
            Joy{"\n"}
            <Text style={styles.heroEm}>Games</Text>
          </Text>

          <Text style={styles.heroSub}>
            Quick, calming activities to brighten your moment.
          </Text>
        </View>

        <ScrollView
          horizontal
          showsHorizontalScrollIndicator={false}
          contentContainerStyle={styles.chips}
        >
          {categories.map((cat) => {
            const on = cat === active;

            return (
              <Pressable
                key={cat}
                onPress={() => setActive(cat)}
                style={[styles.chip, on && styles.chipOn]}
              >
                <Text style={[styles.chipText, on && styles.chipTextOn]}>
                  {cat}
                </Text>
              </Pressable>
            );
          })}
        </ScrollView>

        <View style={styles.cards}>
          {filtered.map((game) => (
            <GameCard 
              key={game.id} 
              game={game} 
              onPress={() => navigation.navigate(idToRoute[game.id])} 
            />
          ))}
        </View>

        <View style={styles.statsRow}>
          <View style={styles.statCard}>
            <View style={styles.statIcon}>
              <MaterialCommunityIcons
                name="clock-outline"
                size={24}
                color={colors.primary}
              />
            </View>

            <View>
              <Text style={styles.statLabel}>Focus Time</Text>
              <Text style={styles.statValue}>12m</Text>
            </View>
          </View>

          <View style={styles.statCard}>
            <View style={styles.statIcon}>
              <MaterialCommunityIcons
                name="leaf-circle-outline"
                size={24}
                color={colors.primary}
              />
            </View>

            <View>
              <Text style={styles.statLabel}>Zen Level</Text>
              <Text style={styles.statValue}>High</Text>
            </View>
          </View>
        </View>

        <Pressable style={styles.windDown}>
          <View style={styles.wdOrb} />
          <View style={styles.wdOrb2} />

          <Text style={styles.wdLabel}>Tonight's Ritual</Text>
          <Text style={styles.wdTitle}>Daily Wind-down</Text>
          <Text style={styles.wdSub}>
            A personalized journey crafted just for you. Ready when you are.
          </Text>

          <View style={styles.wdBtn}>
            <Text style={styles.wdBtnText}>Begin</Text>
            <Ionicons
              name="arrow-forward"
              size={14}
              color={colors.background}
            />
          </View>
        </Pressable>
      </ScrollView>
    </View>
  );
}

const softBorder = "rgba(255,255,255,0.08)";

const styles = StyleSheet.create({
  root: {
    flex: 1,
    backgroundColor: colors.background,
  },

  scroll: {
    paddingBottom: 36,
  },

  header: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    paddingHorizontal: 22,
    paddingTop: 22,
    paddingBottom: 12,
    backgroundColor: colors.background,
  },

  brand: {
    flexDirection: "row",
    alignItems: "center",
    gap: 12,
  },

  brandMain: {
    fontFamily: "Newsreader_600SemiBold",
    fontSize: 25,
    lineHeight: 28,
    color: colors.onBackground,
  },

  brandSub: {
    fontFamily: "Newsreader_500Medium",
    fontSize: 19,
    lineHeight: 22,
    color: colors.mutedText,
  },

  iconBtn: {
    width: 42,
    height: 42,
    borderRadius: 999,
    backgroundColor: colors.surface,
    borderWidth: 1,
    borderColor: softBorder,
    alignItems: "center",
    justifyContent: "center",
  },

  hero: {
    paddingHorizontal: 22,
    paddingTop: 28,
    paddingBottom: 34,
    alignItems: "center",
    backgroundColor: colors.surface,
  },

  pillTag: {
    flexDirection: "row",
    alignItems: "center",
    gap: 6,
    backgroundColor: colors.surfaceTint,
    borderWidth: 1,
    borderColor: softBorder,
    borderRadius: 999,
    paddingHorizontal: 15,
    paddingVertical: 6,
    marginBottom: 18,
  },

  pillTagText: {
    fontFamily: "Inter_600SemiBold",
    fontSize: 11,
    letterSpacing: 1,
    color: colors.primary,
    textTransform: "uppercase",
  },

  heroTitle: {
    fontFamily: "Newsreader_600SemiBold",
    fontSize: 52,
    lineHeight: 54,
    color: colors.onBackground,
    textAlign: "center",
    marginBottom: 14,
  },

  heroEm: {
    color: colors.primary,
  },

  heroSub: {
    fontFamily: "Inter_400Regular",
    fontSize: 15,
    lineHeight: 24,
    color: colors.mutedText,
    textAlign: "center",
    maxWidth: 290,
  },

  chips: {
    flexDirection: "row",
    gap: 9,
    paddingHorizontal: 22,
    paddingTop: 26,
    paddingBottom: 24,
  },

  chip: {
    paddingHorizontal: 18,
    paddingVertical: 9,
    borderRadius: 999,
    borderWidth: 1,
    borderColor: softBorder,
    backgroundColor: colors.surface,
  },

  chipOn: {
    backgroundColor: colors.primary,
    borderColor: colors.primary,
  },

  chipText: {
    fontFamily: "Inter_600SemiBold",
    fontSize: 14,
    color: colors.mutedText,
  },

  chipTextOn: {
    color: colors.background,
  },

  cards: {
    paddingHorizontal: 22,
    gap: 14,
  },

  card: {
    backgroundColor: colors.surfaceTint,
    borderWidth: 1,
    borderColor: softBorder,
    borderRadius: radius.lg,
    padding: 22,
    paddingBottom: 18,
  },

  cardPressed: {
    backgroundColor: colors.surface,
    transform: [{ translateY: -2 }],
  },

  cardHead: {
    flexDirection: "row",
    alignItems: "flex-start",
    justifyContent: "space-between",
    marginBottom: 16,
  },

  cardIcon: {
    width: 52,
    height: 52,
    borderRadius: 16,
    alignItems: "center",
    justifyContent: "center",
  },

  badge: {
    paddingHorizontal: 11,
    paddingVertical: 5,
    borderRadius: 999,
    borderWidth: 1,
    borderColor: softBorder,
    backgroundColor: colors.surface,
  },

  badgeText: {
    fontFamily: "Inter_600SemiBold",
    fontSize: 10,
    letterSpacing: 0.8,
    color: colors.primary,
    textTransform: "uppercase",
  },

  cardTitle: {
    fontFamily: "Newsreader_600SemiBold",
    fontSize: 27,
    lineHeight: 32,
    color: colors.onBackground,
    marginBottom: 8,
  },

  cardDesc: {
    fontFamily: "Inter_400Regular",
    fontSize: 14,
    lineHeight: 22,
    color: colors.mutedText,
  },

  cardFoot: {
    alignItems: "flex-end",
    marginTop: 16,
  },

  arrCircle: {
    width: 34,
    height: 34,
    borderRadius: 999,
    backgroundColor: colors.surface,
    borderWidth: 1,
    borderColor: softBorder,
    alignItems: "center",
    justifyContent: "center",
  },

  statsRow: {
    flexDirection: "row",
    gap: 12,
    paddingHorizontal: 22,
    marginTop: 26,
  },

  statCard: {
    flex: 1,
    backgroundColor: colors.surfaceTint,
    borderWidth: 1,
    borderColor: softBorder,
    borderRadius: radius.lg,
    padding: 15,
    flexDirection: "row",
    alignItems: "center",
    gap: 12,
  },

  statIcon: {
    width: 42,
    height: 42,
    borderRadius: 13,
    backgroundColor: colors.surface,
    alignItems: "center",
    justifyContent: "center",
  },

  statLabel: {
    fontFamily: "Inter_600SemiBold",
    fontSize: 11,
    letterSpacing: 0.5,
    color: colors.mutedText,
    marginBottom: 3,
  },

  statValue: {
    fontFamily: "Newsreader_600SemiBold",
    fontSize: 23,
    lineHeight: 26,
    color: colors.onBackground,
  },

  windDown: {
    marginHorizontal: 22,
    marginTop: 26,
    borderRadius: radius.lg,
    backgroundColor: colors.surfaceTint,
    borderWidth: 1,
    borderColor: softBorder,
    padding: 26,
    paddingHorizontal: 24,
    overflow: "hidden",
  },

  wdOrb: {
    position: "absolute",
    bottom: -45,
    right: -45,
    width: 150,
    height: 150,
    borderRadius: 999,
    backgroundColor: colors.surface,
  },

  wdOrb2: {
    position: "absolute",
    top: -20,
    right: 80,
    width: 80,
    height: 80,
    borderRadius: 999,
    backgroundColor: colors.surface,
    opacity: 0.65,
  },

  wdLabel: {
    fontFamily: "Inter_600SemiBold",
    fontSize: 10,
    letterSpacing: 1.1,
    textTransform: "uppercase",
    color: colors.primary,
    marginBottom: 10,
  },

  wdTitle: {
    fontFamily: "Newsreader_600SemiBold",
    fontSize: 28,
    lineHeight: 32,
    color: colors.onBackground,
    marginBottom: 7,
  },

  wdSub: {
    fontFamily: "Inter_400Regular",
    fontSize: 14,
    lineHeight: 21,
    color: colors.mutedText,
    marginBottom: 17,
  },

  wdBtn: {
    flexDirection: "row",
    alignItems: "center",
    gap: 7,
    alignSelf: "flex-start",
    backgroundColor: colors.primary,
    borderRadius: 999,
    paddingHorizontal: 18,
    paddingVertical: 9,
  },

  wdBtnText: {
    fontFamily: "Inter_600SemiBold",
    fontSize: 13,
    color: colors.background,
  },
});