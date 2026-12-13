import React, { useEffect, useState } from "react";
import { Alert, KeyboardAvoidingView, Platform, ScrollView, View } from "react-native";
import { router } from "expo-router";
import { api } from "@/lib/api";
import { useAuth } from "@/lib/auth";
import { Button, Card, Field, ScreenTitle, colors } from "@/components/ui";

type Client = { company: string; description: string; website: string };

const show = (e: unknown) =>
  Alert.alert("SkillConnect", e instanceof Error ? e.message : String(e));

export default function ClientProfileScreen() {
  const { token } = useAuth();
  const [c, setC] = useState<Client>({ company: "", description: "", website: "" });
  const [busy, setBusy] = useState(true);

  useEffect(() => {
    if (!token) return;
    api<Client | null>("/client/me", token)
      .then((d) => {
        if (d) setC({ company: d.company || "", description: d.description || "", website: d.website || "" });
      })
      .catch(show)
      .finally(() => setBusy(false));
  }, [token]);

  async function save() {
    setBusy(true);
    try {
      await api("/client/me", token, "PUT", c);
      Alert.alert("Saved", "Your client profile was updated.", [
        { text: "OK", onPress: () => router.back() },
      ]);
    } catch (e) {
      show(e);
    } finally {
      setBusy(false);
    }
  }

  return (
    <KeyboardAvoidingView
      style={{ flex: 1, backgroundColor: colors.bg }}
      behavior={Platform.OS === "ios" ? "padding" : undefined}
    >
      <ScrollView contentContainerStyle={{ padding: 16, paddingBottom: 60 }} keyboardShouldPersistTaps="handled">
        <Button secondary title="Back" onPress={() => router.back()} />
        <ScreenTitle>Client profile</ScreenTitle>
        <Card>
          <Field label="Company name" value={c.company} onChangeText={(v) => setC({ ...c, company: v })} />
          <Field
            label="About your company"
            value={c.description}
            onChangeText={(v) => setC({ ...c, description: v })}
            multiline
          />
          <Field
            label="Website (https://…)"
            value={c.website}
            onChangeText={(v) => setC({ ...c, website: v })}
          />
        </Card>
        <View style={{ marginTop: 12 }}>
          <Button title="Save client profile" onPress={save} disabled={busy} />
        </View>
      </ScrollView>
    </KeyboardAvoidingView>
  );
}
