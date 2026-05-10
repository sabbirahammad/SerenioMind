import React, { useState } from "react";
import { Alert, Pressable, StyleSheet, Text, TextInput, View } from "react-native";
import { useAppState } from "../context/AppState";
import { Body, Headline, Screen, SectionCard, formatRelative } from "../components/ui";
import { WelcomeScreen } from "./WelcomeScreen";
import { colors, radius } from "../theme/tokens";

export function CommunityScreen() {
  const { user, communityPosts, addCommunityPost, sendLove, loading } = useAppState();
  const [draft, setDraft] = useState("");

  if (!user) return <WelcomeScreen />;

  return (
    <Screen>
      <View style={{ marginTop: 10, gap: 8 }}>
        <Headline>Anonymous reflections</Headline>
      </View>

      <SectionCard>
        <TextInput
          value={draft}
          onChangeText={setDraft}
          multiline
          maxLength={280}
          placeholder="Share a thought, a small win, or what today feels like..."
          placeholderTextColor={colors.mutedText}
          style={styles.textarea}
        />
        <View style={styles.postActions}>
          <Text style={styles.counter}>{280 - draft.length} characters left</Text>
          <Pressable
            onPress={async () => {
              if (!draft.trim()) return;
              try {
                await addCommunityPost(draft.trim());
                setDraft("");
              } catch {
                Alert.alert("Couldn't share post", "Check the backend connection.");
              }
            }}
            style={[styles.postButton, loading && { opacity: 0.6 }]}
          >
            <Text style={styles.postButtonText}>Share</Text>
          </Pressable>
        </View>
      </SectionCard>

      <View style={{ gap: 14 }}>
        {communityPosts.map((post) => (
          <SectionCard key={post.id}>
            <Text style={styles.postText}>{post.content}</Text>
            <View style={styles.metaRow}>
              <Text style={styles.meta}>{formatRelative(post.created_at)}</Text>
              <Pressable onPress={() => sendLove(post.id)}>
                <Text style={styles.love}>Send love</Text>
              </Pressable>
            </View>
          </SectionCard>
        ))}
      </View>
    </Screen>
  );
}

const styles = StyleSheet.create({
  textarea: {
    minHeight: 120,
    backgroundColor: colors.surface,
    borderRadius: radius.lg,
    paddingHorizontal: 16,
    paddingVertical: 14,
    color: colors.onBackground,
    fontFamily: "Inter_400Regular",
    fontSize: 15,
    lineHeight: 24,
    textAlignVertical: "top",
  },
  postActions: {
    marginTop: 12,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
  },
  counter: {
    fontFamily: "Inter_500Medium",
    color: colors.mutedText,
    fontSize: 12,
  },
  postButton: {
    backgroundColor: colors.primary,
    borderRadius: radius.full,
    paddingHorizontal: 18,
    paddingVertical: 10,
  },
  postButtonText: {
    color: colors.surfaceLowest,
    fontFamily: "Inter_600SemiBold",
    fontSize: 13,
  },
  postText: {
    fontFamily: "Inter_400Regular",
    fontSize: 15,
    lineHeight: 24,
    color: colors.onBackground,
  },
  metaRow: {
    marginTop: 14,
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
  },
  meta: {
    color: colors.mutedText,
    fontFamily: "Inter_400Regular",
    fontSize: 12,
  },
  love: {
    color: colors.primary,
    fontFamily: "Inter_500Medium",
    fontSize: 13,
  },
});
