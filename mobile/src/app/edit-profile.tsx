import React, { useEffect, useState } from "react";
import {
  ActivityIndicator,
  Alert,
  KeyboardAvoidingView,
  Platform,
  ScrollView,
  Text,
  View,
} from "react-native";
import { router } from "expo-router";
import { api } from "@/lib/api";
import { useAuth } from "@/lib/auth";
import type { Metadata } from "@/lib/types";
import { Button, Card, Chips, Field, Muted, ScreenTitle, colors } from "@/components/ui";

type Expert = { id: string; proficiency: string };
type Item = Record<string, string>;
type Draft = {
  title: string;
  bio: string;
  avatarUrl: string;
  city: string;
  country: string;
  professionalType: string;
  experienceMonths: number | string;
  hourlyRate: number | string | null;
  availability: string;
  published: boolean;
  categoryIds: string[];
  skills: Expert[];
  tools: Expert[];
  contacts: Item[];
  socials: Item[];
  portfolios: Item[];
};

const empty: Draft = {
  title: "",
  bio: "",
  avatarUrl: "",
  city: "",
  country: "India",
  professionalType: "STUDENT",
  experienceMonths: 0,
  hourlyRate: null,
  availability: "AVAILABLE",
  published: false,
  categoryIds: [],
  skills: [],
  tools: [],
  contacts: [],
  socials: [],
  portfolios: [],
};

const show = (e: unknown) =>
  Alert.alert("SkillConnect", e instanceof Error ? e.message : String(e));

export default function EditProfileScreen() {
  const { token } = useAuth();
  const [meta, setMeta] = useState<Metadata>({ categories: [], skills: [], tools: [] });
  const [p, setP] = useState<Draft>(empty);
  const [busy, setBusy] = useState(true);
  const set = <K extends keyof Draft>(key: K, val: Draft[K]) =>
    setP((old) => ({ ...old, [key]: val }));

  useEffect(() => {
    if (!token) return;
    api<Metadata>("/metadata", token).then(setMeta).catch(show);
    api<any>("/profile/me", token)
      .then((d) => {
        if (d)
          setP({
            ...empty,
            ...d,
            categoryIds: d.categories.map((x: any) => x.categoryId),
            skills: d.skills.map((x: any) => ({ id: x.skillId, proficiency: x.proficiency })),
            tools: d.tools.map((x: any) => ({ id: x.toolId, proficiency: x.proficiency })),
            contacts: d.contacts,
            socials: d.socials,
            portfolios: d.portfolios,
          });
      })
      .catch(show)
      .finally(() => setBusy(false));
  }, [token]);

  function toggle(key: "categoryIds", id: string) {
    set(
      key,
      p[key].includes(id) ? p[key].filter((x) => x !== id) : [...p[key], id],
    );
  }
  function toggleExpert(key: "skills" | "tools", id: string) {
    set(
      key,
      p[key].some((x) => x.id === id)
        ? p[key].filter((x) => x.id !== id)
        : [...p[key], { id, proficiency: "INTERMEDIATE" }],
    );
  }
  function updateItem(key: "contacts" | "socials" | "portfolios", i: number, k: string, v: string) {
    set(key, p[key].map((x, j) => (j === i ? { ...x, [k]: v } : x)));
  }
  function add(key: "contacts" | "socials" | "portfolios", obj: Item) {
    set(key, [...p[key], obj]);
  }
  function remove(key: "contacts" | "socials" | "portfolios", i: number) {
    set(key, p[key].filter((_, j) => j !== i));
  }

  async function save(published: boolean) {
    setBusy(true);
    try {
      await api("/profile/me", token, "PUT", {
        ...p,
        published,
        experienceMonths: Number(p.experienceMonths || 0),
        hourlyRate:
          p.hourlyRate === "" || p.hourlyRate === null ? null : Number(p.hourlyRate),
      });
      set("published", published);
      Alert.alert(
        "Saved",
        published ? "Your profile is discoverable." : "Your draft is private.",
        [{ text: "OK", onPress: () => router.back() }],
      );
    } catch (e) {
      show(e);
    } finally {
      setBusy(false);
    }
  }

  if (busy && !p.title && !p.bio) return <ActivityIndicator style={{ margin: 40 }} color={colors.accent} />;

  return (
    <KeyboardAvoidingView
      style={{ flex: 1, backgroundColor: colors.bg }}
      behavior={Platform.OS === "ios" ? "padding" : undefined}
    >
      <ScrollView
        contentContainerStyle={{ padding: 16, paddingBottom: 80 }}
        keyboardShouldPersistTaps="handled"
      >
        <Button secondary title="Back" onPress={() => router.back()} />
        <ScreenTitle>Freelancer profile</ScreenTitle>
        <Muted>{p.published ? "Published" : "Draft / hidden"}</Muted>
        {busy && <ActivityIndicator color={colors.accent} style={{ margin: 8 }} />}

        {(
          [
            ["title", "Professional title"],
            ["bio", "Biography"],
            ["avatarUrl", "Profile image HTTPS URL"],
            ["city", "City"],
            ["country", "Country"],
            ["experienceMonths", "Experience in months"],
            ["hourlyRate", "Hourly rate (INR, optional)"],
          ] as [keyof Draft, string][]
        ).map(([k, l]) => (
          <Field
            key={k}
            label={l}
            value={String(p[k] ?? "")}
            onChangeText={(v) => set(k, v as never)}
            multiline={k === "bio"}
            keyboardType={k === "experienceMonths" || k === "hourlyRate" ? "numeric" : "default"}
          />
        ))}

        <Text style={{ fontWeight: "700", color: colors.ink, marginTop: 8 }}>Professional type</Text>
        <Chips
          items={["STUDENT", "FREELANCER", "PROFESSIONAL"]}
          selected={[p.professionalType]}
          onSelect={(v) => set("professionalType", v)}
        />
        <Text style={{ fontWeight: "700", color: colors.ink, marginTop: 8 }}>Availability</Text>
        <Chips
          items={["AVAILABLE", "BUSY", "UNAVAILABLE"]}
          selected={[p.availability]}
          onSelect={(v) => set("availability", v)}
        />

        <Text style={{ fontSize: 17, fontWeight: "800", color: colors.ink, marginTop: 14 }}>Categories</Text>
        <Chips
          items={meta.categories}
          selected={p.categoryIds}
          onSelect={(id) => toggle("categoryIds", id)}
        />

        {(
          [
            ["skills", "Skills"],
            ["tools", "Software & technologies"],
          ] as ["skills" | "tools", string][]
        ).map(([k, l]) => (
          <Card key={k}>
            <Text style={{ fontSize: 16, fontWeight: "800", color: colors.ink }}>{l}</Text>
            <Chips
              items={meta[k]}
              selected={p[k].map((x) => x.id)}
              onSelect={(id) => toggleExpert(k, id)}
            />
            {p[k].map((x) => (
              <View key={x.id} style={{ marginTop: 8 }}>
                <Text style={{ fontSize: 13, color: colors.muted, fontWeight: "600" }}>
                  {meta[k].find((a) => a.id === x.id)?.name}
                </Text>
                <Chips
                  items={["BEGINNER", "INTERMEDIATE", "ADVANCED", "EXPERT"]}
                  selected={[x.proficiency]}
                  onSelect={(v) =>
                    set(k, p[k].map((y) => (y.id === x.id ? { ...y, proficiency: v } : y)))
                  }
                />
              </View>
            ))}
          </Card>
        ))}

        <Text style={{ fontSize: 17, fontWeight: "800", color: colors.ink, marginTop: 8 }}>Contact details</Text>
        {p.contacts.map((c, i) => (
          <Card key={i}>
            <Chips
              items={["EMAIL", "PHONE", "WEBSITE"]}
              selected={[c.kind]}
              onSelect={(v) => updateItem("contacts", i, "kind", v)}
            />
            <Field label="Contact value" value={c.value} onChangeText={(v) => updateItem("contacts", i, "value", v)} />
            <Chips
              items={["PRIVATE", "AUTHENTICATED", "PUBLIC"]}
              selected={[c.visibility]}
              onSelect={(v) => updateItem("contacts", i, "visibility", v)}
            />
            <Button secondary title="Remove" onPress={() => remove("contacts", i)} />
          </Card>
        ))}
        <Button
          secondary
          title="Add contact"
          onPress={() => add("contacts", { kind: "EMAIL", value: "", visibility: "PRIVATE" })}
        />

        <Text style={{ fontSize: 17, fontWeight: "800", color: colors.ink, marginTop: 8 }}>Social media</Text>
        {p.socials.map((c, i) => (
          <Card key={i}>
            <Chips
              items={[
                "Facebook",
                "X / Twitter",
                "Telegram",
                "Instagram",
                "LinkedIn",
                "GitHub",
                "YouTube",
                "WhatsApp",
                "Other",
              ]}
              selected={[c.platform]}
              onSelect={(v) => updateItem("socials", i, "platform", v)}
            />
            <Field label="Profile URL" value={c.url} onChangeText={(v) => updateItem("socials", i, "url", v)} />
            <Chips
              items={["PRIVATE", "AUTHENTICATED", "PUBLIC"]}
              selected={[c.visibility]}
              onSelect={(v) => updateItem("socials", i, "visibility", v)}
            />
            <Button secondary title="Remove" onPress={() => remove("socials", i)} />
          </Card>
        ))}
        <Button
          secondary
          title="Add social link"
          onPress={() =>
            add("socials", { platform: "Facebook", url: "", visibility: "PRIVATE" })
          }
        />

        <Text style={{ fontSize: 17, fontWeight: "800", color: colors.ink, marginTop: 8 }}>Portfolio</Text>
        {p.portfolios.map((c, i) => (
          <Card key={i}>
            {(
              [
                ["title", "Project title"],
                ["description", "Description"],
                ["imageUrl", "Image URL"],
                ["projectUrl", "Project URL"],
              ] as [string, string][]
            ).map(([k, l]) => (
              <Field
                key={k}
                label={l}
                value={c[k] || ""}
                onChangeText={(v) => updateItem("portfolios", i, k, v)}
              />
            ))}
            <Button secondary title="Remove" onPress={() => remove("portfolios", i)} />
          </Card>
        ))}
        <Button
          secondary
          title="Add project"
          onPress={() =>
            add("portfolios", { title: "", description: "", imageUrl: "", projectUrl: "" })
          }
        />

        <Button title="Save and publish" disabled={busy} onPress={() => save(true)} />
        <Button
          secondary
          title="Save as private draft"
          disabled={busy}
          onPress={() => save(false)}
        />
      </ScrollView>
    </KeyboardAvoidingView>
  );
}
