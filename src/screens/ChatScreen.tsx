import React, { useEffect, useMemo, useRef, useState } from "react";
import { Alert, KeyboardAvoidingView, Platform, Pressable, ScrollView, StyleSheet, Text, TextInput, View, Image, ActivityIndicator } from "react-native";
import { Ionicons } from "@expo/vector-icons";
import { SafeAreaView } from "react-native-safe-area-context";
import {
  createAudioPlayer,
  RecordingPresets,
  requestRecordingPermissionsAsync,
  setAudioModeAsync,
  useAudioPlayerStatus,
  useAudioRecorder,
  useAudioRecorderState,
} from "expo-audio";

import { useAppState } from "../context/AppState";
import { ApiError } from "../lib/api";
import { chatApi } from "../lib/chat-api";
import { useNavigation } from "@react-navigation/native";

// --- Theme Tokens ---
const theme = {
  colors: {
    primary: "#4c6151",
    primaryFixed: "#d1e9d4",
    onPrimary: "#ffffff",
    secondaryContainer: "#d2e2ec",
    onSecondaryContainer: "#55656d",
    background: "#fbf9f6",
    surface: "#ffffff",
    surfaceContainer: "#efeeeb",
    onSurface: "#1b1c1a",
    onSurfaceVariant: "#434843",
    outline: "#737872",
    outlineVariant: "#c3c8c1",
    error: "#ef4444",
  },
  fonts: {
    sans: "Inter_400Regular",
    sansMedium: "Inter_500Medium",
    sansSemiBold: "Inter_600SemiBold",
    sansBold: "Inter_700Bold",
    serif: "Newsreader_400Regular",
    serifMedium: "Newsreader_500Medium",
    serifSemiBold: "Newsreader_600SemiBold",
  }
};

type VoiceState =
  | { step: "idle" }
  | { step: "recording" }
  | { step: "transcribing"; uri: string }
  | { step: "review"; uri: string; transcript: string };

const starterPrompts = [
  "I'm feeling anxious",
  "I need to focus",
  "Just checking in"
];

function getAudioUploadMeta(uri: string) {
  const sanitizedUri = uri.split("?")[0] ?? uri;
  const fileName = sanitizedUri.split("/").pop() || "recording.m4a";
  const hasExtension = fileName.includes(".");
  const ext = hasExtension ? fileName.slice(fileName.lastIndexOf(".") + 1).toLowerCase() : "m4a";

  switch (ext) {
    case "m4a": return { name: hasExtension ? fileName : "recording.m4a" };
    case "mp4": return { name: hasExtension ? fileName : "recording.mp4" };
    case "webm": return { name: hasExtension ? fileName : "recording.webm", type: "audio/webm" };
    case "wav": return { name: hasExtension ? fileName : "recording.wav", type: "audio/wav" };
    default: return { name: hasExtension ? fileName : "recording.m4a" };
  }
}

function getErrorMessage(error: unknown, fallback: string) {
  if (error instanceof ApiError) return error.message;
  if (error instanceof Error && error.message) return error.message;
  return fallback;
}

export function ChatScreen() {
  const navigation = useNavigation<any>();
  const {
    activeChatMessages,
    sendMessage,
    sendVoiceMessage,
    loading,
  } = useAppState();

  const [draft, setDraft] = useState("");
  const [voice, setVoice] = useState<VoiceState>({ step: "idle" });
  const [activeAudioId, setActiveAudioId] = useState<number | null>(null);
  const scrollRef = useRef<ScrollView | null>(null);
  const recorder = useAudioRecorder(RecordingPresets.HIGH_QUALITY);
  const recorderState = useAudioRecorderState(recorder, 200);
  const player = useMemo(() => createAudioPlayer(), []);
  const playerStatus = useAudioPlayerStatus(player);
  const lastAutoPlayedAssistantId = useRef<number | null>(null);
  const previousMessageCount = useRef(0);

  const allSuggestions = (message: any) =>
    message.suggested_buttons ?? message.suggested_replies ?? [];

  const onSend = async (value?: string) => {
    const message = (value ?? draft).trim();
    if (!message) return;
    try {
      await sendMessage(message);
      setDraft("");
    } catch {
      Alert.alert("Couldn't send message", "Check the backend connection.");
    }
  };

  useEffect(() => {
    return () => player.remove();
  }, [player]);

  useEffect(() => {
    if (!playerStatus.playing && playerStatus.didJustFinish) {
      setActiveAudioId(null);
    }
  }, [playerStatus.didJustFinish, playerStatus.playing]);

  useEffect(() => {
    if (playerStatus.playing) return;
    if (activeAudioId !== null) setActiveAudioId(null);
  }, [activeAudioId, playerStatus.playing]);

  useEffect(() => {
    const messageCount = activeChatMessages.length;
    const newestMessage = activeChatMessages[messageCount - 1];
    const shouldAutoplayNewAssistantReply =
      messageCount > previousMessageCount.current &&
      newestMessage?.sender === "assistant" &&
      !!newestMessage.audio_url;

    previousMessageCount.current = messageCount;

    if (!shouldAutoplayNewAssistantReply || !newestMessage.audio_url) return;
    if (lastAutoPlayedAssistantId.current === newestMessage.id) return;

    lastAutoPlayedAssistantId.current = newestMessage.id;
    player.replace(newestMessage.audio_url);
    player.play();
    setActiveAudioId(newestMessage.id);
  }, [activeChatMessages, player]);

  const startVoiceRecording = async () => {
    try {
      const permission = await requestRecordingPermissionsAsync();
      if (!permission.granted) {
        Alert.alert("Microphone permission needed");
        return;
      }
      await setAudioModeAsync({
        allowsRecording: true,
        playsInSilentMode: true,
        interruptionMode: "duckOthers",
        shouldPlayInBackground: false,
        shouldRouteThroughEarpiece: false,
      });
      await recorder.prepareToRecordAsync();
      recorder.record();
      setVoice({ step: "recording" });
    } catch {
      Alert.alert("Couldn't start recording");
      setVoice({ step: "idle" });
    }
  };

  const stopVoiceRecording = async () => {
    try {
      await recorder.stop();
      await setAudioModeAsync({ allowsRecording: false, playsInSilentMode: true, interruptionMode: "duckOthers", shouldPlayInBackground: false, shouldRouteThroughEarpiece: false });
      const uri = recorder.uri;
      if (!uri) { setVoice({ step: "idle" }); return; }
      const upload = getAudioUploadMeta(uri);
      setVoice({ step: "transcribing", uri });
      const result = await chatApi.transcribeAudio({ uri, name: upload.name, type: upload.type });
      setVoice({ step: "review", uri, transcript: result.transcription ?? "" });
    } catch (error) {
      Alert.alert("Voice Error", getErrorMessage(error, "Voice transcription failed."));
      setVoice({ step: "idle" });
    }
  };

  const discardVoice = async () => {
    if (voice.step === "recording") await recorder.stop().catch(() => {});
    await setAudioModeAsync({ allowsRecording: false, playsInSilentMode: true, interruptionMode: "duckOthers", shouldPlayInBackground: false, shouldRouteThroughEarpiece: false }).catch(() => {});
    setVoice({ step: "idle" });
  };

  const sendReviewedVoice = async () => {
    if (voice.step !== "review") return;
    try {
      const upload = getAudioUploadMeta(voice.uri);
      await sendVoiceMessage({ uri: voice.uri, name: upload.name, type: upload.type }, voice.transcript.trim() || undefined);
      setVoice({ step: "idle" });
    } catch (error) {
      Alert.alert("Voice Error", getErrorMessage(error, "Voice upload failed."));
    }
  };

  const toggleAudio = (messageId: number, audioUrl?: string | null) => {
    if (!audioUrl) return;
    if (activeAudioId === messageId && playerStatus.playing) {
      player.pause();
      return;
    }
    player.replace(audioUrl);
    player.play();
    setActiveAudioId(messageId);
  };

  const scrollToBottom = () => {
    requestAnimationFrame(() => scrollRef.current?.scrollToEnd({ animated: true }));
  };

  return (
    <SafeAreaView style={styles.safeArea} edges={['top']}>
      <KeyboardAvoidingView
        style={styles.keyboardAvoid}
        behavior={Platform.OS === "ios" ? "padding" : undefined}
      >
        {/* Header */}
        <View style={styles.header}>
          <View style={styles.headerLeft}>
            <Pressable onPress={() => navigation.goBack()} style={({ pressed }) => [{ opacity: pressed ? 0.7 : 1, padding: 8, marginLeft: -8 }]}>
              <Ionicons name="chevron-back" size={28} color={theme.colors.onSurface} />
            </Pressable>
          </View>
          <View style={styles.headerCenter}>
            <Text style={styles.headerTitle}>Mindful Support</Text>
            <View style={styles.secureConnection}>
              <View style={styles.secureDot} />
              <Text style={styles.secureText}>SECURE CONNECTION</Text>
            </View>
          </View>
          <View style={styles.headerRight}>
            <View style={styles.aiAvatarWrapper}>
              <Image 
                source={{ uri: "https://lh3.googleusercontent.com/aida-public/AB6AXuCShASsx1aCm7QHjcRtVLoDf5tkhgFAjSXGb1Hr4cslWYquIXQfECNhuhIjMBqkxsKFJHLwzTrkqROG_U72reNv0JOQqnYXR8JN4EPnPJfn50MmOSQduwMhl3DaPUycRXe2lnRWWlTHox4DEI6iib6K2jF81qAvrOi89bVlm0EsuSIrjDSG6b6Tfs8zozPGs4P0nkkSA7wlc3to4OBD__qYYjs3PTyUK26b23mXQPdR_ZsvBmH85rBQx0JJQEiDr1zPuWghjdj3gzWP" }} 
                style={styles.aiAvatar}
              />
            </View>
          </View>
        </View>

        {/* Messages */}
        <ScrollView
          ref={scrollRef}
          style={styles.messagesScroll}
          contentContainerStyle={styles.messagesContent}
          onContentSizeChange={scrollToBottom}
          showsVerticalScrollIndicator={false}
          keyboardShouldPersistTaps="handled"
        >
          {activeChatMessages.length === 0 ? (
            <View style={styles.emptyState}>
              <View style={styles.emptyIconWrapper}>
                <Ionicons name="sparkles" size={32} color={theme.colors.primary} />
              </View>
              <Text style={styles.emptyTitle}>Good morning</Text>
              <Text style={styles.emptySubtitle}>I'm Serenio, your mindful support space. How are you feeling today?</Text>
              <View style={styles.promptList}>
                {starterPrompts.map(txt => (
                  <Pressable key={txt} onPress={() => onSend(txt)} style={styles.promptBtn}>
                    <Text style={styles.promptBtnText}>{txt}</Text>
                  </Pressable>
                ))}
              </View>
            </View>
          ) : (
            <View style={styles.messageStack}>
              <View style={styles.dateDividerRow}>
                <View style={styles.dateDividerLine} />
                <Text style={styles.dateDividerText}>TODAY</Text>
                <View style={styles.dateDividerLine} />
              </View>

              {activeChatMessages.map((msg) => {
                const isUser = msg.sender === "user";
                return (
                  <View key={msg.id} style={[styles.messageWrapper, isUser ? styles.messageWrapperUser : styles.messageWrapperAI]}>
                    {!isUser && (
                      <View style={styles.msgAvatar}>
                        <Ionicons name="sparkles" size={14} color={theme.colors.primary} />
                      </View>
                    )}
                    <View style={[styles.msgBubbleColumn, isUser ? styles.msgBubbleColumnUser : styles.msgBubbleColumnAI]}>
                      <View style={styles.msgMetaRow}>
                        <Text style={styles.msgMetaText}>
                          {isUser ? "You" : "Serenio"} • {new Date(msg.created_at).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                        </Text>
                      </View>
                      
                      <View style={[styles.msgBubble, isUser ? styles.msgBubbleUser : styles.msgBubbleAI]}>
                        <Text style={[styles.msgText, isUser ? styles.msgTextUser : styles.msgTextAI]}>
                          {msg.content}
                        </Text>
                      </View>

                      {!isUser && msg.audio_url && (
                        <Pressable onPress={() => toggleAudio(msg.id, msg.audio_url)} style={styles.listenBtn}>
                          <Ionicons 
                            name={activeAudioId === msg.id && playerStatus.playing ? "pause" : "volume-high"} 
                            size={14} 
                            color={theme.colors.primary} 
                          />
                          <Text style={styles.listenBtnText}>
                            {activeAudioId === msg.id && playerStatus.playing ? "Pause" : "Listen"}
                          </Text>
                        </Pressable>
                      )}

                      {!isUser && allSuggestions(msg).length > 0 && (
                        <View style={styles.suggestionsWrapper}>
                          {allSuggestions(msg).map((item: string) => (
                            <Pressable key={item} onPress={() => onSend(item)} style={styles.suggestionBtn}>
                              <Text style={styles.suggestionBtnText}>{item}</Text>
                            </Pressable>
                          ))}
                        </View>
                      )}
                    </View>
                  </View>
                );
              })}

              {loading && (
                <View style={[styles.messageWrapper, styles.messageWrapperAI]}>
                  <View style={styles.msgAvatar}>
                    <Ionicons name="sparkles" size={14} color={theme.colors.primary} />
                  </View>
                  <View style={styles.typingBubble}>
                    <View style={styles.typingDot} />
                    <View style={styles.typingDot} />
                    <View style={styles.typingDot} />
                  </View>
                </View>
              )}
            </View>
          )}
        </ScrollView>

        {/* Composer */}
        <View style={styles.composerSection}>
          {voice.step === "recording" && (
             <View style={styles.voicePanel}>
               <View style={styles.voicePanelRow}>
                 <View style={styles.recordingDot} />
                 <Text style={styles.voiceTitle}>Listening now • {Math.floor(recorderState.durationMillis / 1000)}s</Text>
               </View>
               <View style={styles.voiceActions}>
                 <Pressable onPress={discardVoice} style={styles.voiceCancelBtn}>
                   <Text style={styles.voiceCancelText}>Cancel</Text>
                 </Pressable>
                 <Pressable onPress={stopVoiceRecording} style={styles.voiceStopBtn}>
                   <Text style={styles.voiceStopText}>Stop</Text>
                 </Pressable>
               </View>
             </View>
          )}

          {voice.step === "transcribing" && (
             <View style={styles.voicePanel}>
               <View style={styles.voicePanelRow}>
                 <ActivityIndicator size="small" color={theme.colors.primary} />
                 <Text style={styles.voiceTitle}>Transcribing voice...</Text>
               </View>
             </View>
          )}

          {voice.step === "review" && (
             <View style={styles.voicePanelCol}>
               <Text style={styles.voiceTitle}>Review Voice Message</Text>
               <TextInput
                 value={voice.transcript}
                 onChangeText={(text) => setVoice({ ...voice, transcript: text })}
                 multiline
                 style={styles.reviewInput}
               />
               <View style={styles.voiceActions}>
                 <Pressable onPress={discardVoice} style={styles.voiceCancelBtn}>
                   <Text style={styles.voiceCancelText}>Discard</Text>
                 </Pressable>
                 <Pressable onPress={sendReviewedVoice} style={styles.voiceSendBtn}>
                   <Text style={styles.voiceSendText}>Send</Text>
                 </Pressable>
               </View>
             </View>
          )}

          {voice.step === "idle" && (
            <>
              <View style={styles.composerForm}>
                <Pressable style={styles.plusBtn}>
                  <Ionicons name="add" size={20} color={theme.colors.outline} />
                </Pressable>
                <TextInput
                  value={draft}
                  onChangeText={setDraft}
                  multiline
                  placeholder="Message Serenio..."
                  placeholderTextColor="rgba(115, 120, 114, 0.6)"
                  style={styles.composerInput}
                  editable={!loading}
                />
                <View style={styles.composerActions}>
                  <Pressable onPress={startVoiceRecording} style={styles.micBtn}>
                    <Ionicons name="mic" size={18} color={theme.colors.onSecondaryContainer} />
                  </Pressable>
                  <Pressable 
                    onPress={() => onSend()} 
                    disabled={!draft.trim() || loading}
                    style={[styles.sendBtn, (!draft.trim() || loading) && styles.sendBtnDisabled]}
                  >
                    {loading ? (
                      <ActivityIndicator size="small" color={theme.colors.onPrimary} />
                    ) : (
                      <Ionicons name="send" size={16} color={theme.colors.onPrimary} style={{ marginLeft: 2 }} />
                    )}
                  </Pressable>
                </View>
              </View>
              <Text style={styles.disclaimerText}>
                Serenio offers support, not emergency or clinical care. If you are in crisis, please contact local emergency services immediately.
              </Text>
            </>
          )}
        </View>
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safeArea: {
    flex: 1,
    backgroundColor: theme.colors.background,
  },
  keyboardAvoid: {
    flex: 1,
  },
   header: {
     flexDirection: "row",
     alignItems: "center",
     justifyContent: "space-between",
     paddingHorizontal: 16,
     height: 56,
     backgroundColor: theme.colors.background,
     borderBottomWidth: 1,
     borderBottomColor: "rgba(195, 200, 193, 0.3)",
   },
  headerLeft: {
    width: 40,
  },
  headerCenter: {
    alignItems: "center",
  },
  headerTitle: {
    fontFamily: theme.fonts.serifSemiBold,
    fontSize: 18,
    color: theme.colors.onSurface,
  },
  secureConnection: {
    flexDirection: "row",
    alignItems: "center",
    gap: 6,
    marginTop: 2,
  },
  secureDot: {
    width: 6,
    height: 6,
    borderRadius: 3,
    backgroundColor: theme.colors.primary,
  },
  secureText: {
    fontFamily: theme.fonts.sansSemiBold,
    fontSize: 10,
    color: theme.colors.outline,
    letterSpacing: 1.5,
  },
  headerRight: {
    width: 40,
    alignItems: "flex-end",
  },
  aiAvatarWrapper: {
    width: 36,
    height: 36,
    borderRadius: 18,
    backgroundColor: theme.colors.primaryFixed,
    overflow: "hidden",
    borderWidth: 1,
    borderColor: "rgba(76, 97, 81, 0.1)",
  },
  aiAvatar: {
    width: "100%",
    height: "100%",
  },
  messagesScroll: {
    flex: 1,
  },
  messagesContent: {
    paddingHorizontal: 16,
    paddingVertical: 32,
    paddingBottom: 40,
  },
  emptyState: {
    alignItems: "center",
    justifyContent: "center",
    paddingTop: 80,
    paddingHorizontal: 20,
  },
  emptyIconWrapper: {
    width: 64,
    height: 64,
    borderRadius: 24,
    backgroundColor: theme.colors.primaryFixed,
    alignItems: "center",
    justifyContent: "center",
    marginBottom: 24,
    shadowColor: theme.colors.primary,
    shadowOffset: { width: 0, height: 10 },
    shadowOpacity: 0.1,
    shadowRadius: 20,
    elevation: 4,
  },
  emptyTitle: {
    fontFamily: theme.fonts.serifSemiBold,
    fontSize: 24,
    color: theme.colors.primary,
    marginBottom: 8,
  },
  emptySubtitle: {
    fontFamily: theme.fonts.sansMedium,
    fontSize: 14,
    color: theme.colors.onSurfaceVariant,
    textAlign: "center",
    maxWidth: 280,
    marginBottom: 32,
    lineHeight: 20,
  },
  promptList: {
    flexDirection: "row",
    flexWrap: "wrap",
    justifyContent: "center",
    gap: 8,
  },
  promptBtn: {
    paddingHorizontal: 16,
    paddingVertical: 10,
    backgroundColor: theme.colors.surface,
    borderWidth: 1,
    borderColor: "rgba(195, 200, 193, 0.3)",
    borderRadius: 20,
  },
  promptBtnText: {
    fontFamily: theme.fonts.sansSemiBold,
    fontSize: 12,
    color: theme.colors.onSurface,
  },
  messageStack: {
    gap: 24,
  },
  dateDividerRow: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    gap: 16,
    marginBottom: 8,
  },
  dateDividerLine: {
    flex: 1,
    height: 1,
    backgroundColor: "rgba(195, 200, 193, 0.3)",
  },
  dateDividerText: {
    fontFamily: theme.fonts.sansSemiBold,
    fontSize: 10,
    color: theme.colors.outline,
    letterSpacing: 1.5,
  },
  messageWrapper: {
    flexDirection: "row",
    width: "100%",
    gap: 12,
  },
  messageWrapperUser: {
    justifyContent: "flex-end",
  },
  messageWrapperAI: {
    justifyContent: "flex-start",
  },
  msgAvatar: {
    width: 32,
    height: 32,
    borderRadius: 16,
    backgroundColor: theme.colors.primaryFixed,
    alignItems: "center",
    justifyContent: "center",
    borderWidth: 1,
    borderColor: "rgba(76, 97, 81, 0.1)",
    marginTop: 18,
  },
  msgBubbleColumn: {
    maxWidth: "85%",
  },
  msgBubbleColumnUser: {
    alignItems: "flex-end",
  },
  msgBubbleColumnAI: {
    alignItems: "flex-start",
  },
  msgMetaRow: {
    flexDirection: "row",
    alignItems: "center",
    marginBottom: 4,
    paddingHorizontal: 4,
  },
  msgMetaText: {
    fontFamily: theme.fonts.sansSemiBold,
    fontSize: 10,
    color: "rgba(115, 120, 114, 0.7)",
  },
  msgBubble: {
    paddingHorizontal: 20,
    paddingVertical: 14,
    borderRadius: 24,
    shadowColor: "#2F3E46",
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.05,
    shadowRadius: 12,
    elevation: 2,
  },
  msgBubbleUser: {
    backgroundColor: theme.colors.primary,
    borderTopRightRadius: 4,
  },
  msgBubbleAI: {
    backgroundColor: theme.colors.surfaceContainer,
    borderTopLeftRadius: 4,
    borderWidth: 1,
    borderColor: "rgba(195, 200, 193, 0.2)",
  },
  msgText: {
    fontFamily: theme.fonts.sans,
    fontSize: 14,
    lineHeight: 22,
  },
  msgTextUser: {
    color: theme.colors.onPrimary,
  },
  msgTextAI: {
    color: theme.colors.onSurface,
  },
  listenBtn: {
    flexDirection: "row",
    alignItems: "center",
    gap: 6,
    backgroundColor: "rgba(255, 255, 255, 0.8)",
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 16,
    borderWidth: 1,
    borderColor: "rgba(195, 200, 193, 0.4)",
    marginTop: 8,
  },
  listenBtnText: {
    fontFamily: theme.fonts.sansSemiBold,
    fontSize: 10,
    color: theme.colors.primary,
  },
  typingBubble: {
    backgroundColor: theme.colors.surfaceContainer,
    paddingHorizontal: 16,
    paddingVertical: 16,
    borderRadius: 24,
    borderTopLeftRadius: 4,
    flexDirection: "row",
    gap: 4,
    alignItems: "center",
  },
  typingDot: {
    width: 6,
    height: 6,
    borderRadius: 3,
    backgroundColor: "rgba(76, 97, 81, 0.4)",
  },
  composerSection: {
    paddingHorizontal: 16,
    paddingTop: 16,
    paddingBottom: Platform.OS === "ios" ? 16 : 24,
    backgroundColor: "transparent",
  },
  composerForm: {
    backgroundColor: theme.colors.surface,
    borderRadius: 28,
    padding: 8,
    flexDirection: "row",
    alignItems: "flex-end",
    gap: 8,
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 8 },
    shadowOpacity: 0.08,
    shadowRadius: 30,
    elevation: 5,
    borderWidth: 1,
    borderColor: "rgba(195, 200, 193, 0.2)",
  },
  plusBtn: {
    padding: 12,
  },
  composerInput: {
    flex: 1,
    minHeight: 48,
    maxHeight: 120,
    fontFamily: theme.fonts.sans,
    fontSize: 14,
    color: theme.colors.onSurface,
    paddingTop: 14,
    paddingBottom: 14,
  },
  composerActions: {
    flexDirection: "row",
    alignItems: "center",
    gap: 6,
    padding: 4,
  },
  micBtn: {
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: "rgba(210, 226, 236, 0.5)",
    alignItems: "center",
    justifyContent: "center",
  },
  sendBtn: {
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: theme.colors.primary,
    alignItems: "center",
    justifyContent: "center",
    shadowColor: theme.colors.primary,
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.2,
    shadowRadius: 8,
    elevation: 3,
  },
  sendBtnDisabled: {
    opacity: 0.5,
  },
  disclaimerText: {
    fontFamily: theme.fonts.sansSemiBold,
    fontSize: 10,
    color: "rgba(115, 120, 114, 0.7)",
    textAlign: "center",
    marginTop: 16,
    paddingHorizontal: 24,
    lineHeight: 14,
  },
  voicePanel: {
    backgroundColor: theme.colors.surface,
    borderRadius: 24,
    padding: 16,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 8 },
    shadowOpacity: 0.08,
    shadowRadius: 30,
    elevation: 5,
    borderWidth: 1,
    borderColor: "rgba(195, 200, 193, 0.2)",
  },
  voicePanelCol: {
    backgroundColor: theme.colors.surface,
    borderRadius: 24,
    padding: 16,
    gap: 12,
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 8 },
    shadowOpacity: 0.08,
    shadowRadius: 30,
    elevation: 5,
    borderWidth: 1,
    borderColor: "rgba(195, 200, 193, 0.2)",
  },
  voicePanelRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: 10,
  },
  recordingDot: {
    width: 10,
    height: 10,
    borderRadius: 5,
    backgroundColor: theme.colors.error,
  },
  voiceTitle: {
    fontFamily: theme.fonts.sansSemiBold,
    fontSize: 14,
    color: theme.colors.onSurface,
  },
  voiceActions: {
    flexDirection: "row",
    gap: 8,
  },
  voiceCancelBtn: {
    paddingHorizontal: 16,
    paddingVertical: 8,
    backgroundColor: theme.colors.surfaceContainer,
    borderRadius: 20,
  },
  voiceCancelText: {
    fontFamily: theme.fonts.sansSemiBold,
    fontSize: 13,
    color: theme.colors.onSurfaceVariant,
  },
  voiceStopBtn: {
    paddingHorizontal: 16,
    paddingVertical: 8,
    backgroundColor: theme.colors.primary,
    borderRadius: 20,
  },
  voiceStopText: {
    fontFamily: theme.fonts.sansSemiBold,
    fontSize: 13,
    color: theme.colors.onPrimary,
  },
  voiceSendBtn: {
    paddingHorizontal: 16,
    paddingVertical: 8,
    backgroundColor: theme.colors.primary,
    borderRadius: 20,
    flex: 1,
    alignItems: "center",
  },
  voiceSendText: {
    fontFamily: theme.fonts.sansSemiBold,
    fontSize: 13,
    color: theme.colors.onPrimary,
  },
  reviewInput: {
    backgroundColor: theme.colors.surfaceContainer,
    borderRadius: 16,
    padding: 12,
    fontFamily: theme.fonts.sans,
    fontSize: 14,
    color: theme.colors.onSurface,
    minHeight: 64,
  },
  suggestionsWrapper: {
    flexDirection: "row",
    flexWrap: "wrap",
    gap: 8,
    marginTop: 12,
  },
  suggestionBtn: {
    backgroundColor: theme.colors.surface,
    borderWidth: 1,
    borderColor: "rgba(195, 200, 193, 0.5)",
    paddingHorizontal: 12,
    paddingVertical: 8,
    borderRadius: 16,
  },
  suggestionBtnText: {
    fontFamily: theme.fonts.sansMedium,
    fontSize: 12,
    color: theme.colors.onSurface,
  },
});
