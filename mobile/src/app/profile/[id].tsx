import React, { useEffect, useState } from "react";
import {
  Alert,
  Image,
  KeyboardAvoidingView,
  Linking,
  Modal,
  Platform,
  ScrollView,
  Text,
  TouchableOpacity,
  View,
} from "react-native";
import { router, useLocalSearchParams } from "expo-router";
import { api } from "@/lib/api";
import { useAuth } from "@/lib/auth";
import type { ProfileSummary } from "@/lib/types";
import { Avatar, Button, Card, Field, Loading, Muted, colors } from "@/components/ui";

const show = (e: unknown) =>
  Alert.alert("SkillConnect", e instanceof Error ? e.message : String(e));
const safeUrl = (u: string) => {
  if (/^https?:\/\//i.test(u)) Linking.openURL(u).catch(show);
};

export default function ProfileDetailScreen() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const { token, user } = useAuth();
  const [p, setP] = useState<ProfileSummary | null>(null);
  const [bookmarks, setBookmarks] = useState<string[]>([]);
  const [reportOpen, setReportOpen] = useState(false);
  const [reason, setReason] = useState("");

  useEffect(() => {
    if (!token || !id) return;
    api<ProfileSummary>("/profiles/" + id, token)
      .then(setP)
      .catch(show);
    api<ProfileSummary[]>("/bookmarks", token)
      .then((d) => setBookmarks(d.map((x) => x.id)))
      .catch(() => {});
  }, [id, token]);

  if (!p) return <Loading />;

  async function act(fn: () => Promise<unknown>) {
    try {
      await fn();
    } catch (e) {
      show(e);
    }
  }

  return (
    <ScrollView
      contentContainerStyle={{ padding: 16, paddingBottom: 60 }}
      style={{ backgroundColor: colors.bg }}
    >
      <Button secondary title="Back" onPress={() => router.back()} />
      <Card>
        <View style={{ flexDirection: "row", alignItems: "center", gap: 12 }}>
          <Avatar name={p.user.name} url={p.avatarUrl} size={64} />
          <View style={{ flex: 1 }}>
            <Text style={{ fontSize: 20, fontWeight: "800", color: colors.ink }}>
              {p.user.name}
            </Text>
            <Text style={{ fontSize: 15, color: colors.ink }}>{p.title}</Text>
            <Muted>
              {[p.city, p.country].filter(Boolean).join(", ")}
            </Muted>
          </View>
        </View>
        {!!p.bio && <Text style={{ marginTop: 10, color: colors.ink }}>{p.bio}</Text>}
        <Muted>
          {p.professionalType} · {p.experienceMonths} months experience ·{" "}
          {p.availability}
        </Muted>
        <Text style={{ fontSize: 18, fontWeight: "800", color: colors.accent, marginTop: 6 }}>
          {p.hourlyRate === null ? "Negotiable" : `₹${p.hourlyRate}/hr`}
        </Text>
        {p.userId !== user?.id && (
          <>
            <Button
              title="Message freelancer"
              onPress={() =>
                act(async () => {
                  const c = await api<{ id: string }>("/conversations", token, "POST", {
                    userId: p.userId,
                  });
                  router.push({
                    pathname: "/chat/[id]",
                    params: { id: c.id, name: p.user.name },
                  });
                })
              }
            />
            <Button
              secondary
              title={bookmarks.includes(p.id) ? "Remove bookmark" : "Save freelancer"}
              onPress={() =>
                act(async () => {
                  await api(
                    "/bookmarks/" + p.id,
                    token,
                    bookmarks.includes(p.id) ? "DELETE" : "PUT",
                  );
                  api<ProfileSummary[]>("/bookmarks", token)
                    .then((d) => setBookmarks(d.map((x) => x.id)))
                    .catch(() => {});
                })
              }
            />
            <Button
              danger
              title="Block this user"
              onPress={() =>
                act(async () => {
                  await api("/blocks/" + p.userId, token, "PUT");
                  Alert.alert("Blocked", "You will no longer see this user.");
                  router.back();
                })
              }
            />
            <Button
              danger
              title="Report this profile"
              onPress={() => setReportOpen(true)}
            />
          </>
        )}
      </Card>

      <Card>
        <Text style={{ fontSize: 17, fontWeight: "800", color: colors.ink }}>Expertise</Text>
        {p.categories.map((x) => (
          <Text key={x.categoryId} style={{ color: colors.ink, marginTop: 4 }}>
            {x.category.name}
          </Text>
        ))}
        {p.skills.map((x) => (
          <Text key={x.skillId} style={{ color: colors.ink, marginTop: 4 }}>
            {x.skill.name} · {x.proficiency}
          </Text>
        ))}
        {p.tools.map((x) => (
          <Text key={x.toolId} style={{ color: colors.ink, marginTop: 4 }}>
            {x.tool.name} · {x.proficiency}
          </Text>
        ))}
      </Card>

      {!!p.contacts.length && (
        <Card>
          <Text style={{ fontSize: 17, fontWeight: "800", color: colors.ink }}>Contact</Text>
          {p.contacts.map((c) => (
            <Text key={c.id} style={{ color: colors.accent, marginTop: 4 }}>
              {c.kind}: {c.value}
            </Text>
          ))}
          {p.socials.map((c) => (
            <TouchableOpacity key={c.id} onPress={() => safeUrl(c.url)}>
              <Text style={{ color: colors.accent, marginTop: 4 }}>
                {c.platform}: {c.url}
              </Text>
            </TouchableOpacity>
          ))}
        </Card>
      )}

      {!!p.portfolios.length && (
        <Card>
          <Text style={{ fontSize: 17, fontWeight: "800", color: colors.ink }}>Portfolio</Text>
          {p.portfolios.map((x) => (
            <View key={x.id} style={{ gap: 6, marginTop: 12 }}>
              {!!x.imageUrl && (
                <Image
                  source={{ uri: x.imageUrl }}
                  style={{ height: 160, borderRadius: 10 }}
                  resizeMode="cover"
                />
              )}
              <Text style={{ fontSize: 15, fontWeight: "700", color: colors.ink }}>
                {x.title}
              </Text>
              {!!x.description && <Text style={{ color: colors.ink }}>{x.description}</Text>}
              {!!x.projectUrl && (
                <Button secondary title="Open project" onPress={() => safeUrl(x.projectUrl)} />
              )}
            </View>
          ))}
        </Card>
      )}

      <Modal visible={reportOpen} transparent animationType="fade">
        <KeyboardAvoidingView
          style={{ flex: 1, backgroundColor: "rgba(0,0,0,0.4)", justifyContent: "center", padding: 24 }}
          behavior={Platform.OS === "ios" ? "padding" : undefined}
        >
          <View style={{ backgroundColor: "#fff", borderRadius: 16, padding: 20 }}>
            <Text style={{ fontSize: 18, fontWeight: "800", color: colors.ink, marginBottom: 10 }}>
              Report {p.user.name}
            </Text>
            <Field
              label="Reason for report"
              value={reason}
              onChangeText={setReason}
              multiline
              placeholder="Describe the issue…"
            />
            <Button
              title="Submit report"
              disabled={reason.trim().length < 3}
              onPress={() =>
                act(async () => {
                  await api("/reports", token, "POST", {
                    reportedId: p.userId,
                    reason: reason.trim(),
                  });
                  setReportOpen(false);
                  setReason("");
                  Alert.alert("Reported", "Thanks — our team will review it.");
                })
              }
            />
            <Button secondary title="Cancel" onPress={() => setReportOpen(false)} />
          </View>
        </KeyboardAvoidingView>
      </Modal>
    </ScrollView>
  );
}
