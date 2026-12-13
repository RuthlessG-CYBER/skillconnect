/* eslint-disable react-hooks/set-state-in-effect -- data fetching on mount */
import React, { useCallback, useEffect, useRef, useState } from "react";
import {
  Alert,
  FlatList,
  KeyboardAvoidingView,
  Platform,
  Text,
  TextInput,
  TouchableOpacity,
  View,
} from "react-native";
import { useLocalSearchParams } from "expo-router";
import { io, type Socket } from "socket.io-client";
import { api, BASE, clientId } from "@/lib/api";
import { useAuth } from "@/lib/auth";
import type { Message } from "@/lib/types";
import { Avatar, colors } from "@/components/ui";

const show = (e: unknown) =>
  Alert.alert("SkillConnect", e instanceof Error ? e.message : String(e));

export default function ChatScreen() {
  const { id, name } = useLocalSearchParams<{ id: string; name: string }>();
  const { token, user } = useAuth();
  const [messages, setMessages] = useState<Message[]>([]);
  const [text, setText] = useState("");
  const [sending, setSending] = useState(false);
  const socketRef = useRef<Socket | null>(null);
  const listRef = useRef<FlatList<Message>>(null);

  const load = useCallback(async () => {
    if (!token || !id) return;
    try {
      const msgs = await api<Message[]>(
        `/conversations/${id}/messages`,
        token,
      );
      setMessages(msgs);
      await api(`/conversations/${id}/read`, token, "POST", {});
    } catch (e) {
      show(e);
    }
  }, [id, token]);

  useEffect(() => {
    load();
    if (!token) return;
    const socket = io(BASE, { auth: { token } });
    socketRef.current = socket;
    socket.on("message:new", (m: Message) => {
      if (m.conversationId === id) {
        setMessages((old) =>
          old.some((x) => x.id === m.id) ? old : [...old, m],
        );
        api(`/conversations/${id}/read`, token, "POST", {}).catch(() => {});
      }
    });
    return () => {
      socket.disconnect();
    };
  }, [id, token, load]);

  async function send() {
    const content = text.trim();
    if (!content || !token || !id || sending) return;
    setSending(true);
    try {
      const m = await api<Message>(
        `/conversations/${id}/messages`,
        token,
        "POST",
        { clientId: clientId(), content },
      );
      setMessages((old) => (old.some((x) => x.id === m.id) ? old : [...old, m]));
      setText("");
    } catch (e) {
      show(e);
    } finally {
      setSending(false);
    }
  }

  return (
    <KeyboardAvoidingView
      style={{ flex: 1, backgroundColor: colors.bg }}
      behavior={Platform.OS === "ios" ? "padding" : undefined}
      keyboardVerticalOffset={90}
    >
      <View
        style={{
          flexDirection: "row",
          alignItems: "center",
          gap: 10,
          padding: 12,
          backgroundColor: "#fff",
          borderBottomWidth: 1,
          borderBottomColor: colors.line,
        }}
      >
        <Avatar name={name || "?"} size={36} />
        <Text style={{ fontSize: 16, fontWeight: "700", color: colors.ink, flex: 1 }}>
          {name || "Conversation"}
        </Text>
      </View>
      <FlatList
        ref={listRef}
        data={messages}
        keyExtractor={(m) => m.id}
        contentContainerStyle={{ padding: 14, gap: 6 }}
        onContentSizeChange={() => listRef.current?.scrollToEnd({ animated: false })}
        renderItem={({ item }) => {
          const mine = item.senderId === user?.id;
          return (
            <View
              style={{
                alignSelf: mine ? "flex-end" : "flex-start",
                maxWidth: "78%",
                backgroundColor: mine ? colors.accent : "#fff",
                borderRadius: 14,
                paddingHorizontal: 12,
                paddingVertical: 9,
                borderWidth: mine ? 0 : 1,
                borderColor: colors.line,
              }}
            >
              <Text style={{ color: mine ? "#fff" : colors.ink, fontSize: 15 }}>
                {item.content}
              </Text>
              <Text
                style={{
                  color: mine ? "#d7efec" : colors.muted,
                  fontSize: 10,
                  marginTop: 3,
                  alignSelf: "flex-end",
                }}
              >
                {new Date(item.createdAt).toLocaleTimeString([], {
                  hour: "2-digit",
                  minute: "2-digit",
                })}
              </Text>
            </View>
          );
        }}
        ListEmptyComponent={
          <Text style={{ textAlign: "center", color: colors.muted, marginTop: 40 }}>
            No messages yet. Say hello!
          </Text>
        }
      />
      <View
        style={{
          flexDirection: "row",
          gap: 8,
          padding: 10,
          backgroundColor: "#fff",
          borderTopWidth: 1,
          borderTopColor: colors.line,
        }}
      >
        <TextInput
          style={{
            flex: 1,
            backgroundColor: colors.bg,
            borderRadius: 20,
            paddingHorizontal: 14,
            paddingVertical: 10,
            fontSize: 15,
            color: colors.ink,
          }}
          value={text}
          onChangeText={setText}
          placeholder="Type a message…"
          placeholderTextColor="#83929a"
          multiline
          maxLength={5000}
        />
        <TouchableOpacity
          onPress={send}
          disabled={!text.trim() || sending}
          style={{
            backgroundColor: colors.accent,
            borderRadius: 20,
            paddingHorizontal: 18,
            justifyContent: "center",
            opacity: !text.trim() || sending ? 0.5 : 1,
          }}
        >
          <Text style={{ color: "#fff", fontWeight: "700" }}>Send</Text>
        </TouchableOpacity>
      </View>
    </KeyboardAvoidingView>
  );
}
