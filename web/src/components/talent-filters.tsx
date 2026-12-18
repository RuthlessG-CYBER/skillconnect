"use client";

import { useState } from "react";
import { Check, ChevronDown, IndianRupee, Layers, LayoutGrid, Search, SlidersHorizontal, Wrench, X } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Sheet, SheetContent, SheetFooter, SheetHeader, SheetTitle, SheetTrigger } from "@/components/ui/sheet";
import type { Metadata } from "@/lib/types";

const suggestions = ["Video editor", "React", "Figma", "UI design", "Python"];

export const defaults = { q: "", category: "", skill: "", tool: "", maxRate: "", availability: "" };
export type Filters = typeof defaults;

const groups = [
  { key: "category", title: "Category", source: "categories", icon: LayoutGrid },
  { key: "skill", title: "Skill", source: "skills", icon: Layers },
  { key: "tool", title: "Software", source: "tools", icon: Wrench },
  { key: "maxRate", title: "Hourly rate", source: null, icon: IndianRupee },
] as const;

type Group = typeof groups[number];
type Props = {
  showSuggestions?: boolean;
  meta?: Metadata;
  metaError?: boolean;
  retry?: () => void;
  value: Filters;
  onChange: (filters: Filters) => void;
};

function selectedLabel(group: Group, meta: Metadata | undefined, filters: Filters) {
  const value = filters[group.key];
  if (!value) return "";
  if (!group.source) return `Up to ₹${Number(value).toLocaleString("en-IN")}/hr`;
  return meta?.[group.source].find(item => item.id === value)?.name ?? group.title;
}

function Choices({ group, meta, value, onSelect }: {
  group: Group;
  meta?: Metadata;
  value: string;
  onSelect: (value: string) => void;
}) {
  const [query, setQuery] = useState("");
  if (!group.source) {
    return (
      <div className="space-y-4">
        <label className="block text-sm font-medium">
          Maximum hourly rate
          <span className="mt-2 flex h-11 items-center gap-2 rounded-md border bg-white px-3 focus-within:ring-1">
            ₹
            <input type="number" min="0" step="1" inputMode="numeric" value={value} placeholder="Any rate"
              onChange={e => { if (/^\d*$/.test(e.target.value)) onSelect(e.target.value); }} className="min-w-0 flex-1 focus-visible:!outline-none" />
            <span className="text-xs text-muted-foreground">/ hr</span>
          </span>
        </label>
        <div className="flex flex-wrap gap-2">
          {[500, 1000, 2000].map(rate => (
            <button key={rate} type="button" aria-pressed={value === String(rate)}
              onClick={() => onSelect(String(rate))}
              className="flex-1 rounded-md border px-2 py-2 text-xs hover:bg-muted aria-pressed:border-black aria-pressed:bg-black aria-pressed:text-white">
              ₹{rate.toLocaleString("en-IN")}
            </button>
          ))}
        </div>
        <button type="button" className="text-sm underline underline-offset-4" onClick={() => onSelect("")}>Any rate</button>
      </div>
    );
  }

  if (!meta) return null;
  const options = meta[group.source].filter(item => item.name.toLowerCase().includes(query.trim().toLowerCase()));
  return (
    <>
      <label className="mb-2 flex h-11 items-center gap-2 rounded-md bg-muted px-3 focus-within:ring-1">
        <Search size={16} className="text-muted-foreground" />
        <input type="search" aria-label={`Search ${group.title.toLowerCase()}`} placeholder={`Search ${group.title.toLowerCase()}`}
          value={query} onChange={e => setQuery(e.target.value)} className="min-w-0 flex-1 text-sm focus-visible:!outline-none" />
      </label>
      <div className="max-h-60 overflow-y-auto overscroll-contain">
        {!options.length && <p className="p-3 text-sm text-muted-foreground">No matching options</p>}
        {[{ id: "", name: `Any ${group.title.toLowerCase()}` }, ...options].map(item => (
          <button key={item.id} type="button" aria-pressed={value === item.id} onClick={() => onSelect(item.id)}
            className="flex min-h-11 w-full items-center justify-between gap-2 rounded-md px-3 py-2 text-left text-sm wrap-anywhere hover:bg-muted focus-visible:-outline-offset-2 aria-pressed:font-semibold">
            {item.name}
            {value === item.id && <Check size={16} className="shrink-0" />}
          </button>
        ))}
      </div>
    </>
  );
}

function Availability({ value, onChange }: Pick<Props, "value" | "onChange">) {
  return (
    <button type="button" role="switch" aria-checked={!!value.availability}
      onClick={() => onChange({ ...value, availability: value.availability ? "" : "AVAILABLE" })}
      className="inline-flex h-11 items-center gap-2 whitespace-nowrap text-[13px] font-medium">
      <span className={`flex h-5 w-9 items-center rounded-full p-0.5 ${value.availability ? "bg-black" : "bg-neutral-400"}`}>
        <span className={`size-4 rounded-full bg-white motion-safe:transition-transform ${value.availability ? "translate-x-4" : ""}`} />
      </span>
      Available only
    </button>
  );
}

export default function TalentFilters({ value, meta, onChange, metaError, retry, showSuggestions = true }: Props) {
  const [open, setOpen] = useState(false);
  const [draft, setDraft] = useState(value);
  const [expanded, setExpanded] = useState<Group["key"] | null>(null);
  const selected = [
    { key: "q", label: value.q },
    ...groups.map(group => ({ key: group.key, label: selectedLabel(group, meta, value) })),
    { key: "availability", label: value.availability && "Available only" },
  ].filter(item => item.label);

  return (
    <>
      <Sheet open={open} onOpenChange={next => {
        if (next) { setDraft(value); setExpanded(null); }
        setOpen(next);
      }}>
        <SheetTrigger render={<Button className="h-11 gap-2 px-3 sm:px-5" />}>
          <SlidersHorizontal /> Search &amp; filters
        </SheetTrigger>
        <SheetContent className="gap-0 data-[side=right]:w-full data-[side=right]:sm:max-w-md">
          <SheetHeader className="border-b p-5"><SheetTitle>Search &amp; filters</SheetTitle></SheetHeader>
          <div className="min-h-0 flex-1 divide-y overflow-y-auto overscroll-contain px-5">
            <form id="talent-search" role="search" className="py-5" onSubmit={event => {
              event.preventDefault();
              onChange({ ...draft, q: draft.q.trim() });
              setOpen(false);
            }}>
              <label className="flex h-12 items-center gap-3 rounded-md border bg-white px-3 focus-within:ring-1">
                <Search size={18} />
                <input type="search" aria-label="Search talent" value={draft.q} maxLength={150}
                  placeholder="Search by skill, name or city" onChange={e => setDraft({ ...draft, q: e.target.value })}
                  className="min-w-0 flex-1 text-base focus-visible:!outline-none" />
              </label>
              {showSuggestions && <div className="mt-3 flex flex-wrap items-center gap-x-3 text-xs text-muted-foreground">
                <span className="font-medium text-foreground">Popular</span>
                {suggestions.map(term => (
                  <button key={term} type="button" onClick={() => setDraft({ ...draft, q: term })}
                    aria-pressed={draft.q.toLowerCase() === term.toLowerCase()}
                    className="py-1.5 underline-offset-4 hover:text-black hover:underline aria-pressed:text-black aria-pressed:underline">
                    {term}
                  </button>
                ))}
              </div>}
            </form>
            {!meta && (metaError ? (
              <p role="alert" className="py-4">Couldn’t load filters. <button className="font-semibold underline" onClick={retry}>Retry</button></p>
            ) : <p role="status" className="py-4">Loading filters…</p>)}
            {groups.filter(group => !group.source || meta).map(group => (
              <div key={group.key}>
                <button type="button" aria-expanded={expanded === group.key}
                  className="flex min-h-16 w-full items-center gap-3 text-left font-medium"
                  onClick={() => setExpanded(expanded === group.key ? null : group.key)}>
                  <group.icon size={18} />{group.title}
                  <span className="ml-auto min-w-0 flex-1 truncate text-right text-xs text-muted-foreground">{selectedLabel(group, meta, draft)}</span>
                  <ChevronDown size={16} className={expanded === group.key ? "rotate-180" : ""} />
                </button>
                {expanded === group.key && <div className="pb-4">
                  <Choices group={group} meta={meta} value={draft[group.key]} onSelect={choice => {
                    setDraft({ ...draft, [group.key]: choice });
                    if (group.source) setExpanded(null);
                  }} />
                </div>}
              </div>
            ))}
            <div className="py-2"><Availability value={draft} onChange={setDraft} /></div>
          </div>
          <SheetFooter className="flex-row items-center gap-6 border-t p-5">
            <button type="button" className="h-11 font-medium underline underline-offset-4"
              onClick={() => { setDraft(defaults); setExpanded(null); }}>Reset</button>
            <Button type="submit" form="talent-search" className="h-12 flex-1">Show results</Button>
          </SheetFooter>
        </SheetContent>
      </Sheet>
      {selected.length > 0 && (
        <div className="col-span-full flex min-w-0 flex-wrap items-center gap-2">
          {selected.map(({ key, label }) => (
            <button key={key} aria-label={key === "q" ? "Clear search" : `Remove ${label} filter`}
              className="inline-flex max-w-full items-center gap-2 rounded-full border bg-white px-3 py-1.5 text-xs font-medium hover:border-black"
              onClick={() => onChange({ ...value, [key]: "" })}>
              {key === "q" && <Search size={14} />}
              <span className="truncate">{label}</span><X size={14} />
            </button>
          ))}
          <button className="px-1 py-2 text-xs font-semibold underline underline-offset-4" onClick={() => onChange(defaults)}>Clear all</button>
        </div>
      )}
    </>
  );
}
