"use client";

import { useMemo, useState } from "react";
import Image from "next/image";
import Link from "next/link";
import useSWR from "swr";
import { ArrowDownWideNarrow, ArrowRight, ArrowUpRight, CarFront, CircleAlert, KeyRound, Plus, RefreshCw, Search, ShieldCheck } from "lucide-react";
import { Button, buttonVariants } from "@/components/ui/button";
import { AlertDialog, AlertDialogAction, AlertDialogCancel, AlertDialogContent, AlertDialogDescription, AlertDialogFooter, AlertDialogHeader, AlertDialogTitle } from "@/components/ui/alert-dialog";
import { Empty, EmptyContent, EmptyDescription, EmptyHeader, EmptyMedia, EmptyTitle } from "@/components/ui/empty";
import { Input } from "@/components/ui/input";
import { Skeleton } from "@/components/ui/skeleton";
import { VroomCarCard } from "@/components/vroom-car-card";
import { VroomKeyDialog } from "@/components/vroom-key-dialog";
import { VroomListingDialog } from "@/components/vroom-listing-dialog";
import { VroomOfferDialog } from "@/components/vroom-offer-dialog";
import { fetchJson, forgetClassroomKey, getSavedClassroomKey, saveClassroomKey } from "@/lib/client-api";
import type { RecordDto } from "@/lib/types";
import { damageLabels, parseCarRecord, type CarRecord, type CarRecordData, type DamageLevel, type PriceOffer } from "@/lib/vroom";

const endpoint = "https://api-vercel-three-peach.vercel.app/api/workspaces/student-2/records";

type MutationRequest = {
  method: "POST" | "PUT" | "DELETE";
  url: string;
  body?: string;
  kind: "listing" | "offer" | "delete";
};

type SortOrder = "newest" | "price-asc" | "price-desc";

export function VroomMarketplace() {
  const { data, error, isLoading, mutate } = useSWR<RecordDto[]>(endpoint, (url: string) => fetchJson<RecordDto[]>(url), {
    refreshInterval: 0,
    revalidateOnFocus: false,
    revalidateOnReconnect: false,
  });
  const [search, setSearch] = useState("");
  const [damageFilter, setDamageFilter] = useState<DamageLevel | "all">("all");
  const [fuelFilter, setFuelFilter] = useState("all");
  const [sortOrder, setSortOrder] = useState<SortOrder>("newest");
  const [listingOpen, setListingOpen] = useState(false);
  const [editingRecord, setEditingRecord] = useState<CarRecord | null>(null);
  const [offerRecord, setOfferRecord] = useState<CarRecord | null>(null);
  const [deleteTarget, setDeleteTarget] = useState<CarRecord | null>(null);
  const [keyDialogOpen, setKeyDialogOpen] = useState(false);
  const [classroomKeyInput, setClassroomKeyInput] = useState("");
  const [keyError, setKeyError] = useState("");
  const [pendingMutation, setPendingMutation] = useState<MutationRequest | null>(null);
  const [busy, setBusy] = useState(false);
  const [actionError, setActionError] = useState("");
  const [statusMessage, setStatusMessage] = useState("");

  const allRecords = useMemo(() => (data ?? []).map(parseCarRecord).filter((record): record is CarRecord => record !== null), [data]);
  const fuels = useMemo(() => [...new Set(allRecords.map((record) => record.data.fuel))].sort((a, b) => a.localeCompare(b, "cs")), [allRecords]);
  const visibleRecords = useMemo(() => {
    const normalizedSearch = search.trim().toLocaleLowerCase("cs-CZ");
    return allRecords
      .filter((record) => {
        const searchable = `${record.data.make} ${record.data.model} ${record.data.description} ${record.data.fuel}`.toLocaleLowerCase("cs-CZ");
        return (
          (!normalizedSearch || searchable.includes(normalizedSearch)) &&
          (damageFilter === "all" || record.data.damage === damageFilter) &&
          (fuelFilter === "all" || record.data.fuel === fuelFilter)
        );
      })
      .sort((a, b) => {
        if (sortOrder === "price-asc") return a.data.price - b.data.price;
        if (sortOrder === "price-desc") return b.data.price - a.data.price;
        return new Date(b.updatedAt || b.createdAt).getTime() - new Date(a.updatedAt || a.createdAt).getTime();
      });
  }, [allRecords, damageFilter, fuelFilter, search, sortOrder]);

  function openNewListing() {
    setEditingRecord(null);
    setActionError("");
    setListingOpen(true);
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
        setKeyError("Klíč nebyl přijat. Zadejte classroom write key znovu.");
        setKeyDialogOpen(true);
        return;
      }
      if (!response.ok) {
        setActionError(payload?.error ?? `Požadavek selhal (${response.status}).`);
        return;
      }

      setPendingMutation(null);
      setKeyDialogOpen(false);
      setKeyError("");
      setActionError("");
      setStatusMessage(
        mutation.kind === "delete"
          ? "Inzerát byl odstraněn ze sdíleného workspace."
          : mutation.kind === "offer"
            ? "Cenová nabídka byla přidána."
            : "Inzerát byl uložen do sdíleného workspace.",
      );
      if (mutation.kind === "listing") setListingOpen(false);
      if (mutation.kind === "offer") setOfferRecord(null);
      if (mutation.kind === "delete") setDeleteTarget(null);
      await mutate();
    } catch {
      setActionError("API se nepodařilo kontaktovat. Zkontrolujte připojení a zkuste to znovu.");
    } finally {
      setBusy(false);
    }
  }

  function submitKey() {
    const key = classroomKeyInput.trim();
    if (!key) {
      setKeyError("Zadejte classroom write key.");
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

  function submitListing(recordData: CarRecordData) {
    const body = JSON.stringify({ data: recordData });
    if (new TextEncoder().encode(body).byteLength > 8 * 1024) {
      setActionError("Inzerát je větší než limit API 8 KB. Zkraťte popis a zkuste to znovu.");
      return;
    }
    beginMutation({
      method: editingRecord ? "PUT" : "POST",
      url: editingRecord ? `${endpoint}/${encodeURIComponent(editingRecord.id)}` : endpoint,
      body,
      kind: "listing",
    });
  }

  function submitOffer(offer: PriceOffer) {
    if (!offerRecord) return;
    const body = JSON.stringify({ data: { ...offerRecord.data, offers: [...offerRecord.data.offers, offer] } });
    if (new TextEncoder().encode(body).byteLength > 8 * 1024) {
      setActionError("Nabídku nelze uložit, protože by záznam překročil limit API 8 KB.");
      setOfferRecord(null);
      return;
    }
    beginMutation({
      method: "PUT",
      url: `${endpoint}/${encodeURIComponent(offerRecord.id)}`,
      body,
      kind: "offer",
    });
  }

  function confirmDelete() {
    if (!deleteTarget) return;
    beginMutation({
      method: "DELETE",
      url: `${endpoint}/${encodeURIComponent(deleteTarget.id)}`,
      kind: "delete",
    });
  }

  function clearFilters() {
    setSearch("");
    setDamageFilter("all");
    setFuelFilter("all");
  }

  return (
    <div lang="cs" className="min-h-screen bg-vroom-paper text-vroom-ink">
      <a href="#main-content" className="sr-only z-50 rounded-md bg-vroom-lime px-4 py-2 text-sm font-semibold text-vroom-ink focus:not-sr-only focus:fixed focus:left-4 focus:top-4">Přeskočit na obsah</a>
      <header className="border-b border-vroom-line bg-vroom-paper/95">
        <nav aria-label="Hlavní navigace" className="mx-auto flex max-w-7xl items-center justify-between gap-4 px-5 py-4 sm:px-8">
          <Link href="/vroom" className="flex shrink-0 items-center gap-2.5" aria-label="Vroom — úvodní stránka">
            <span className="flex size-9 items-center justify-center rounded-xl bg-vroom-forest text-vroom-lime"><CarFront aria-hidden="true" className="size-5" /></span>
            <span className="text-xl font-black tracking-[-0.08em]">VROOM<span className="text-vroom-forest">.</span></span>
          </Link>
          <div className="hidden items-center gap-7 text-sm font-medium text-vroom-muted md:flex">
            <a href="#nabidka" className="transition-colors hover:text-vroom-ink">Nabídka aut</a>
            <a href="#jak-to-funguje" className="transition-colors hover:text-vroom-ink">Jak to funguje</a>
          </div>
          <div className="flex items-center gap-2">
            <Link href="/" className="hidden text-xs font-medium text-vroom-muted transition-colors hover:text-vroom-ink sm:inline-flex">Connected World</Link>
            <Button onClick={openNewListing} className="rounded-full bg-vroom-forest px-4 text-white hover:bg-vroom-forest/90"><Plus data-icon="inline-start" />Přidat auto</Button>
          </div>
        </nav>
      </header>

      <main id="main-content" lang="cs" className="mx-auto max-w-7xl px-5 pb-16 sm:px-8">
        <section className="relative isolate mt-5 min-h-[460px] overflow-hidden rounded-[2rem] bg-vroom-forest sm:mt-7 sm:min-h-[500px]" aria-labelledby="vroom-heading">
          <Image src="/vroom-hero.png" alt="" fill priority sizes="(max-width: 768px) 100vw, 1280px" className="-z-20 object-cover object-[62%_center]" />
          <div aria-hidden="true" className="absolute inset-0 -z-10 bg-[linear-gradient(90deg,rgba(20,33,26,0.94)_0%,rgba(20,33,26,0.77)_43%,rgba(20,33,26,0.1)_100%)]" />
          <div className="relative flex min-h-[460px] max-w-2xl flex-col justify-between p-7 text-white sm:min-h-[500px] sm:p-12 lg:p-14">
            <div className="inline-flex w-fit items-center gap-2 rounded-full border border-white/20 bg-white/10 px-3 py-1.5 text-xs font-medium text-white/85 backdrop-blur-sm">
              <span className="size-1.5 rounded-full bg-vroom-lime" />Ondřejova garáž <span className="text-white/45">/</span> student-2
            </div>
            <div className="pb-1 pt-14 sm:pt-20">
              <p className="mb-4 text-xs font-semibold tracking-[0.22em] text-vroom-lime uppercase">Každé auto má co vyprávět</p>
              <h1 id="vroom-heading" className="max-w-xl text-5xl font-semibold leading-[0.98] tracking-[-0.065em] sm:text-6xl lg:text-7xl">Auta, co mají <span className="text-vroom-lime">příběh.</span></h1>
              <p className="mt-5 max-w-md text-base leading-7 text-white/75 sm:text-lg">Najděte svého parťáka na další cestu. Poctivé inzeráty, férové nabídky a prostor domluvit se.</p>
              <div className="mt-8 flex flex-wrap items-center gap-3">
                <a href="#nabidka" className="inline-flex h-11 items-center gap-2 rounded-full bg-vroom-lime px-5 text-sm font-semibold text-vroom-ink transition-transform hover:-translate-y-0.5">Prohlédnout nabídku <ArrowRight aria-hidden="true" className="size-4" /></a>
                <button type="button" onClick={openNewListing} className="inline-flex h-11 items-center rounded-full border border-white/30 px-5 text-sm font-semibold text-white transition-colors hover:bg-white/10">Přidat vlastní auto</button>
              </div>
            </div>
            <div className="flex flex-wrap items-center gap-x-6 gap-y-2 border-t border-white/20 pt-4 text-xs text-white/70">
              <span className="inline-flex items-center gap-2"><ShieldCheck aria-hidden="true" className="size-4 text-vroom-lime" />Živá data ze sdíleného API</span>
              <span className="inline-flex items-center gap-2"><span className="font-semibold text-white">{allRecords.length}</span>{allRecords.length === 1 ? "vůz v nabídce" : "vozů v nabídce"}</span>
            </div>
          </div>
        </section>

        <section id="nabidka" aria-labelledby="inventory-heading" className="scroll-mt-8 pt-16 sm:pt-20">
          <div className="flex flex-col gap-6 sm:flex-row sm:items-end sm:justify-between">
            <div>
              <p className="text-xs font-semibold tracking-[0.2em] text-vroom-muted uppercase">Prohlédněte si nabídku</p>
              <h2 id="inventory-heading" className="mt-2 text-3xl font-semibold tracking-[-0.05em] sm:text-4xl">Auta s příběhem<span className="text-vroom-forest">.</span></h2>
            </div>
            <div className="flex flex-col gap-3 sm:flex-row sm:items-center">
              <p className="max-w-sm text-sm leading-6 text-vroom-muted">Každý inzerát je načtený přímo ze sdíleného API Ondřejova workspace.</p>
              <Button variant="outline" size="sm" onClick={() => void mutate()} disabled={isLoading || busy} className="w-fit shrink-0 rounded-full border-vroom-line bg-white text-vroom-ink hover:bg-vroom-paper"><RefreshCw data-icon="inline-start" className={isLoading ? "animate-spin" : ""} />Načíst znovu</Button>
            </div>
          </div>

          <div className="mt-7 rounded-2xl border border-vroom-line bg-white/70 p-3 sm:p-4">
            <div className="grid gap-3 lg:grid-cols-[minmax(220px,1.5fr)_repeat(3,minmax(145px,1fr))]">
              <div className="relative">
                <label htmlFor="vroom-search" className="sr-only">Hledat značku, model nebo popis</label>
                <Search aria-hidden="true" className="pointer-events-none absolute left-3.5 top-1/2 size-4 -translate-y-1/2 text-vroom-muted" />
                <Input id="vroom-search" type="search" value={search} onChange={(event) => setSearch(event.target.value)} placeholder="Značka, model, palivo…" className="h-11 border-vroom-line bg-vroom-paper pl-10 text-vroom-ink placeholder:text-vroom-muted/70 focus-visible:ring-vroom-forest/30" />
              </div>
              <div>
                <label htmlFor="vroom-damage-filter" className="sr-only">Filtrovat podle poškození</label>
                <select id="vroom-damage-filter" value={damageFilter} onChange={(event) => setDamageFilter(event.target.value as DamageLevel | "all")} className="h-11 w-full rounded-md border border-vroom-line bg-vroom-paper px-3 text-sm text-vroom-ink outline-none focus-visible:ring-2 focus-visible:ring-vroom-forest/30">
                  <option value="all">Jakýkoliv stav</option>
                  {(Object.keys(damageLabels) as DamageLevel[]).map((level) => <option key={level} value={level}>{damageLabels[level]}</option>)}
                </select>
              </div>
              <div>
                <label htmlFor="vroom-fuel-filter" className="sr-only">Filtrovat podle paliva</label>
                <select id="vroom-fuel-filter" value={fuelFilter} onChange={(event) => setFuelFilter(event.target.value)} className="h-11 w-full rounded-md border border-vroom-line bg-vroom-paper px-3 text-sm text-vroom-ink outline-none focus-visible:ring-2 focus-visible:ring-vroom-forest/30">
                  <option value="all">Všechna paliva</option>
                  {fuels.map((fuel) => <option key={fuel} value={fuel}>{fuel}</option>)}
                </select>
              </div>
              <div className="relative">
                <label htmlFor="vroom-sort" className="sr-only">Řazení inzerátů</label>
                <ArrowDownWideNarrow aria-hidden="true" className="pointer-events-none absolute left-3.5 top-1/2 size-4 -translate-y-1/2 text-vroom-muted" />
                <select id="vroom-sort" value={sortOrder} onChange={(event) => setSortOrder(event.target.value as SortOrder)} className="h-11 w-full rounded-md border border-vroom-line bg-vroom-paper pl-10 pr-3 text-sm text-vroom-ink outline-none focus-visible:ring-2 focus-visible:ring-vroom-forest/30">
                  <option value="newest">Nejnovější</option>
                  <option value="price-asc">Cena od nejnižší</option>
                  <option value="price-desc">Cena od nejvyšší</option>
                </select>
              </div>
            </div>
            <div className="mt-3 flex flex-wrap items-center justify-between gap-2 px-1 text-xs text-vroom-muted">
              <p aria-live="polite">Zobrazeno <span className="font-semibold text-vroom-ink">{visibleRecords.length}</span> z {allRecords.length} {allRecords.length === 1 ? "vozu" : "vozů"}</p>
              {(search || damageFilter !== "all" || fuelFilter !== "all") && <button type="button" onClick={clearFilters} className="font-semibold text-vroom-forest underline-offset-4 hover:underline">Vymazat filtry</button>}
            </div>
          </div>

          {statusMessage && <p role="status" className="mt-4 rounded-xl border border-vroom-forest/15 bg-vroom-forest/5 px-4 py-3 text-sm text-vroom-forest">{statusMessage}</p>}
          {actionError && <div role="alert" className="mt-4 flex items-start gap-2 rounded-xl border border-rose-700/15 bg-rose-50 px-4 py-3 text-sm text-rose-800"><CircleAlert aria-hidden="true" className="mt-0.5 size-4 shrink-0" /><p>{actionError}</p></div>}

          {isLoading ? (
            <div className="mt-7 grid gap-5 sm:grid-cols-2 xl:grid-cols-3" aria-label="Načítání inzerátů">
              {Array.from({ length: 3 }, (_, index) => <div key={index} className="overflow-hidden rounded-[1.65rem] border border-vroom-line bg-white/80 p-4"><Skeleton className="aspect-[1.56] w-full rounded-xl" /><Skeleton className="mt-5 h-5 w-36" /><Skeleton className="mt-3 h-4 w-24" /><Skeleton className="mt-5 h-9 w-32 rounded-full" /></div>)}
            </div>
          ) : error ? (
            <div role="alert" className="mt-7 rounded-2xl border border-rose-700/15 bg-rose-50 p-6 text-rose-900">
              <p className="font-semibold">Nabídku se nepodařilo načíst.</p>
              <p className="mt-1 text-sm text-rose-800">{error instanceof Error ? error.message : "Zkontrolujte připojení a zkuste to znovu."}</p>
              <Button variant="outline" className="mt-4 rounded-full border-rose-700/20 text-rose-900 hover:bg-rose-100" onClick={() => void mutate()}><RefreshCw data-icon="inline-start" />Načíst znovu</Button>
            </div>
          ) : visibleRecords.length > 0 ? (
            <div className="mt-7 grid items-start gap-5 sm:grid-cols-2 xl:grid-cols-3">
              {visibleRecords.map((record) => <VroomCarCard key={record.id} record={record} onEdit={(selected) => { setEditingRecord(selected); setActionError(""); setListingOpen(true); }} onDelete={setDeleteTarget} onOffer={setOfferRecord} />)}
            </div>
          ) : allRecords.length === 0 ? (
            <div className="mt-7 rounded-[1.65rem] border border-vroom-line bg-white/70">
              <Empty className="min-h-72 border-0 bg-transparent">
                <EmptyHeader>
                  <EmptyMedia variant="icon" className="bg-vroom-lime text-vroom-ink"><CarFront aria-hidden="true" /></EmptyMedia>
                  <EmptyTitle className="text-vroom-ink">Garáž zatím čeká na první auto</EmptyTitle>
                  <EmptyDescription className="max-w-md text-vroom-muted">Nabídka se načítá živě z Ondřejova workspace. Přidejte první inzerát a objeví se tu po uložení.</EmptyDescription>
                </EmptyHeader>
                <EmptyContent><Button onClick={openNewListing} className="rounded-full bg-vroom-forest text-white hover:bg-vroom-forest/90"><Plus data-icon="inline-start" />Přidat první auto</Button></EmptyContent>
              </Empty>
            </div>
          ) : (
            <div className="mt-7 rounded-[1.65rem] border border-dashed border-vroom-line bg-white/50 px-6 py-14 text-center">
              <Search aria-hidden="true" className="mx-auto size-7 text-vroom-muted" />
              <h3 className="mt-4 text-lg font-semibold text-vroom-ink">Nic jsme nenašli</h3>
              <p className="mt-1 text-sm text-vroom-muted">Zkuste upravit hledání nebo vymazat filtry.</p>
              <Button variant="outline" className="mt-5 rounded-full border-vroom-line text-vroom-ink hover:bg-white" onClick={clearFilters}>Vymazat filtry</Button>
            </div>
          )}

          {(data?.length ?? 0) > allRecords.length && <p role="status" className="mt-4 text-xs text-vroom-muted">Některé záznamy ve workspace neodpovídají datovému modelu Vroom a nejsou zobrazeny.</p>}
        </section>

        <section id="jak-to-funguje" className="mt-16 grid gap-6 rounded-[1.75rem] border border-vroom-line bg-vroom-forest p-6 text-white sm:grid-cols-[1.2fr_1fr] sm:items-center sm:p-9">
          <div>
            <p className="text-xs font-semibold tracking-[0.2em] text-vroom-lime uppercase">Jednoduše a společně</p>
            <h2 className="mt-3 text-2xl font-semibold tracking-[-0.04em] sm:text-3xl">Tvoje další auto začíná dobrým příběhem.</h2>
            <p className="mt-3 max-w-lg text-sm leading-6 text-white/70">Inzeráty, úpravy i cenové nabídky se ukládají do sdíleného Connected World API. Žádná lokální databáze ani zkušební nabídky.</p>
          </div>
          <div className="flex flex-col gap-3 sm:items-end">
            <p className="max-w-sm text-sm leading-6 text-white/70 sm:text-right">Zápis vyžaduje classroom write key. Klíč se drží jen po dobu otevřené karty prohlížeče.</p>
            <a href="/vroom-ondrej-embed.html" target="_blank" rel="noopener noreferrer" className={buttonVariants({ variant: "outline", className: "rounded-full border-white/25 bg-transparent text-white hover:bg-white/10 hover:text-white" })}>Čtecí widget pro učitele <ArrowUpRight data-icon="inline-end" /></a>
          </div>
        </section>

        <footer className="flex flex-col gap-3 border-t border-vroom-line py-7 text-xs text-vroom-muted sm:flex-row sm:items-center sm:justify-between">
          <p>VROOM. <span className="text-vroom-ink">Auta, co mají příběh.</span> · Ondřej, student-2</p>
          <div className="flex items-center gap-4"><span className="inline-flex items-center gap-1.5"><KeyRound aria-hidden="true" className="size-3.5" />Sdílené classroom API</span><Link href="/" className="inline-flex items-center gap-1 font-medium hover:text-vroom-ink">Connected World <ArrowUpRight aria-hidden="true" className="size-3" /></Link></div>
        </footer>
      </main>

      <VroomListingDialog key={`${listingOpen ? "open" : "closed"}-${editingRecord?.id ?? "new"}`} open={listingOpen} onOpenChange={(open) => { setListingOpen(open); if (!open) setActionError(""); }} initialRecord={editingRecord} busy={busy} error={actionError} onSubmit={submitListing} />
      <VroomOfferDialog key={`${offerRecord ? "open" : "closed"}-${offerRecord?.id ?? "none"}`} open={Boolean(offerRecord)} onOpenChange={(open) => { if (!open && !busy) setOfferRecord(null); }} record={offerRecord} busy={busy} onSubmit={submitOffer} />
      <VroomKeyDialog open={keyDialogOpen} value={classroomKeyInput} error={keyError} busy={busy} onOpenChange={(open) => { if (!open && !busy) { setKeyDialogOpen(false); setPendingMutation(null); setKeyError(""); } }} onValueChange={setClassroomKeyInput} onSubmit={submitKey} />

      <AlertDialog open={Boolean(deleteTarget)} onOpenChange={(open) => { if (!open && !busy) setDeleteTarget(null); }}>
        <AlertDialogContent lang="cs" className="border-vroom-line bg-vroom-paper text-vroom-ink">
          <AlertDialogHeader>
            <AlertDialogTitle className="text-vroom-ink">Smazat tento inzerát?</AlertDialogTitle>
            <AlertDialogDescription className="text-vroom-muted">{deleteTarget?.data.make} {deleteTarget?.data.model} bude trvale odstraněn ze sdíleného workspace. Tuto akci nelze vrátit.</AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel className="border-vroom-line text-vroom-ink hover:bg-white">Ponechat</AlertDialogCancel>
            <AlertDialogAction variant="destructive" onClick={confirmDelete} disabled={busy}>{busy ? "Mažu…" : "Smazat inzerát"}</AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </div>
  );
}
