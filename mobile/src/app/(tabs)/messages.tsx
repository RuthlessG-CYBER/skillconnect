/* eslint-disable react-hooks/set-state-in-effect -- data fetching on mount */
import React, { useCallback, useEffect, useState } from "react";
import { FlatList, Text, View } from "react-native";
import { router } from "expo-router";
import { api } from "@/lib/api";
import { useAuth } from "@/lib/auth";
import type { Conversation, Message } from "@/lib/types";
import { Avatar, Muted, ScreenTitle, colors } from "@/components/ui";

function otherName(c: Conversation, meId: string) {
  return c.members.find((m) => m.userId !== meId)?.user.name || "Unknown";
}

function preview(c: Conversation) {
  const m = c.messages?.[0] as Message | undefined;
  return m ? m.content.slice(0, 60) : "No messages yet";
}

export default function MessagesScreen() {
  const { token, user } = useAuth();
  const [rows, setRows] = useState<Conversation[]>([]);
  const [loading, setLoading] = useState(true);

  const load = useCallback(async () => {
    if (!token) return;
    setLoading(true);
    try {
      setRows(await api<Conversation[]>("/conversations", token));
    } catch {
      setRows([]);
    } finally {
      setLoading(false);
    }
  }, [token]);

  useEffect(() => {
    load();
    const t = setInterval(load, 15000);
    return () => clearInterval(t);
  }, [load]);

  return (
    <FlatList
      data={rows}
      keyExtractor={(c) => c.id}
      contentContainerStyle={{ padding: 16, paddingBottom: 40 }}
      onRefresh={load}
      refreshing={loading}
      ListHeaderComponent={<ScreenTitle>Messages</ScreenTitle>}
      renderItem={({ item }) => (
        <View
          style={{
            flexDirection: "row",
            alignItems: "center",
            gap: 12,
            backgroundColor: "#fff",
            borderRadius: 14,
            padding: 14,
            marginVertical: 5,
            borderWidth: 1,
            borderColor: colors.line,
          }}
        >
          <Avatar name={otherName(item, user?.id || "")} />
          <View
            style={{ flex: 1 }}
            onTouchEnd={() =>
              router.push({
                pathname: "/chat/[id]",
                params: { id: item.id, name: otherName(item, user?.id || "") },
              })
            }
          >
            <Text style={{ fontSize: 16, fontWeight: "700", color: colors.ink }}>
              {otherName(item, user?.id || "")}
            </Text>
            <Text numberOfLines={1} style={{ color: colors.muted, fontSize: 13 }}>{preview(item)}</Text>
          </View>
          <Text
            onPress={() =>
              router.push({
                pathname: "/chat/[id]",
                params: { id: item.id, name: otherName(item, user?.id || "") },
              })
            }
            style={{ color: colors.accent, fontWeight: "700" }}
          >
            Open
          </Text>
        </View>
      )}
      ListEmptyComponent={
        !loading ? (
          <View style={{ alignItems: "center", marginTop: 60 }}>
            <Text style={{ fontSize: 40, marginBottom: 8 }}>💬</Text>
            <Muted>Start a conversation from a freelancer profile.</Muted>
          </View>
         ) : undefined
      }
    />
  );
}
