import React, { useState } from "react";
import {
  Alert,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  View,
} from "react-native";
import { Ionicons } from "@expo/vector-icons";
import { colors } from "../../theme/tokens";

interface GratitudeEntry {
  id: number;
  text: string;
  date: Date;
}

export function GratitudeJarGame() {
  const [entries, setEntries] = useState<GratitudeEntry[]>([]);
  const [newEntry, setNewEntry] = useState("");
  const [isAdding, setIsAdding] = useState(false);

  const addEntry = () => {
    if (newEntry.trim() === "") {
      Alert.alert("Empty Entry", "Please write something you're grateful for!");
      return;
    }

    const entry: GratitudeEntry = {
      id: Date.now(),
      text: newEntry.trim(),
      date: new Date(),
    };

    setEntries(prev => [entry, ...prev]);
    setNewEntry("");
    setIsAdding(false);
  };

  const deleteEntry = (id: number) => {
    Alert.alert(
      "Delete Entry",
      "Are you sure you want to remove this gratitude entry?",
      [
        { text: "Cancel", style: "cancel" },
        {
          text: "Delete",
          style: "destructive",
          onPress: () => setEntries(prev => prev.filter(entry => entry.id !== id))
        },
      ]
    );
  };

  const formatDate = (date: Date) => {
    return date.toLocaleDateString('en-US', {
      month: 'short',
      day: 'numeric',
      year: 'numeric'
    });
  };

  return (
    <View style={styles.container}>
      <View style={styles.header}>
        <Text style={styles.title}>Gratitude Jar</Text>
        <Text style={styles.subtitle}>Collect happy moments</Text>
      </View>

      <ScrollView style={styles.scrollView} contentContainerStyle={styles.scrollContent}>
        {isAdding ? (
          <View style={styles.addEntryContainer}>
            <TextInput
              style={styles.textInput}
              placeholder="What are you grateful for today?"
              placeholderTextColor={colors.mutedText}
              value={newEntry}
              onChangeText={setNewEntry}
              multiline
              maxLength={200}
              autoFocus
            />
            <View style={styles.addEntryButtons}>
              <Pressable
                style={[styles.button, styles.cancelButton]}
                onPress={() => {
                  setIsAdding(false);
                  setNewEntry("");
                }}
              >
                <Text style={styles.cancelButtonText}>Cancel</Text>
              </Pressable>
              <Pressable
                style={[styles.button, styles.addButton]}
                onPress={addEntry}
              >
                <Text style={styles.addButtonText}>Add to Jar</Text>
              </Pressable>
            </View>
          </View>
        ) : (
          <Pressable
            style={styles.addButtonContainer}
            onPress={() => setIsAdding(true)}
          >
            <View style={styles.addButtonCircle}>
              <Ionicons name="add" size={32} color={colors.onBackground} />
            </View>
            <Text style={styles.addButtonLabel}>Add Gratitude</Text>
          </Pressable>
        )}

        {entries.length === 0 && !isAdding ? (
          <View style={styles.emptyState}>
            <Ionicons name="heart-outline" size={64} color={colors.mutedText} />
            <Text style={styles.emptyStateText}>
              Your gratitude jar is empty.{'\n'}Start collecting happy moments!
            </Text>
          </View>
        ) : (
          <View style={styles.entriesContainer}>
            {entries.map(entry => (
              <View key={entry.id} style={styles.entryCard}>
                <View style={styles.entryHeader}>
                  <Text style={styles.entryDate}>{formatDate(entry.date)}</Text>
                  <Pressable
                    style={styles.deleteButton}
                    onPress={() => deleteEntry(entry.id)}
                  >
                    <Ionicons name="trash-outline" size={20} color={colors.mutedText} />
                  </Pressable>
                </View>
                <Text style={styles.entryText}>{entry.text}</Text>
                <View style={styles.entryDecoration}>
                  <Ionicons name="heart" size={16} color={colors.primary} />
                </View>
              </View>
            ))}
          </View>
        )}
      </ScrollView>

      <View style={styles.statsContainer}>
        <Text style={styles.statsText}>
          {entries.length} {entries.length === 1 ? 'moment' : 'moments'} collected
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
    paddingHorizontal: 24,
    paddingTop: 60,
    paddingBottom: 20,
    alignItems: "center",
  },
  title: {
    fontFamily: "Newsreader_600SemiBold",
    fontSize: 32,
    color: colors.onBackground,
    marginBottom: 4,
  },
  subtitle: {
    fontFamily: "Inter_400Regular",
    fontSize: 16,
    color: colors.mutedText,
  },
  scrollView: {
    flex: 1,
  },
  scrollContent: {
    paddingHorizontal: 24,
    paddingBottom: 20,
  },
  addButtonContainer: {
    alignItems: "center",
    marginBottom: 32,
  },
  addButtonCircle: {
    width: 80,
    height: 80,
    borderRadius: 40,
    backgroundColor: colors.primary,
    alignItems: "center",
    justifyContent: "center",
    marginBottom: 12,
    elevation: 4,
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.25,
    shadowRadius: 4,
  },
  addButtonLabel: {
    fontFamily: "Inter_500Medium",
    fontSize: 16,
    color: colors.primary,
  },
  addEntryContainer: {
    backgroundColor: colors.surface,
    borderRadius: 16,
    padding: 20,
    marginBottom: 24,
  },
  textInput: {
    borderWidth: 1,
    borderColor: colors.surfaceTint,
    borderRadius: 12,
    padding: 16,
    fontSize: 16,
    fontFamily: "Inter_400Regular",
    color: colors.onBackground,
    minHeight: 100,
    textAlignVertical: "top",
    marginBottom: 16,
  },
  addEntryButtons: {
    flexDirection: "row",
    gap: 12,
  },
  button: {
    flex: 1,
    paddingVertical: 12,
    borderRadius: 8,
    alignItems: "center",
  },
  cancelButton: {
    backgroundColor: colors.surfaceTint,
  },
  cancelButtonText: {
    fontFamily: "Inter_500Medium",
    fontSize: 16,
    color: colors.mutedText,
  },
  addButton: {
    backgroundColor: colors.primary,
  },
  addButtonText: {
    fontFamily: "Inter_600SemiBold",
    fontSize: 16,
    color: colors.onBackground,
  },
  emptyState: {
    alignItems: "center",
    paddingVertical: 60,
  },
  emptyStateText: {
    fontFamily: "Inter_400Regular",
    fontSize: 18,
    color: colors.mutedText,
    textAlign: "center",
    marginTop: 16,
    lineHeight: 26,
  },
  entriesContainer: {
    gap: 16,
  },
  entryCard: {
    backgroundColor: colors.surfaceTint,
    borderRadius: 12,
    padding: 20,
    borderWidth: 1,
    borderColor: colors.surface,
  },
  entryHeader: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    marginBottom: 12,
  },
  entryDate: {
    fontFamily: "Inter_500Medium",
    fontSize: 14,
    color: colors.mutedText,
  },
  deleteButton: {
    padding: 4,
  },
  entryText: {
    fontFamily: "Inter_400Regular",
    fontSize: 16,
    color: colors.onBackground,
    lineHeight: 24,
  },
  entryDecoration: {
    alignSelf: "flex-end",
    marginTop: 12,
  },
  statsContainer: {
    paddingHorizontal: 24,
    paddingBottom: 40,
    alignItems: "center",
  },
  statsText: {
    fontFamily: "Inter_500Medium",
    fontSize: 16,
    color: colors.primary,
  },
});