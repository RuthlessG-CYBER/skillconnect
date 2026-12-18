import React, { useEffect, useState } from "react";
import { Alert, Image, KeyboardAvoidingView, Platform, ScrollView, Text, View } from "react-native";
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
  const [captcha, setCaptcha] = useState<{ id: string; image: string } | null>(null);
  const [code, setCode] = useState("");
  const [failed, setFailed] = useState(false);
  const [revision, setRevision] = useState(0);

  function refreshCaptcha() {
    setCaptcha(null);
    setCode("");
    setFailed(false);
    setRevision(n => n + 1);
  }

  useEffect(() => {
    if (register) return;
    let active = true;
    let timer: ReturnType<typeof setTimeout>;
    api<{ id: string; image: string }>("/captcha", null)
      .then(data => {
        if (!active) return;
        setCaptcha(data);
        timer = setTimeout(refreshCaptcha, 175000);
      })
      .catch(() => { if (active) setFailed(true); });
    return () => { active = false; clearTimeout(timer); };
  }, [register, revision]);

  async function submit() {
    if (busy || (!register && (!captcha || code.length !== 6))) return;
    setBusy(true);
    try {
      const data = await api<AuthResponse>(
        "/auth/" + (register ? "register" : "login"),
        null,
        "POST",
        { name, email, password, ...(!register && { captchaId: captcha?.id, captchaCode: code }) },
      );
      await signIn(data);
    } catch (e) {
      if (!register) refreshCaptcha();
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
          {!register && (
            <View>
              {captcha ? (
                <Image source={{ uri: captcha.image }} accessibilityLabel="Six-digit CAPTCHA"
                  resizeMode="contain" style={{ width: "100%", height: 64, backgroundColor: "#f5f5f5" }} />
              ) : <Muted>{failed ? "Code unavailable. Try refreshing." : "Loading code…"}</Muted>}
              <Button secondary title="Refresh security code" disabled={busy || (!captcha && !failed)} onPress={refreshCaptcha} />
              <Field label="Security code" placeholder="Enter the 6 digits above" keyboardType="numeric"
                value={code} onChangeText={v => setCode(v.replace(/\D/g, "").slice(0, 6))} />
            </View>
          )}
          <Button
            title={busy ? "Please wait…" : register ? "Create account" : "Sign in"}
            onPress={submit}
            disabled={busy || (!register && (!captcha || code.length !== 6))}
          />
          <Button
            secondary
            title={
              register ? "Already registered? Sign in" : "New here? Create account"
            }
            disabled={busy}
            onPress={() => { refreshCaptcha(); setRegister(!register); }}
          />
        </View>
      </ScrollView>
    </KeyboardAvoidingView>
  );
}
