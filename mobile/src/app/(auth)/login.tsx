import React, { useState } from "react";
import { Alert, KeyboardAvoidingView, Platform, ScrollView, Text, View } from "react-native";
import { api } from "@/lib/api";
import { useAuth } from "@/lib/auth";
import type { AuthResponse } from "@/lib/types";
import { Button, Field, Muted, colors } from "@/components/ui";

const show = (e: unknown) =>
  Alert.alert("SkillConnect", e instanceof Error ? e.message : String(e));

export default function LoginScreen() {
  const { signIn } = useAuth();
  const [register, setRegister] = useState(false);
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [busy, setBusy] = useState(false);

  async function submit() {
    setBusy(true);
    try {
      const data = await api<AuthResponse>(
        "/auth/" + (register ? "register" : "login"),
        null,
        "POST",
        { name, email, password },
      );
      await signIn(data);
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
      <ScrollView
        contentContainerStyle={{ padding: 24, paddingTop: 80 }}
        keyboardShouldPersistTaps="handled"
      >
        <Text style={{ fontSize: 34, fontWeight: "800", color: colors.ink }}>
          SkillConnect
        </Text>
        <Muted>Find talent. Share your skills.</Muted>
        <View style={{ marginTop: 24 }}>
          {register && <Field label="Full name" value={name} onChangeText={setName} />}
          <Field
            label="Email"
            value={email}
            onChangeText={setEmail}
            keyboardType="email-address"
          />
          <Field
            label="Password"
            value={password}
            onChangeText={setPassword}
            secureTextEntry
          />
          <Button
            title={busy ? "Please wait…" : register ? "Create account" : "Sign in"}
            onPress={submit}
            disabled={busy}
          />
          <Button
            secondary
            title={
              register ? "Already registered? Sign in" : "New here? Create account"
            }
            onPress={() => setRegister(!register)}
          />
        </View>
      </ScrollView>
    </KeyboardAvoidingView>
  );
}
