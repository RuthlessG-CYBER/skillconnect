/* eslint-disable react-hooks/set-state-in-effect -- data fetching on mount */
import React, { useCallback, useEffect, useState } from "react";
import { Alert, ScrollView, Text, View } from "react-native";
import { router } from "expo-router";
import { api } from "@/lib/api";
import { useAuth } from "@/lib/auth";
import type { Block, User } from "@/lib/types";
import { Avatar, Button, Muted, ScreenTitle, colors } from "@/components/ui";

export default function AccountScreen() {
  const { token, user, signOut, refreshUser } = useAuth();
  const [me, setMe] = useState<User | null>(null);
  const [blocks, setBlocks] = useState<Block[]>([]);

  const load = useCallback(async () => {
    if (!token) return;
    try {
      const [m, b] = await Promise.all([
        api<User>("/me", token),
        api<Block[]>("/blocks", token).catch(() => [] as Block[]),
      ]);
      setMe(m);
      setBlocks(b);
    } catch {}
  }, [token]);

  useEffect(() => {
    load();
    refreshUser().catch(() => {});
  }, [load, refreshUser]);

  async function unblock(id: string) {
    try {
      await api("/blocks/" + id, token, "DELETE");
      setBlocks((b) => b.filter((x) => x.blockedId !== id));
    } catch (e) {
      Alert.alert("SkillConnect", e instanceof Error ? e.message : String(e));
    }
  }

  async function doSignOut() {
    await signOut();
    router.replace("/(auth)/login");
  }

  return (
    <ScrollView
      contentContainerStyle={{ padding: 16, paddingBottom: 60 }}
      style={{ backgroundColor: colors.bg }}
    >
      <ScreenTitle>Account</ScreenTitle>
      <View
        style={{
          flexDirection: "row",
          alignItems: "center",
          gap: 12,
          backgroundColor: "#fff",
          borderRadius: 14,
          padding: 16,
          borderWidth: 1,
          borderColor: colors.line,
        }}
      >
        <Avatar name={me?.name || user?.name} size={56} />
        <View style={{ flex: 1 }}>
          <Text style={{ fontSize: 18, fontWeight: "700", color: colors.ink }}>
            {me?.name || user?.name}
          </Text>
          <Muted>
            {(me?.roles || user?.roles || []).join(", ")}
          </Muted>
        </View>
      </View>

      <Text style={{ fontWeight: "800", color: colors.ink, marginTop: 18, marginBottom: 4 }}>
        Profiles
      </Text>
      <Button
        secondary
        title="Edit freelancer profile"
        onPress={() => router.push("/edit-profile")}
      />
      <Button
        secondary
        title="Client company profile"
        onPress={() => router.push("/client-profile")}
      />

      <Text style={{ fontWeight: "800", color: colors.ink, marginTop: 18, marginBottom: 4 }}>
        Blocked users ({blocks.length})
      </Text>
      {blocks.length === 0 && <Muted>No blocked users.</Muted>}
      {blocks.map((b) => (
        <View
          key={b.blockedId}
          style={{
            flexDirection: "row",
            alignItems: "center",
            gap: 10,
            backgroundColor: "#fff",
            borderRadius: 12,
            padding: 12,
            marginVertical: 4,
            borderWidth: 1,
            borderColor: colors.line,
          }}
        >
          <Avatar name={b.blocked.name} size={36} />
          <Text style={{ flex: 1, fontWeight: "600", color: colors.ink }}>
            {b.blocked.name}
          </Text>
          <Button secondary title="Unblock" onPress={() => unblock(b.blockedId)} />
        </View>
      ))}

      <Button title="Sign out" onPress={doSignOut} />
    </ScrollView>
  );
}
