import React from "react";
import {
  ActivityIndicator,
  Image,
  StyleSheet,
  Text,
  TextInput,
  TouchableOpacity,
  View,
} from "react-native";
import type { ProfileSummary } from "@/lib/types";

export const colors = {
  ink: "#172b36",
  muted: "#64748b",
  accent: "#087f79",
  bg: "#f4f7f8",
  line: "#dce5e8",
  card: "#ffffff",
};

export function Button({
  title,
  onPress,
  secondary = false,
  disabled = false,
  danger = false,
}: {
  title: string;
  onPress?: () => void;
  secondary?: boolean;
  disabled?: boolean;
  danger?: boolean;
}) {
  return (
    <TouchableOpacity
      accessibilityRole="button"
      disabled={disabled}
      onPress={onPress}
      style={[
        s.button,
        secondary && s.secondary,
        danger && s.danger,
        disabled && { opacity: 0.5 },
      ]}
    >
      <Text
        style={[
          s.buttonText,
          secondary && { color: colors.accent },
          danger && { color: "#b91c1c" },
        ]}
      >
        {title}
      </Text>
    </TouchableOpacity>
  );
}

export function Field({
  label,
  value,
  onChangeText,
  placeholder = "",
  multiline = false,
  secureTextEntry = false,
  keyboardType = "default",
}: {
  label: string;
  value: string;
  onChangeText: (v: string) => void;
  placeholder?: string;
  multiline?: boolean;
  secureTextEntry?: boolean;
  keyboardType?: "default" | "numeric" | "email-address";
}) {
  return (
    <View style={s.field}>
      <Text style={s.label}>{label}</Text>
      <TextInput
        style={[
          s.input,
          multiline && { minHeight: 90, textAlignVertical: "top" },
        ]}
        value={value}
        onChangeText={onChangeText}
        placeholder={placeholder}
        placeholderTextColor="#83929a"
        multiline={multiline}
        secureTextEntry={secureTextEntry}
        keyboardType={keyboardType}
        autoCapitalize="none"
      />
    </View>
  );
}

export function Chips({
  items,
  selected,
  onSelect,
}: {
  items: (string | { id: string; name: string })[];
  selected: string[];
  onSelect: (id: string) => void;
}) {
  return (
    <View style={s.wrap}>
      {items.map((item) => {
        const x = typeof item === "string" ? { id: item, name: item } : item;
        const on = selected.includes(x.id);
        return (
          <TouchableOpacity
            key={x.id}
            onPress={() => onSelect(x.id)}
            style={[s.chip, on && s.chipSelected]}
          >
            <Text style={{ color: on ? "#fff" : colors.ink }}>{x.name}</Text>
          </TouchableOpacity>
        );
      })}
    </View>
  );
}

export function Avatar({ name, url, size = 52 }: { name?: string; url?: string; size?: number }) {
  return url ? (
    <Image source={{ uri: url }} style={[s.avatar, { width: size, height: size, borderRadius: size / 2 }]} />
  ) : (
    <View
      style={[
        s.avatar,
        {
          width: size,
          height: size,
          borderRadius: size / 2,
          backgroundColor: "#d6ece9",
          alignItems: "center",
          justifyContent: "center",
        },
      ]}
    >
      <Text style={{ fontSize: size / 2.2, color: colors.accent, fontWeight: "bold" }}>
        {(name || "S")[0].toUpperCase()}
      </Text>
    </View>
  );
}

export function Card({ children }: { children: React.ReactNode }) {
  return <View style={s.card}>{children}</View>;
}

export function ProfileCard({
  p,
  onPress,
}: {
  p: ProfileSummary;
  onPress?: () => void;
}) {
  return (
    <TouchableOpacity style={s.profileCard} onPress={onPress}>
      <View style={s.row}>
        <Avatar name={p.user.name} url={p.avatarUrl} />
        <View style={{ flex: 1 }}>
          <Text style={s.heading}>{p.user.name}</Text>
          <Text style={s.body}>{p.title}</Text>
          <Text style={s.muted}>
            {[p.city, p.country].filter(Boolean).join(", ")} ·{" "}
            {p.professionalType.toLowerCase()}
          </Text>
        </View>
      </View>
      <Text style={s.muted} numberOfLines={2}>
        {p.tools.map((x) => x.tool.name).join(" · ") ||
          p.skills.map((x) => x.skill.name).join(" · ")}
      </Text>
      <View style={s.row}>
        <Text style={{ color: colors.accent, fontWeight: "600", flex: 1 }}>
          {p.availability.toLowerCase()}
        </Text>
        <Text style={s.heading}>
          {p.hourlyRate === null ? "Negotiable" : `₹${p.hourlyRate}/hr`}
        </Text>
      </View>
    </TouchableOpacity>
  );
}

export function ScreenTitle({ children }: { children: React.ReactNode }) {
  return <Text style={s.screenTitle}>{children}</Text>;
}

export function Muted({ children }: { children: React.ReactNode }) {
  return <Text style={s.muted}>{children}</Text>;
}

export function Loading() {
  return <ActivityIndicator style={{ margin: 30 }} color={colors.accent} />;
}

const s = StyleSheet.create({
  button: {
    backgroundColor: colors.accent,
    borderRadius: 10,
    paddingVertical: 13,
    alignItems: "center",
    marginVertical: 5,
  },
  secondary: { backgroundColor: "transparent", borderWidth: 1, borderColor: colors.accent },
  danger: { backgroundColor: "transparent", borderWidth: 1, borderColor: "#b91c1c" },
  buttonText: { color: "#fff", fontWeight: "700", fontSize: 15 },
  field: { marginVertical: 6 },
  label: { fontSize: 13, color: colors.muted, marginBottom: 5, fontWeight: "600" },
  input: {
    backgroundColor: "#fff",
    borderWidth: 1,
    borderColor: colors.line,
    borderRadius: 10,
    paddingHorizontal: 12,
    paddingVertical: 11,
    fontSize: 15,
    color: colors.ink,
  },
  wrap: { flexDirection: "row", flexWrap: "wrap", gap: 8, marginVertical: 6 },
  chip: {
    paddingHorizontal: 12,
    paddingVertical: 7,
    borderRadius: 16,
    backgroundColor: "#eef2f4",
    borderWidth: 1,
    borderColor: colors.line,
  },
  chipSelected: { backgroundColor: colors.accent, borderColor: colors.accent },
  card: {
    backgroundColor: colors.card,
    borderRadius: 14,
    padding: 16,
    marginVertical: 8,
    borderWidth: 1,
    borderColor: colors.line,
  },
  profileCard: {
    backgroundColor: colors.card,
    borderRadius: 14,
    padding: 14,
    marginVertical: 6,
    borderWidth: 1,
    borderColor: colors.line,
  },
  avatar: { backgroundColor: "#d6ece9" },
  row: { flexDirection: "row", alignItems: "center", gap: 12 },
  heading: { fontSize: 16, fontWeight: "700", color: colors.ink },
  body: { fontSize: 14, color: colors.ink, marginTop: 2 },
  muted: { fontSize: 13, color: colors.muted, marginTop: 2 },
  screenTitle: { fontSize: 24, fontWeight: "800", color: colors.ink, marginVertical: 8 },
});
