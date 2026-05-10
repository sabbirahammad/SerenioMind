import React, { useEffect, useRef, useState } from "react";
import {
  Animated,
  Dimensions,
  PanResponder,
  Pressable,
  StyleSheet,
  Text,
  View,
} from "react-native";
import { Ionicons } from "@expo/vector-icons";
import { colors } from "../../theme/tokens";

const { width, height } = Dimensions.get("window");

interface Bubble {
  id: number;
  x: Animated.Value;
  y: Animated.Value;
  scale: Animated.Value;
  opacity: Animated.Value;
}

export function BubblePopGame() {
  const [bubbles, setBubbles] = useState<Bubble[]>([]);
  const [score, setScore] = useState(0);
  const bubbleIdRef = useRef(0);

  const createBubble = () => {
    const id = bubbleIdRef.current++;
    const startX = Math.random() * (width - 60);
    const bubble: Bubble = {
      id,
      x: new Animated.Value(startX),
      y: new Animated.Value(height),
      scale: new Animated.Value(1),
      opacity: new Animated.Value(1),
    };

    setBubbles(prev => [...prev, bubble]);

    // Animate bubble rising
    Animated.parallel([
      Animated.timing(bubble.y, {
        toValue: -60,
        duration: 3000 + Math.random() * 2000,
        useNativeDriver: true,
      }),
      Animated.timing(bubble.x, {
        toValue: startX + (Math.random() - 0.5) * 100,
        duration: 3000 + Math.random() * 2000,
        useNativeDriver: true,
      }),
    ]).start(() => {
      // Remove bubble when it reaches top
      setBubbles(prev => prev.filter(b => b.id !== id));
    });
  };

  const popBubble = (bubble: Bubble) => {
    Animated.parallel([
      Animated.timing(bubble.scale, {
        toValue: 0,
        duration: 200,
        useNativeDriver: true,
      }),
      Animated.timing(bubble.opacity, {
        toValue: 0,
        duration: 200,
        useNativeDriver: true,
      }),
    ]).start(() => {
      setBubbles(prev => prev.filter(b => b.id !== bubble.id));
      setScore(prev => prev + 1);
    });
  };

  useEffect(() => {
    const interval = setInterval(createBubble, 800);
    return () => clearInterval(interval);
  }, []);

  return (
    <View style={styles.container}>
      <View style={styles.header}>
        <Text style={styles.title}>Bubble Pop</Text>
        <Text style={styles.score}>Score: {score}</Text>
      </View>

      <View style={styles.gameArea}>
        {bubbles.map(bubble => (
          <Animated.View
            key={bubble.id}
            style={[
              styles.bubble,
              {
                transform: [
                  { translateX: bubble.x },
                  { translateY: bubble.y },
                  { scale: bubble.scale },
                ],
                opacity: bubble.opacity,
              },
            ]}
          >
            <Pressable
              style={styles.bubblePressable}
              onPress={() => popBubble(bubble)}
            >
              <View style={styles.bubbleContent}>
                <Ionicons name="radio-button-on" size={30} color="white" />
              </View>
            </Pressable>
          </Animated.View>
        ))}
      </View>

      <View style={styles.instructions}>
        <Text style={styles.instructionText}>Tap the bubbles to pop them!</Text>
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
  score: {
    fontFamily: "Inter_600SemiBold",
    fontSize: 20,
    color: colors.primary,
  },
  gameArea: {
    flex: 1,
    position: "relative",
  },
  bubble: {
    position: "absolute",
    width: 50,
    height: 50,
  },
  bubblePressable: {
    width: "100%",
    height: "100%",
  },
  bubbleContent: {
    width: "100%",
    height: "100%",
    borderRadius: 25,
    backgroundColor: "rgba(122, 207, 219, 0.8)",
    alignItems: "center",
    justifyContent: "center",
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
  },
});