import React, { useEffect, useRef, useState } from "react";
import {
  Animated,
  Dimensions,
  Pressable,
  StyleSheet,
  Text,
  View,
} from "react-native";
import { colors } from "../../theme/tokens";

const { width } = Dimensions.get("window");

export function BreathCatchGame() {
  const [phase, setPhase] = useState<"inhale" | "hold" | "exhale" | "complete">("inhale");
  const [score, setScore] = useState(0);
  const [round, setRound] = useState(1);
  const [isActive, setIsActive] = useState(false);
  const [message, setMessage] = useState("Tap to start breathing exercise");

  const bubbleScale = useRef(new Animated.Value(0.5)).current;
  const bubbleOpacity = useRef(new Animated.Value(0.8)).current;

  const inhaleDuration = 4000;
  const holdDuration = 2000;
  const exhaleDuration = 4000;

  const startBreathingCycle = () => {
    setIsActive(true);
    setPhase("inhale");
    setMessage("Breathe in slowly...");

    // Inhale phase - bubble grows
    Animated.parallel([
      Animated.timing(bubbleScale, {
        toValue: 1.5,
        duration: inhaleDuration,
        useNativeDriver: true,
      }),
      Animated.timing(bubbleOpacity, {
        toValue: 1,
        duration: inhaleDuration,
        useNativeDriver: true,
      }),
    ]).start(() => {
      setPhase("hold");
      setMessage("Hold your breath...");

      // Hold phase
      setTimeout(() => {
        setPhase("exhale");
        setMessage("Breathe out slowly...");

        // Exhale phase - bubble shrinks
        Animated.parallel([
          Animated.timing(bubbleScale, {
            toValue: 0.5,
            duration: exhaleDuration,
            useNativeDriver: true,
          }),
          Animated.timing(bubbleOpacity, {
            toValue: 0.8,
            duration: exhaleDuration,
            useNativeDriver: true,
          }),
        ]).start(() => {
          setRound(prev => prev + 1);
          if (round >= 3) {
            setPhase("complete");
            setMessage("Great job! Exercise complete.");
            setIsActive(false);
          } else {
            setPhase("inhale");
            startBreathingCycle();
          }
        });
      }, holdDuration);
    });
  };

  const handleBubblePress = () => {
    if (!isActive) {
      startBreathingCycle();
      return;
    }

    // Award points for tapping at transitions
    if (phase === "inhale" || phase === "exhale") {
      setScore(prev => prev + 10);
      setMessage("Perfect timing! +10 points");
    } else {
      setScore(prev => prev + 5);
      setMessage("Good! +5 points");
    }
  };

  const resetGame = () => {
    setPhase("inhale");
    setScore(0);
    setRound(1);
    setIsActive(false);
    setMessage("Tap to start breathing exercise");
    bubbleScale.setValue(0.5);
    bubbleOpacity.setValue(0.8);
  };

  return (
    <View style={styles.container}>
      <View style={styles.header}>
        <Text style={styles.title}>Breath Catch</Text>
        <View style={styles.stats}>
          <Text style={styles.scoreText}>Score: {score}</Text>
          <Text style={styles.roundText}>Round: {round}/3</Text>
        </View>
      </View>

      <View style={styles.gameArea}>
        <Pressable style={styles.bubbleContainer} onPress={handleBubblePress}>
          <Animated.View
            style={[
              styles.bubble,
              {
                transform: [{ scale: bubbleScale }],
                opacity: bubbleOpacity,
              },
            ]}
          >
            <Text style={styles.bubbleText}>
              {phase === "inhale" && "INHALE"}
              {phase === "hold" && "HOLD"}
              {phase === "exhale" && "EXHALE"}
              {phase === "complete" && "DONE"}
            </Text>
          </Animated.View>
        </Pressable>
      </View>

      <View style={styles.messageContainer}>
        <Text style={styles.messageText}>{message}</Text>
      </View>

      {phase === "complete" && (
        <View style={styles.completionContainer}>
          <Text style={styles.finalScoreText}>Final Score: {score}</Text>
          <Pressable style={styles.restartButton} onPress={resetGame}>
            <Text style={styles.restartButtonText}>Try Again</Text>
          </Pressable>
        </View>
      )}

      <View style={styles.instructions}>
        <Text style={styles.instructionText}>
          Follow the breathing bubble and tap for bonus points at transitions!
        </Text>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: colors.background,
  },
  header: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    paddingHorizontal: 24,
    paddingTop: 60,
    paddingBottom: 20,
  },
  title: {
    fontFamily: "Newsreader_600SemiBold",
    fontSize: 32,
    color: colors.onBackground,
  },
  stats: {
    alignItems: "flex-end",
  },
  scoreText: {
    fontFamily: "Inter_600SemiBold",
    fontSize: 18,
    color: colors.primary,
    marginBottom: 4,
  },
  roundText: {
    fontFamily: "Inter_400Regular",
    fontSize: 16,
    color: colors.mutedText,
  },
  gameArea: {
    flex: 1,
    justifyContent: "center",
    alignItems: "center",
    paddingHorizontal: 40,
  },
  bubbleContainer: {
    width: width * 0.8,
    height: width * 0.8,
    justifyContent: "center",
    alignItems: "center",
  },
  bubble: {
    width: "100%",
    height: "100%",
    borderRadius: width * 0.4,
    backgroundColor: "rgba(201, 206, 245, 0.6)",
    borderWidth: 3,
    borderColor: colors.primary,
    justifyContent: "center",
    alignItems: "center",
  },
  bubbleText: {
    fontFamily: "Newsreader_600SemiBold",
    fontSize: 24,
    color: colors.onBackground,
    textAlign: "center",
  },
  messageContainer: {
    alignItems: "center",
    paddingHorizontal: 24,
    paddingBottom: 20,
  },
  messageText: {
    fontFamily: "Inter_500Medium",
    fontSize: 18,
    color: colors.primary,
    textAlign: "center",
  },
  completionContainer: {
    alignItems: "center",
    paddingHorizontal: 24,
    paddingBottom: 20,
  },
  finalScoreText: {
    fontFamily: "Newsreader_600SemiBold",
    fontSize: 28,
    color: colors.onBackground,
    marginBottom: 20,
  },
  restartButton: {
    backgroundColor: colors.primary,
    paddingHorizontal: 32,
    paddingVertical: 16,
    borderRadius: 12,
  },
  restartButtonText: {
    fontFamily: "Inter_600SemiBold",
    fontSize: 18,
    color: colors.onBackground,
  },
  instructions: {
    paddingHorizontal: 24,
    paddingBottom: 40,
    alignItems: "center",
  },
  instructionText: {
    fontFamily: "Inter_400Regular",
    fontSize: 16,
    color: colors.mutedText,
    textAlign: "center",
    lineHeight: 24,
  },
});