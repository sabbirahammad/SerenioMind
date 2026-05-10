import React, { useEffect, useState } from "react";
import { Alert, StyleSheet, Text, View } from "react-native";
import { useAppState } from "../context/AppState";
import { Body, Headline, Input, PrimaryButton, Screen, SectionCard } from "../components/ui";
import { WelcomeScreen } from "./WelcomeScreen";
import { colors } from "../theme/tokens";

export function ProfileScreen() {
  const { profile, updateProfile, signOut, refreshAll, loading } = useAppState();
  const [firstName, setFirstName] = useState(profile?.first_name ?? "");
  const [lastName, setLastName] = useState(profile?.last_name ?? "");
  const [emergencyNumber, setEmergencyNumber] = useState(profile?.emergency_number ?? "");

  useEffect(() => {
    setFirstName(profile?.first_name ?? "");
    setLastName(profile?.last_name ?? "");
    setEmergencyNumber(profile?.emergency_number ?? "");
  }, [profile]);

  if (!profile) return <WelcomeScreen />;

  return (
    <Screen>
      <View style={{ marginTop: 10, gap: 8 }}>
        <Headline>Your profile</Headline>
      </View>

      <SectionCard>
        <Text style={styles.label}>Email</Text>
        <Text style={styles.readonly}>{profile.email}</Text>
        <Text style={[styles.label, { marginTop: 16 }]}>Joined</Text>
        <Text style={styles.readonly}>{new Date(profile.date_joined).toLocaleDateString()}</Text>
      </SectionCard>

      <SectionCard>
        <View style={styles.field}>
          <Text style={styles.label}>First name</Text>
          <Input value={firstName} onChangeText={setFirstName} />
        </View>
        <View style={styles.field}>
          <Text style={styles.label}>Last name</Text>
          <Input value={lastName} onChangeText={setLastName} />
        </View>
        <View style={styles.field}>
          <Text style={styles.label}>Emergency number</Text>
          <Input value={emergencyNumber} onChangeText={setEmergencyNumber} keyboardType="phone-pad" />
        </View>
        <PrimaryButton
          label={loading ? "Saving..." : "Save changes"}
          disabled={loading}
          onPress={async () => {
            try {
              await updateProfile({ firstName, lastName, emergencyNumber });
              Alert.alert("Saved", "Profile updated from the backend.");
            } catch {
              Alert.alert("Save failed", "Check the backend connection.");
            }
          }}
        />
      </SectionCard>

      <PrimaryButton
        label="Refresh data"
        secondary
        onPress={() => refreshAll().catch(() => Alert.alert("Refresh failed", "Check the backend connection."))}
      />
      <PrimaryButton
        label="Sign out"
        secondary
        onPress={() => signOut().catch(() => Alert.alert("Sign out failed"))}
      />
    </Screen>
  );
}

const styles = StyleSheet.create({
  field: {
    gap: 8,
    marginBottom: 16,
  },
  label: {
    color: colors.mutedText,
    fontFamily: "Inter_600SemiBold",
    fontSize: 12,
    textTransform: "uppercase",
    letterSpacing: 0.8,
  },
  readonly: {
    color: colors.onBackground,
    fontFamily: "Inter_500Medium",
    fontSize: 15,
  },
});
