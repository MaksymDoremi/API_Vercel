"use client";

import { useMemo, useState } from "react";
import Image from "next/image";
import Link from "next/link";
import useSWR from "swr";
import { ArrowDown, ArrowRight, ArrowUpRight, CircleAlert, Flag, Heart, KeyRound, Plus, RefreshCw, Search, ShieldCheck } from "lucide-react";
import { AlertDialog, AlertDialogAction, AlertDialogCancel, AlertDialogContent, AlertDialogDescription, AlertDialogFooter, AlertDialogHeader, AlertDialogTitle } from "@/components/ui/alert-dialog";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { PaddockProfileDetail } from "@/components/paddock-profile-detail";
import { Empty, EmptyContent, EmptyDescription, EmptyHeader, EmptyMedia, EmptyTitle } from "@/components/ui/empty";
import { Input } from "@/components/ui/input";
import { Skeleton } from "@/components/ui/skeleton";
import { PaddockEditorDialog } from "@/components/paddock-editor-dialog";
import { PaddockKeyDialog } from "@/components/paddock-key-dialog";
import { PaddockRecordCard } from "@/components/paddock-record-card";
import { fetchJson, forgetClassroomKey, getSavedClassroomKey, saveClassroomKey } from "@/lib/client-api";
import { usePaddockFavorites } from "@/lib/paddock-favorites";
import { PADDOCK_CATEGORIES, parsePaddockRecord, type PaddockEntryData, type PaddockKind, type PaddockRecord } from "@/lib/paddock";
import type { RecordDto } from "@/lib/types";

const endpoint = "https://api-vercel-three-peach.vercel.app/api/workspaces/student-4/records";
type ProfileFilter = "all" | PaddockKind;
type MutationRequest = { method: "POST" | "PUT" | "DELETE"; url: string; body?: string; kind: "save" | "delete" };

export function PaddockMarketplace() {
  const { data, error, isLoading, mutate } = useSWR<RecordDto[]>(endpoint, (url: string) => fetchJson<RecordDto[]>(url), {
    refreshInterval: 0,
    revalidateOnFocus: false,
    revalidateOnReconnect: false,
  });
  const [query, setQuery] = useState("");
  const [categoryFilter, setCategoryFilter] = useState("all");
  const [profileFilter, setProfileFilter] = useState<ProfileFilter>("all");
  const [favoritesOnly, setFavoritesOnly] = useState(false);
  const { favoriteIds, toggleFavorite } = usePaddockFavorites();
  const [editorOpen, setEditorOpen] = useState(false);
  const [editingRecord, setEditingRecord] = useState<PaddockRecord | null>(null);
  const [detailRecord, setDetailRecord] = useState<PaddockRecord | null>(null);
  const [deleteTarget, setDeleteTarget] = useState<PaddockRecord | null>(null);
  const [keyDialogOpen, setKeyDialogOpen] = useState(false);
  const [classroomKeyInput, setClassroomKeyInput] = useState("");
  const [keyError, setKeyError] = useState("");
  const [pendingMutation, setPendingMutation] = useState<MutationRequest | null>(null);
  const [busy, setBusy] = useState(false);
  const [actionError, setActionError] = useState("");
  const [statusMessage, setStatusMessage] = useState("");

  const records = useMemo(
    () => (data ?? []).map(parsePaddockRecord).filter((record): record is PaddockRecord => record !== null),
    [data],
  );
  const categoryOptions = useMemo(
    () => [...new Set([...PADDOCK_CATEGORIES, ...records.map((record) => record.data.category)])],
    [records],
  );
  const driversCount = records.filter((record) => record.data.recordType === "driver").length;
  const teamsCount = records.length - driversCount;
  const favoriteRecordIds = useMemo(
    () => new Set(records.filter((record) => favoriteIds.includes(record.data.slug || record.id) || favoriteIds.includes(record.id)).map((record) => record.id)),
    [favoriteIds, records],
  );
  const visibleRecords = useMemo(() => {
    const normalizedQuery = query.trim().toLocaleLowerCase("en");
    return records
      .filter(({ id, data }) => {
        const searchable = [data.name, data.subtitle, data.team, data.country, data.category, data.description, data.number]
          .join(" ").toLocaleLowerCase("en");
        return (
          (!normalizedQuery || searchable.includes(normalizedQuery)) &&
          (categoryFilter === "all" || data.category === categoryFilter) &&
          (profileFilter === "all" || data.recordType === profileFilter) &&
          (!favoritesOnly || favoriteRecordIds.has(id))
        );
      })
      .sort((a, b) => b.createdAt.localeCompare(a.createdAt));
  }, [categoryFilter, favoriteRecordIds, favoritesOnly, profileFilter, query, records]);

  function openNewProfile() {
    setEditingRecord(null);
    setActionError("");
    setEditorOpen(true);
  }

  function beginMutation(mutation: MutationRequest) {
    setPendingMutation(mutation);
    setActionError("");
    setStatusMessage("");
    const savedKey = getSavedClassroomKey();
    if (savedKey) {
      void sendMutation(mutation, savedKey);
      return;
    }
    setClassroomKeyInput("");
    setKeyError("");
    setKeyDialogOpen(true);
  }

  async function sendMutation(mutation: MutationRequest, key: string) {
    setBusy(true);
    setActionError("");
    try {
      const response = await fetch(mutation.url, {
        method: mutation.method,
        headers: {
          "X-API-Key": key,
          ...(mutation.body ? { "Content-Type": "application/json" } : {}),
        },
        ...(mutation.body ? { body: mutation.body } : {}),
        cache: "no-store",
      });
      const payload = (await response.json().catch(() => null)) as { error?: string } | null;

      if (response.status === 401) {
        forgetClassroomKey();
        setClassroomKeyInput("");
        setKeyError("The key was not accepted. Enter the classroom write key again.");
        setKeyDialogOpen(true);
        return;
      }
      if (!response.ok) {
        setActionError(payload?.error ?? `The request failed (${response.status}).`);
        return;
      }

      setPendingMutation(null);
      setKeyDialogOpen(false);
      setKeyError("");
      setActionError("");
      setStatusMessage(mutation.kind === "delete" ? "Profile removed from the shared roster." : "Profile saved to the shared roster.");
      setEditorOpen(false);
      setDetailRecord(null);
      setDeleteTarget(null);
      await mutate();
    } catch {
      setActionError("The API could not be reached. Check your connection and try again.");
    } finally {
      setBusy(false);
    }
  }

  function submitKey() {
    const key = classroomKeyInput.trim();
    if (!key) {
      setKeyError("Enter the classroom write key.");
      return;
    }
    if (!pendingMutation) {
      setKeyDialogOpen(false);
      return;
    }
    saveClassroomKey(key);
    setKeyError("");
    void sendMutation(pendingMutation, key);
  }

  function submitProfile(recordData: PaddockEntryData) {
    if (!editingRecord && (data?.length ?? 0) >= 100) {
      setActionError("This workspace has reached the 100-record limit.");
      return;
    }
    const body = JSON.stringify({ data: recordData });
    if (new TextEncoder().encode(body).byteLength > 8 * 1024) {
      setActionError("This profile is larger than the API 8 KB limit. Shorten the description or remove extra data.");
      return;
    }
    beginMutation({
      method: editingRecord ? "PUT" : "POST",
      url: editingRecord ? `${endpoint}/${encodeURIComponent(editingRecord.id)}` : endpoint,
      body,
      kind: "save",
    });
  }

  function confirmDelete() {
    if (!deleteTarget) return;
    const target = deleteTarget;
    setDeleteTarget(null);
    setDetailRecord(null);
    beginMutation({
      method: "DELETE",
      url: `${endpoint}/${encodeURIComponent(target.id)}`,
      kind: "delete",
    });
  }

  function resetFilters() {
    setQuery("");
    setCategoryFilter("all");
    setProfileFilter("all");
    setFavoritesOnly(false);
  }

  const inputClassName = "h-11 border-[#d9d5cb] bg-white text-[#171a19] placeholder:text-[#8a908a] focus-visible:ring-[#e7b43c]/40";

  return (
    <div lang="en" className="paddock-page min-h-screen bg-[#f2efe8] text-[#171a19]">
      <a href="#paddock-main" className="sr-only z-50 rounded-md bg-[#e7b43c] px-4 py-2 text-sm font-semibold text-[#171a19] focus:not-sr-only focus:fixed focus:left-4 focus:top-4">Skip to content</a>
      <header className="border-b border-[#d9d5cb] bg-[#f7f5ef]/95">
        <nav aria-label="Paddock navigation" className="mx-auto flex max-w-7xl items-center justify-between gap-3 px-5 py-4 sm:px-8">
          <Link href="/paddock" className="flex shrink-0 items-center gap-2.5" aria-label="Paddock home">
            <span className="flex size-10 items-center justify-center rounded-xl bg-[#171a19] text-[#e7b43c]"><Flag aria-hidden="true" className="size-5" /></span>
            <span className="text-xl font-black tracking-[-0.08em]">PADDOCK<span className="text-[#c39425]">.</span></span>
          </Link>
          <div className="hidden items-center gap-6 text-sm font-medium text-[#69716c] md:flex">
            <a href="#roster" className="transition-colors hover:text-[#171a19]">The roster</a>
            <a href="#series" className="transition-colors hover:text-[#171a19]">Series</a>
            <Link href="/docs" className="transition-colors hover:text-[#171a19]">API guide</Link>
          </div>
          <div className="flex items-center gap-2">
            <Link href="/" className="hidden text-xs font-medium text-[#69716c] transition-colors hover:text-[#171a19] sm:inline-flex">Connected World</Link>
            <Button type="button" variant="outline" onClick={() => setFavoritesOnly((value) => !value)} aria-pressed={favoritesOnly} className={`cursor-pointer rounded-full border-[#d9d5cb] bg-white px-3 text-[#171a19] hover:bg-[#efede6] ${favoritesOnly ? "ring-2 ring-[#e7b43c]/60" : ""}`}>
              <Heart data-icon="inline-start" className={favoritesOnly ? "fill-[#bb4432] text-[#bb4432]" : ""} />
              <span className="sr-only sm:not-sr-only">Favorites</span><span className="tabular-nums">{favoriteRecordIds.size}</span>
            </Button>
            <Button type="button" onClick={openNewProfile} className="cursor-pointer rounded-full bg-[#171a19] px-3 text-white hover:bg-[#303635] sm:px-4">
              <Plus data-icon="inline-start" /> <span className="hidden sm:inline">Add profile</span><span className="sm:hidden">Add</span>
            </Button>
          </div>
        </nav>
      </header>

      <main id="paddock-main" className="mx-auto max-w-7xl px-5 pb-20 sm:px-8">
        <section className="relative isolate mt-5 min-h-[480px] overflow-hidden rounded-[2rem] bg-[#171a19] text-white sm:mt-7 sm:min-h-[520px]" aria-labelledby="paddock-heading">
          <Image src="/paddock-hero.png" alt="Unbranded endurance race car in a pit lane at sunrise" fill priority sizes="(max-width: 768px) 100vw, 1280px" className="-z-20 object-cover object-[65%_center]" />
          <div aria-hidden="true" className="absolute inset-0 -z-10 bg-[linear-gradient(90deg,rgba(15,18,17,0.94)_0%,rgba(15,18,17,0.75)_48%,rgba(15,18,17,0.18)_100%)]" />
          <div className="relative flex min-h-[480px] max-w-3xl flex-col justify-between p-7 sm:min-h-[520px] sm:p-12 lg:p-14">
            <div className="inline-flex w-fit items-center gap-2 rounded-full border border-white/20 bg-black/25 px-3 py-1.5 text-xs font-medium text-white/85 backdrop-blur-sm">
              <span className="size-1.5 rounded-full bg-[#e7b43c]" />VAŠEK&apos;S MOTORSPORT ROSTER <span className="text-white/45">/</span> student-4
            </div>
            <div className="pb-1 pt-12 sm:pt-16">
              <p className="mb-4 text-xs font-semibold tracking-[0.22em] text-[#f0c75e] uppercase">Six series. One starting grid.</p>
              <h1 id="paddock-heading" className="max-w-2xl text-5xl font-semibold leading-[0.96] tracking-[-0.065em] sm:text-6xl lg:text-7xl">Meet the people<br />behind the <span className="text-[#f0c75e]">speed.</span></h1>
              <p className="mt-5 max-w-lg text-base leading-7 text-white/75 sm:text-lg">A living paddock of drivers and teams across the world&apos;s most demanding racing series.</p>
              <div className="mt-8 flex flex-wrap items-center gap-3">
                <a href="#roster" className="inline-flex h-11 items-center gap-2 rounded-full bg-[#e7b43c] px-5 text-sm font-semibold text-[#171a19] transition-transform hover:-translate-y-0.5">Explore the roster <ArrowRight aria-hidden="true" className="size-4" /></a>
                <span className="inline-flex items-center gap-2 text-xs text-white/70"><ShieldCheck aria-hidden="true" className="size-4 text-[#f0c75e]" />Live shared API data</span>
              </div>
            </div>
            <div className="grid max-w-xl grid-cols-3 gap-2 border-t border-white/20 pt-4 sm:gap-4">
              <div><p className="text-2xl font-semibold tabular-nums sm:text-3xl">{isLoading ? "—" : records.length}</p><p className="mt-1 text-[10px] font-semibold tracking-[0.15em] text-white/60 uppercase sm:text-xs">Profiles</p></div>
              <div><p className="text-2xl font-semibold tabular-nums sm:text-3xl">{isLoading ? "—" : driversCount}</p><p className="mt-1 text-[10px] font-semibold tracking-[0.15em] text-white/60 uppercase sm:text-xs">Drivers</p></div>
              <div><p className="text-2xl font-semibold tabular-nums sm:text-3xl">{isLoading ? "—" : teamsCount}</p><p className="mt-1 text-[10px] font-semibold tracking-[0.15em] text-white/60 uppercase sm:text-xs">Teams</p></div>
            </div>
          </div>
        </section>

        <section id="series" aria-labelledby="series-heading" className="scroll-mt-8 pt-12 sm:pt-16">
          <div className="flex flex-col gap-5 sm:flex-row sm:items-end sm:justify-between">
            <div>
              <p className="text-[10px] font-bold tracking-[0.2em] text-[#9b7720] uppercase">The world of racing</p>
              <h2 id="series-heading" className="mt-2 text-2xl font-semibold tracking-[-0.045em] sm:text-3xl">Six series. Different worlds.</h2>
            </div>
            <p className="max-w-md text-sm leading-6 text-[#69716c]">From single-seater precision to endurance racing and two-wheel speed, find your corner of the paddock.</p>
          </div>
          <div className="mt-5 flex flex-wrap gap-2">
            {PADDOCK_CATEGORIES.map((category, index) => (
              <span key={category} className="inline-flex items-center gap-2 rounded-full border border-[#d9d5cb] bg-white/75 px-3.5 py-2 text-xs font-medium text-[#3e4540]">
                <span className="font-mono text-[10px] text-[#a17a1d]">0{index + 1}</span>{category}
              </span>
            ))}
          </div>
        </section>

        <section id="roster" aria-labelledby="roster-heading" className="scroll-mt-8 pt-14 sm:pt-20">
          <div className="flex flex-col gap-5 sm:flex-row sm:items-end sm:justify-between">
            <div>
              <p className="text-[10px] font-bold tracking-[0.2em] text-[#9b7720] uppercase">Paddock directory · student-4</p>
              <h2 id="roster-heading" className="mt-2 text-3xl font-semibold tracking-[-0.05em] sm:text-4xl">The roster<span className="text-[#c39425]">.</span></h2>
            </div>
            <div className="flex flex-col gap-3 sm:flex-row sm:items-center">
              <p className="max-w-sm text-sm leading-6 text-[#69716c]">Profiles load directly from Vašek&apos;s shared workspace. Refresh to see the latest records.</p>
              <Button type="button" variant="outline" size="sm" onClick={() => void mutate()} disabled={isLoading || busy} className="w-fit cursor-pointer shrink-0 rounded-full border-[#d9d5cb] bg-white text-[#171a19] hover:bg-[#efede6]">
                <RefreshCw data-icon="inline-start" className={isLoading ? "animate-spin" : ""} />Refresh
              </Button>
            </div>
          </div>

          <Card className="mt-6 border-[#d9d5cb] bg-white/80 text-[#171a19] shadow-none">
            <CardContent className="flex flex-col gap-3 px-3 py-3 sm:px-4">
              <div className="grid gap-3 lg:grid-cols-[minmax(220px,1fr)_auto_auto]">
                <div className="relative">
                  <label htmlFor="paddock-search" className="sr-only">Search names, teams or series</label>
                  <Search aria-hidden="true" className="pointer-events-none absolute left-3.5 top-1/2 size-4 -translate-y-1/2 text-[#7c837d]" />
                  <Input id="paddock-search" type="search" value={query} onChange={(event) => setQuery(event.target.value)} placeholder="Driver, team, country…" className={`${inputClassName} pl-10`} />
                </div>
                <div>
                  <label htmlFor="paddock-profile-filter" className="sr-only">Filter by profile type</label>
                  <select id="paddock-profile-filter" value={profileFilter} onChange={(event) => setProfileFilter(event.target.value as ProfileFilter)} className="h-11 min-w-36 rounded-lg border border-[#d9d5cb] bg-white px-3 text-sm text-[#171a19] outline-none focus-visible:ring-2 focus-visible:ring-[#e7b43c]/50">
                    <option value="all">Drivers & teams</option>
                    <option value="driver">Drivers only</option>
                    <option value="team">Teams only</option>
                  </select>
                </div>
                <div className="relative">
                  <label htmlFor="paddock-category-filter" className="sr-only">Filter by racing series</label>
                  <ArrowDown aria-hidden="true" className="pointer-events-none absolute left-3 top-1/2 size-4 -translate-y-1/2 text-[#7c837d]" />
                  <select id="paddock-category-filter" value={categoryFilter} onChange={(event) => setCategoryFilter(event.target.value)} className="h-11 min-w-44 rounded-lg border border-[#d9d5cb] bg-white pl-9 pr-3 text-sm text-[#171a19] outline-none focus-visible:ring-2 focus-visible:ring-[#e7b43c]/50">
                    <option value="all">All series</option>
                    {categoryOptions.map((category) => <option key={category} value={category}>{category}</option>)}
                  </select>
                </div>
              </div>
              <div className="flex flex-wrap items-center justify-between gap-2 border-t border-[#e6e2d8] px-1 pt-3">
                <div className="flex flex-wrap gap-2" role="group" aria-label="Roster view">
                  <button type="button" aria-pressed={!favoritesOnly} onClick={() => setFavoritesOnly(false)} className={`cursor-pointer rounded-full px-3 py-1.5 text-xs font-semibold transition-colors ${!favoritesOnly ? "bg-[#171a19] text-white" : "text-[#69716c] hover:bg-[#efede6]"}`}>All profiles</button>
                  <button type="button" aria-pressed={favoritesOnly} onClick={() => setFavoritesOnly(true)} className={`inline-flex cursor-pointer items-center gap-1.5 rounded-full px-3 py-1.5 text-xs font-semibold transition-colors ${favoritesOnly ? "bg-[#171a19] text-white" : "text-[#69716c] hover:bg-[#efede6]"}`}><Heart aria-hidden="true" className="size-3.5" />Favorites</button>
                </div>
                <p aria-live="polite" className="text-xs text-[#69716c]">{isLoading ? "Loading roster…" : `${visibleRecords.length} of ${records.length} profiles`}</p>
              </div>
            </CardContent>
          </Card>

          {statusMessage && <p role="status" className="mt-4 rounded-xl border border-emerald-800/15 bg-emerald-900/5 px-4 py-3 text-sm text-emerald-950">{statusMessage}</p>}
          {actionError && <div role="alert" className="mt-4 flex items-start gap-2 rounded-xl border border-rose-800/15 bg-rose-50 px-4 py-3 text-sm text-rose-900"><CircleAlert aria-hidden="true" className="mt-0.5 size-4 shrink-0" /><p>{actionError}</p></div>}

          {isLoading ? (
            <div className="mt-6 grid gap-5 sm:grid-cols-2 xl:grid-cols-3" aria-label="Loading Paddock profiles">
              {Array.from({ length: 3 }, (_, index) => <Card key={index} className="overflow-hidden border-[#d9d5cb] bg-white"><Skeleton className="aspect-[1.08] w-full rounded-none" /><CardContent className="flex flex-col gap-3 px-5 py-5"><Skeleton className="h-3 w-20" /><Skeleton className="h-6 w-40" /><Skeleton className="mt-3 h-8 w-full" /></CardContent></Card>)}
            </div>
          ) : error ? (
            <div role="alert" className="mt-6 rounded-2xl border border-rose-800/15 bg-rose-50 p-6 text-rose-900">
              <p className="font-semibold">The shared roster could not be loaded.</p>
              <p className="mt-1 text-sm text-rose-800">{error instanceof Error ? error.message : "Check your connection and try again."}</p>
              <Button type="button" variant="outline" className="mt-4 cursor-pointer rounded-full border-rose-800/20 text-rose-900 hover:bg-rose-100" onClick={() => void mutate()}><RefreshCw data-icon="inline-start" />Try again</Button>
            </div>
          ) : visibleRecords.length > 0 ? (
            <div className="mt-6 grid items-start gap-5 sm:grid-cols-2 xl:grid-cols-3">
              {visibleRecords.map((record) => <PaddockRecordCard key={record.data.slug || record.id} record={record} favorite={favoriteRecordIds.has(record.id)} onFavorite={(record) => toggleFavorite(record.data.slug, record.id)} onOpen={setDetailRecord} />)}
            </div>
          ) : records.length === 0 ? (
            <div className="mt-6 rounded-[1.65rem] border border-[#d9d5cb] bg-white/70">
              <Empty className="min-h-72 border-0 bg-transparent">
                <EmptyHeader>
                  <EmptyMedia variant="icon" className="bg-[#f2d47f] text-[#171a19]"><Flag aria-hidden="true" /></EmptyMedia>
                  <EmptyTitle className="text-[#171a19]">The paddock is waiting for its first profile</EmptyTitle>
                  <EmptyDescription className="max-w-lg text-[#69716c]">This API workspace currently has no Paddock records. Add a driver or team with the classroom write key; no demo records are inserted automatically.</EmptyDescription>
                </EmptyHeader>
                <EmptyContent><Button type="button" onClick={openNewProfile} className="cursor-pointer rounded-full bg-[#171a19] text-white hover:bg-[#303635]"><Plus data-icon="inline-start" />Add the first profile</Button></EmptyContent>
              </Empty>
            </div>
          ) : (
            <div className="mt-6 rounded-2xl border border-dashed border-[#cfcabf] bg-white/50 px-6 py-14 text-center">
              <div className="mx-auto flex size-12 items-center justify-center rounded-full bg-[#f2d47f] text-[#171a19]"><Search aria-hidden="true" className="size-5" /></div>
              <h3 className="mt-4 text-lg font-semibold">No profiles match those filters</h3>
              <p className="mt-1 text-sm text-[#69716c]">Try another search or reset the current filters.</p>
              <Button type="button" variant="outline" className="mt-4 cursor-pointer rounded-full border-[#d9d5cb] bg-white text-[#171a19]" onClick={resetFilters}>Reset filters</Button>
            </div>
          )}

          <section className="mt-10 flex flex-col gap-4 rounded-2xl border border-[#d9d5cb] bg-white/70 p-5 sm:flex-row sm:items-center sm:justify-between sm:p-6" aria-label="API connection information">
            <div className="flex items-start gap-3">
              <div className="mt-0.5 flex size-9 shrink-0 items-center justify-center rounded-xl bg-[#f2d47f] text-[#171a19]"><KeyRound aria-hidden="true" className="size-4" /></div>
              <div><h3 className="text-sm font-semibold">Read openly. Write with permission.</h3><p className="mt-1 max-w-2xl text-sm leading-6 text-[#69716c]">Profiles are loaded from the public API. Adding, editing, or deleting needs a teacher-provided key. The key is entered manually and held only in browser session storage.</p></div>
            </div>
            <Link href="/docs" className="inline-flex shrink-0 items-center gap-2 text-sm font-semibold text-[#6c5316] transition-colors hover:text-[#171a19]">API guide <ArrowUpRight aria-hidden="true" className="size-4" /></Link>
          </section>
        </section>
      </main>

      <PaddockProfileDetail
        key={detailRecord?.id ?? "closed"}
        record={detailRecord}
        onOpenChange={(open) => { if (!open) setDetailRecord(null); }}
        onEdit={(record) => { setEditingRecord(record); setDetailRecord(null); setEditorOpen(true); }}
        onDelete={(record) => { setDeleteTarget(record); setDetailRecord(null); }}
      />
      {editorOpen && <PaddockEditorDialog key={editingRecord?.id ?? "new"} open={editorOpen} record={editingRecord} busy={busy} onOpenChange={setEditorOpen} onSave={submitProfile} />}
      <PaddockKeyDialog open={keyDialogOpen} value={classroomKeyInput} error={keyError} busy={busy} onOpenChange={(open) => { setKeyDialogOpen(open); if (!open) { setPendingMutation(null); setKeyError(""); } }} onValueChange={setClassroomKeyInput} onSubmit={submitKey} />
      <AlertDialog open={Boolean(deleteTarget)} onOpenChange={(open) => { if (!open) setDeleteTarget(null); }}>
        <AlertDialogContent className="border-[#d9d5cb] bg-[#f7f5ef] text-[#171a19]">
          <AlertDialogHeader>
            <AlertDialogTitle className="text-[#171a19]">Delete this profile?</AlertDialogTitle>
            <AlertDialogDescription className="text-[#69716c]">{deleteTarget ? `${deleteTarget.data.name} will be removed from the shared API workspace. This cannot be undone.` : "This profile will be removed from the shared API workspace."}</AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter className="border-[#e6e2d8] bg-[#efede6]">
            <AlertDialogCancel className="cursor-pointer border-[#d9d5cb] bg-white text-[#171a19]">Cancel</AlertDialogCancel>
            <AlertDialogAction onClick={confirmDelete} disabled={busy} className="cursor-pointer bg-[#9c392b] text-white hover:bg-[#802e23]">Delete profile</AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </div>
  );
}
