/* eslint-disable react-hooks/set-state-in-effect -- data fetching on mount */
import React, { useCallback, useEffect, useState } from "react";
import {
  ActivityIndicator,
  Alert,
  FlatList,
  KeyboardAvoidingView,
  Platform,
  RefreshControl,
  Text,
  View,
} from "react-native";
import { router } from "expo-router";
import { api } from "@/lib/api";
import { useAuth } from "@/lib/auth";
import type { Metadata, ProfileSummary } from "@/lib/types";
import {
  Button,
  Card,
  Chips,
  Field,
  Muted,
  ProfileCard,
  ScreenTitle,
  colors,
} from "@/components/ui";

const show = (e: unknown) =>
  Alert.alert("SkillConnect", e instanceof Error ? e.message : String(e));

export default function DiscoverScreen() {
  const { token } = useAuth();
  const [meta, setMeta] = useState<Metadata>({
    categories: [],
    skills: [],
    tools: [],
  });
  const [q, setQ] = useState("");
  const [cat, setCat] = useState("");
  const [tool, setTool] = useState("");
  const [skill, setSkill] = useState("");
  const [max, setMax] = useState("");
  const [available, setAvailable] = useState(false);
  const [rows, setRows] = useState<ProfileSummary[]>([]);
  const [page, setPage] = useState(1);
  const [total, setTotal] = useState(0);
  const [busy, setBusy] = useState(false);
  const [filters, setFilters] = useState(false);
  const [refreshing, setRefreshing] = useState(false);

  const load = useCallback(
    async (n = 1, refresh = false) => {
      if (!token) return;
      setBusy(true);
      try {
        const params = new URLSearchParams({ q, page: String(n) });
        if (cat) params.set("category", cat);
        if (tool) params.set("tool", tool);
        if (skill) params.set("skill", skill);
        if (max) params.set("maxRate", max);
        if (available) params.set("availability", "AVAILABLE");
        const d = await api<{ items: ProfileSummary[]; total: number }>(
          "/profiles?" + params.toString(),
          token,
        );
        setRows((old) => (n === 1 ? d.items : [...old, ...d.items]));
        setPage(n);
        setTotal(d.total);
        void refresh;
      } catch (e) {
        show(e);
      } finally {
        setBusy(false);
        setRefreshing(false);
      }
    },
    [token, q, cat, tool, skill, max, available],
  );

  useEffect(() => {
    if (!token) return;
    api<Metadata>("/metadata", token).then(setMeta).catch(show);
    load(1);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [token]);

  return (
    <KeyboardAvoidingView
      style={{ flex: 1, backgroundColor: colors.bg }}
      behavior={Platform.OS === "ios" ? "padding" : undefined}
    >
      <FlatList
        data={rows}
        keyExtractor={(p) => p.id}
        contentContainerStyle={{ padding: 16, paddingBottom: 40 }}
        keyboardShouldPersistTaps="handled"
        refreshControl={
          <RefreshControl
            refreshing={refreshing}
            onRefresh={() => {
              setRefreshing(true);
              load(1, true);
            }}
          />
        }
        ListHeaderComponent={
          <View>
            <ScreenTitle>Discover talent</ScreenTitle>
            <Field
              label="Search skills, software or people"
              value={q}
              onChangeText={setQ}
              placeholder="Video editor, React, Figma…"
            />
            <Button
              secondary
              title={filters ? "Hide filters" : "Advanced filters"}
              onPress={() => setFilters(!filters)}
            />
            {filters && (
              <Card>
                <Text style={{ fontWeight: "700", color: colors.ink, marginBottom: 4 }}>
                  Category
                </Text>
                <Chips
                  items={meta.categories}
                  selected={[cat]}
                  onSelect={(id) => setCat(cat === id ? "" : id)}
                />
                <Text style={{ fontWeight: "700", color: colors.ink, marginTop: 8 }}>
                  Software / technology
                </Text>
                <Chips
                  items={meta.tools}
                  selected={[tool]}
                  onSelect={(id) => setTool(tool === id ? "" : id)}
                />
                <Text style={{ fontWeight: "700", color: colors.ink, marginTop: 8 }}>
                  Skill
                </Text>
                <Chips
                  items={meta.skills}
                  selected={[skill]}
                  onSelect={(id) => setSkill(skill === id ? "" : id)}
                />
                <Field
                  label="Maximum hourly rate (INR)"
                  value={max}
                  onChangeText={setMax}
                  keyboardType="numeric"
                />
                <Chips
                  items={["Available only"]}
                  selected={available ? ["Available only"] : []}
                  onSelect={() => setAvailable(!available)}
                />
              </Card>
            )}
            <Button title="Search" onPress={() => load(1)} disabled={busy} />
            <Muted>{total} matching profiles</Muted>
            {busy && <ActivityIndicator color={colors.accent} style={{ margin: 12 }} />}
          </View>
        }
        renderItem={({ item }) => (
          <ProfileCard
            p={item}
            onPress={() => router.push(`/profile/${item.id}`)}
          />
        )}
        ListFooterComponent={
          rows.length < total ? (
            <Button
              secondary
              title="Load more"
              onPress={() => load(page + 1)}
              disabled={busy}
            />
           ) : undefined
        }
        ListEmptyComponent={
          !busy ? (
            <View style={{ alignItems: "center", marginTop: 60 }}>
              <Text style={{ fontSize: 40, marginBottom: 8 }}>🔍</Text>
              <Muted>No profiles found. Try different filters.</Muted>
            </View>
           ) : undefined
        }
      />
    </KeyboardAvoidingView>
  );
}
