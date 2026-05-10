import React, { useEffect, useState } from "react";
import {
  Pressable,
  StyleSheet,
  Text,
  View,
} from "react-native";
import { colors } from "../../theme/tokens";

const colorsList = [
  "#FF6B6B", "#4ECDC4", "#45B7D1", "#96CEB4",
  "#FFEAA7", "#DDA0DD", "#98D8C8", "#F7DC6F"
];

interface Card {
  id: number;
  color: string;
  isFlipped: boolean;
  isMatched: boolean;
}

export function ColorMatchGame() {
  const [cards, setCards] = useState<Card[]>([]);
  const [flippedCards, setFlippedCards] = useState<number[]>([]);
  const [moves, setMoves] = useState(0);
  const [matches, setMatches] = useState(0);

  const initializeGame = () => {
    const gameColors = [...colorsList, ...colorsList]; // Two of each color
    const shuffledCards = gameColors
      .sort(() => Math.random() - 0.5)
      .map((color, index) => ({
        id: index,
        color,
        isFlipped: false,
        isMatched: false,
      }));
    setCards(shuffledCards);
    setFlippedCards([]);
    setMoves(0);
    setMatches(0);
  };

  useEffect(() => {
    initializeGame();
  }, []);

  const handleCardPress = (cardId: number) => {
    if (flippedCards.length === 2) return;
    if (cards[cardId].isFlipped || cards[cardId].isMatched) return;

    const newFlippedCards = [...flippedCards, cardId];
    setFlippedCards(newFlippedCards);

    setCards(prev => prev.map(card =>
      card.id === cardId ? { ...card, isFlipped: true } : card
    ));

    if (newFlippedCards.length === 2) {
      setMoves(prev => prev + 1);

      const [first, second] = newFlippedCards;
      if (cards[first].color === cards[second].color) {
        // Match found
        setTimeout(() => {
          setCards(prev => prev.map(card =>
            card.id === first || card.id === second
              ? { ...card, isMatched: true }
              : card
          ));
          setMatches(prev => prev + 1);
          setFlippedCards([]);
        }, 1000);
      } else {
        // No match
        setTimeout(() => {
          setCards(prev => prev.map(card =>
            card.id === first || card.id === second
              ? { ...card, isFlipped: false }
              : card
          ));
          setFlippedCards([]);
        }, 1000);
      }
    }
  };

  const isGameComplete = matches === colorsList.length;

  return (
    <View style={styles.container}>
      <View style={styles.header}>
        <Text style={styles.title}>Color Match</Text>
        <View style={styles.stats}>
          <Text style={styles.statText}>Moves: {moves}</Text>
          <Text style={styles.statText}>Matches: {matches}/{colorsList.length}</Text>
        </View>
      </View>

      <View style={styles.gameBoard}>
        {cards.map(card => (
          <Pressable
            key={card.id}
            style={[
              styles.card,
              card.isFlipped || card.isMatched ? styles.cardFlipped : styles.cardHidden,
            ]}
            onPress={() => handleCardPress(card.id)}
            disabled={card.isMatched}
          >
            <View
              style={[
                styles.cardContent,
                { backgroundColor: card.isFlipped || card.isMatched ? card.color : colors.surface },
              ]}
            />
          </Pressable>
        ))}
      </View>

      {isGameComplete && (
        <View style={styles.completionMessage}>
          <Text style={styles.completionText}>Congratulations!</Text>
          <Text style={styles.completionSubtext}>You completed the game in {moves} moves</Text>
          <Pressable style={styles.restartButton} onPress={initializeGame}>
            <Text style={styles.restartButtonText}>Play Again</Text>
          </Pressable>
        </View>
      )}

      <View style={styles.instructions}>
        <Text style={styles.instructionText}>Flip cards to find matching colors!</Text>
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
  statText: {
    fontFamily: "Inter_600SemiBold",
    fontSize: 16,
    color: colors.primary,
    marginBottom: 4,
  },
  gameBoard: {
    flexDirection: "row",
    flexWrap: "wrap",
    justifyContent: "center",
    paddingHorizontal: 20,
    gap: 10,
  },
  card: {
    width: 70,
    height: 70,
    borderRadius: 8,
    overflow: "hidden",
  },
  cardHidden: {
    backgroundColor: colors.surfaceTint,
    borderWidth: 2,
    borderColor: colors.surface,
  },
  cardFlipped: {
    backgroundColor: "transparent",
    borderWidth: 2,
    borderColor: colors.primary,
  },
  cardContent: {
    flex: 1,
    borderRadius: 6,
  },
  completionMessage: {
    position: "absolute",
    top: "40%",
    left: 24,
    right: 24,
    backgroundColor: colors.surface,
    borderRadius: 16,
    padding: 24,
    alignItems: "center",
    elevation: 5,
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.25,
    shadowRadius: 4,
  },
  completionText: {
    fontFamily: "Newsreader_600SemiBold",
    fontSize: 28,
    color: colors.onBackground,
    marginBottom: 8,
  },
  completionSubtext: {
    fontFamily: "Inter_400Regular",
    fontSize: 16,
    color: colors.mutedText,
    marginBottom: 20,
    textAlign: "center",
  },
  restartButton: {
    backgroundColor: colors.primary,
    paddingHorizontal: 24,
    paddingVertical: 12,
    borderRadius: 8,
  },
  restartButtonText: {
    fontFamily: "Inter_600SemiBold",
    fontSize: 16,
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
  },
});