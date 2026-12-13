/* eslint-disable react-hooks/set-state-in-effect -- data fetching on mount */
import React, { useCallback, useEffect, useState } from "react";
import { FlatList, Text, View } from "react-native";
import { router } from "expo-router";
import { api } from "@/lib/api";
import { useAuth } from "@/lib/auth";
import type { ProfileSummary } from "@/lib/types";
import { Muted, ProfileCard, ScreenTitle } from "@/components/ui";

export default function BookmarksScreen() {
  const { token } = useAuth();
  const [rows, setRows] = useState<ProfileSummary[]>([]);
  const [loading, setLoading] = useState(true);

  const load = useCallback(async () => {
    if (!token) return;
    setLoading(true);
    try {
      setRows(await api<ProfileSummary[]>("/bookmarks", token));
    } catch {
      setRows([]);
    } finally {
      setLoading(false);
    }
  }, [token]);

  useEffect(() => {
    load();
  }, [load]);

  return (
    <FlatList
      data={rows}
      keyExtractor={(p) => p.id}
      contentContainerStyle={{ padding: 16, paddingBottom: 40 }}
      onRefresh={load}
      refreshing={loading}
      ListHeaderComponent={<ScreenTitle>Saved freelancers</ScreenTitle>}
      renderItem={({ item }) => (
        <ProfileCard
          p={item}
          onPress={() => router.push(`/profile/${item.id}`)}
        />
      )}
      ListEmptyComponent={
        !loading ? (
          <View style={{ alignItems: "center", marginTop: 60 }}>
            <Text style={{ fontSize: 40, marginBottom: 8 }}>🔖</Text>
            <Muted>Freelancers you save will appear here.</Muted>
          </View>
         ) : undefined
      }
    />
  );
}
