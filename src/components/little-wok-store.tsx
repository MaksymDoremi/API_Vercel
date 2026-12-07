"use client";

import { useMemo, useState } from "react";
import Image from "next/image";
import Link from "next/link";
import useSWR from "swr";
import { ArrowDown, ChefHat, CircleAlert, Clock3, Plus, RefreshCw, Search, ShoppingBag, Soup, Sparkles, Utensils } from "lucide-react";
import { AlertDialog, AlertDialogAction, AlertDialogCancel, AlertDialogContent, AlertDialogDescription, AlertDialogFooter, AlertDialogHeader, AlertDialogTitle } from "@/components/ui/alert-dialog";
import { Badge } from "@/components/ui/badge";
import { Button, buttonVariants } from "@/components/ui/button";
import { LittleWokCartDialog } from "@/components/little-wok-cart-dialog";
import { LittleWokDishCard } from "@/components/little-wok-dish-card";
import { LittleWokDishEditor } from "@/components/little-wok-dish-editor";
import { LittleWokKeyDialog } from "@/components/little-wok-key-dialog";
import { Input } from "@/components/ui/input";
import { Skeleton } from "@/components/ui/skeleton";
import { fetchJson } from "@/lib/client-api";
import { CartLine, DishData, formatKronor, getOrderDetails, isOrderRecord, LittleWokDish, parseDishRecord, serializeDishData } from "@/lib/little-wok";
import type { RecordDto } from "@/lib/types";

const recordsEndpoint = "https://api-vercel-three-peach.vercel.app/api/workspaces/student-3/records";
const sessionKeyName = "little-wok-student-3-classroom-key";
const emptyRecords: RecordDto[] = [];

type MutationKind = "dish" | "order" | "delete" | "samples";
interface PendingMutation {
  method: "POST" | "PUT" | "DELETE";
  url: string;
  body?: string;
  kind: MutationKind;
}

function formatOrderDate(value: string) {
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return "Just now";
  return new Intl.DateTimeFormat("en", { month: "short", day: "numeric", hour: "numeric", minute: "2-digit" }).format(date);
}

export function LittleWokStore() {
  const { data, error, isLoading, mutate } = useSWR<RecordDto[]>(recordsEndpoint, (url: string) => fetchJson<RecordDto[]>(url), {
    refreshInterval: 0,
    revalidateOnFocus: false,
    revalidateOnReconnect: false,
    shouldRetryOnError: false,
  });
  const records = data ?? emptyRecords;
  const dishes = useMemo(() => records.map(parseDishRecord).filter((dish): dish is LittleWokDish => dish !== null), [records]);
  const orders = useMemo(() => records.filter(isOrderRecord).sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime()), [records]);
  const categories = useMemo(() => [...new Set(dishes.map((dish) => dish.data.category))].sort((a, b) => a.localeCompare(b)), [dishes]);
  const [query, setQuery] = useState("");
  const [activeCategory, setActiveCategory] = useState("All dishes");
  const [cart, setCart] = useState<CartLine[]>([]);
  const [cartOpen, setCartOpen] = useState(false);
  const [editorOpen, setEditorOpen] = useState(false);
  const [editingDish, setEditingDish] = useState<LittleWokDish | null>(null);
  const [deleteTarget, setDeleteTarget] = useState<LittleWokDish | null>(null);
  const [sampleDialogOpen, setSampleDialogOpen] = useState(false);
  const [keyDialogOpen, setKeyDialogOpen] = useState(false);
  const [keyValue, setKeyValue] = useState("");
  const [keyError, setKeyError] = useState("");
  const [pendingMutation, setPendingMutation] = useState<PendingMutation | null>(null);
  const [busy, setBusy] = useState(false);
  const [actionError, setActionError] = useState("");
  const [statusMessage, setStatusMessage] = useState("");

  const visibleDishes = useMemo(() => {
    const normalizedQuery = query.trim().toLocaleLowerCase("en");
    return dishes.filter((dish) => {
      const matchesCategory = activeCategory === "All dishes" || dish.data.category === activeCategory;
      const searchable = `${dish.data.name} ${dish.data.description} ${dish.data.category}`.toLocaleLowerCase("en");
      return matchesCategory && (!normalizedQuery || searchable.includes(normalizedQuery));
    });
  }, [activeCategory, dishes, query]);

  const cartCount = cart.reduce((sum, line) => sum + line.quantity, 0);
  const totalOrders = orders.length;

  function startNewDish() {
    setEditingDish(null);
    setActionError("");
    setEditorOpen(true);
  }

  function requestMutation(mutation: PendingMutation) {
    setActionError("");
    setStatusMessage("");
    setPendingMutation(mutation);
    const savedKey = window.sessionStorage.getItem(sessionKeyName);
    if (savedKey) {
      void performMutation(mutation, savedKey);
      return;
    }
    setKeyValue("");
    setKeyError("");
    setKeyDialogOpen(true);
  }

  async function performMutation(mutation: PendingMutation, key: string) {
    setBusy(true);
    setActionError("");
    let sampleCount = 0;

    async function send(method: "POST" | "PUT" | "DELETE", url: string, body?: string) {
      const response = await fetch(url, {
        method,
        headers: {
          "X-API-Key": key,
          ...(body ? { "Content-Type": "application/json" } : {}),
        },
        ...(body ? { body } : {}),
        cache: "no-store",
      });
      const payload = await response.json().catch(() => null) as { error?: string } | null;
      if (response.status === 401) {
        window.sessionStorage.removeItem(sessionKeyName);
        setKeyValue("");
        setKeyError("That key was not accepted. Enter the classroom write key again.");
        setKeyDialogOpen(true);
        throw new Error("KEY_REJECTED");
      }
      if (!response.ok) throw new Error(payload?.error ?? `The request failed (${response.status}).`);
    }

    try {
      if (mutation.kind === "samples") {
        const { SAMPLE_DISHES } = await import("@/lib/little-wok");
        for (const dish of SAMPLE_DISHES) {
          const body = JSON.stringify({ data: serializeDishData(dish) });
          if (new TextEncoder().encode(body).byteLength > 8 * 1024) throw new Error("A sample dish exceeds the API's 8 KB limit.");
          await send("POST", recordsEndpoint, body);
          sampleCount += 1;
        }
      } else {
        await send(mutation.method, mutation.url, mutation.body);
      }

      setPendingMutation(null);
      setKeyDialogOpen(false);
      setKeyError("");
      setActionError("");
      if (mutation.kind === "dish") setEditorOpen(false);
      if (mutation.kind === "order") {
        setCart([]);
        setCartOpen(false);
      }
      if (mutation.kind === "delete") setDeleteTarget(null);
      setStatusMessage(
        mutation.kind === "samples" ? "Five fictional dishes are now on Vojta's shared menu." :
        mutation.kind === "dish" ? "The dish was saved to Vojta's shared menu." :
        mutation.kind === "order" ? "Your fictional order is in the shared order history. No payment was taken." :
        "The dish was removed from Vojta's shared menu.",
      );
      await mutate();
    } catch (caught) {
      if (caught instanceof Error && caught.message === "KEY_REJECTED") return;
      const message = caught instanceof Error ? caught.message : "The Connected World API could not be reached.";
      setActionError(sampleCount ? `${sampleCount} sample dishes were saved before the request stopped. ${message}` : message);
      if (sampleCount) await mutate();
    } finally {
      setBusy(false);
    }
  }

  function submitKey() {
    const key = keyValue.trim();
    if (!key) {
      setKeyError("Enter the classroom write key to continue.");
      return;
    }
    if (!pendingMutation) {
      setKeyDialogOpen(false);
      return;
    }
    window.sessionStorage.setItem(sessionKeyName, key);
    setKeyDialogOpen(false);
    void performMutation(pendingMutation, key);
  }

  function submitDish(dataToSave: DishData) {
    const body = JSON.stringify({ data: serializeDishData(dataToSave) });
    if (new TextEncoder().encode(body).byteLength > 8 * 1024) {
      setActionError("This dish exceeds the API's 8 KB record limit. Shorten its description and try again.");
      return;
    }
    requestMutation({
      method: editingDish ? "PUT" : "POST",
      url: editingDish ? `${recordsEndpoint}/${encodeURIComponent(editingDish.id)}` : recordsEndpoint,
      body,
      kind: "dish",
    });
  }

  function addToCart(dish: LittleWokDish) {
    setCart((current) => {
      const existing = current.find((line) => line.id === dish.id);
      if (existing) return current.map((line) => line.id === dish.id ? { ...line, quantity: Math.min(99, line.quantity + 1) } : line);
      return [...current, { id: dish.id, name: dish.data.name, price: dish.data.price, imageUrl: dish.data.imageUrl, quantity: 1 }];
    });
    setStatusMessage(`${dish.data.name} added to your bag.`);
  }

  function changeQuantity(id: string, quantity: number) {
    setCart((current) => quantity <= 0
      ? current.filter((line) => line.id !== id)
      : current.map((line) => line.id === id ? { ...line, quantity: Math.min(99, quantity) } : line));
  }

  function placeOrder() {
    if (!cart.length) return;
    const items = cart.map(({ id, name, quantity, price }) => ({ id, name, quantity, unitPrice: price }));
    const totalCzk = cart.reduce((sum, line) => sum + line.price * line.quantity, 0);
    const body = JSON.stringify({ data: {
      recordType: "order",
      items,
      totalCzk,
      total: totalCzk,
      status: "placed",
      placedAt: new Date().toISOString(),
    } });
    if (new TextEncoder().encode(body).byteLength > 8 * 1024) {
      setActionError("This order exceeds the API's 8 KB limit. Reduce the items in your bag and retry.");
      return;
    }
    requestMutation({ method: "POST", url: recordsEndpoint, body, kind: "order" });
  }

  function confirmDelete() {
    if (!deleteTarget) return;
    requestMutation({ method: "DELETE", url: `${recordsEndpoint}/${encodeURIComponent(deleteTarget.id)}`, kind: "delete" });
    setDeleteTarget(null);
  }

  function handleKeyDialogChange(open: boolean) {
    setKeyDialogOpen(open);
    if (!open) {
      setPendingMutation(null);
      setKeyError("");
    }
  }

  return (
    <div lang="en" className="min-h-screen bg-[#f7f0e6] text-[#302a25]">
      <a href="#little-wok-main" className="sr-only z-50 rounded-md bg-[#f5d9a8] px-4 py-2 text-sm font-semibold text-[#302a25] focus:not-sr-only focus:fixed focus:left-4 focus:top-4">Skip to content</a>
      <header className="border-b border-[#e9dfd2] bg-[#fffaf2]/90 backdrop-blur-md">
        <nav aria-label="Main navigation" className="mx-auto flex max-w-7xl items-center justify-between gap-3 px-4 py-3.5 sm:px-7 lg:px-10">
          <Link href="/little-wok" aria-label="Little Wok home" className="flex shrink-0 items-center gap-2.5">
            <span className="flex size-10 items-center justify-center rounded-2xl bg-[#b73c29] text-[#fff5e8] shadow-sm"><Soup aria-hidden="true" className="size-5" /></span>
            <span className="leading-none"><span className="block text-lg font-bold tracking-[-0.055em]">little wok<span className="text-[#b73c29]">.</span></span><span className="mt-1 block text-[9px] font-bold tracking-[0.18em] text-[#85786b] uppercase">Chinese kitchen</span></span>
          </Link>
          <div className="hidden items-center gap-7 text-sm font-medium text-[#74695e] sm:flex">
            <a href="#menu" className="transition-colors hover:text-[#b73c29]">The menu</a>
            <a href="#our-kitchen" className="transition-colors hover:text-[#b73c29]">Our kitchen</a>
            <Link href="/" className="transition-colors hover:text-[#b73c29]">Connected World</Link>
          </div>
          <Button type="button" onClick={() => setCartOpen(true)} className="relative h-10 rounded-full bg-[#302a25] px-4 text-white hover:bg-[#51463c]">
            <ShoppingBag aria-hidden="true" data-icon="inline-start" />
            <span className="hidden sm:inline">Your bag</span>
            <span className="inline sm:hidden">Bag</span>
            {cartCount > 0 && <span aria-label={`${cartCount} items`} className="ml-0.5 flex size-5 items-center justify-center rounded-full bg-[#f4b64b] text-[11px] font-bold text-[#302a25]">{cartCount}</span>}
          </Button>
        </nav>
      </header>

      <main id="little-wok-main" className="mx-auto max-w-7xl px-4 pb-14 sm:px-7 lg:px-10">
        <section className="relative isolate mt-4 min-h-[470px] overflow-hidden rounded-[2rem] bg-[#6b3023] sm:mt-6 sm:min-h-[520px]" aria-labelledby="little-wok-title">
          <Image src="/little-wok/hero-table.png" alt="A table set with chili noodles, dumplings and fresh scallions" fill priority sizes="(max-width: 768px) 100vw, 1280px" className="-z-20 object-cover object-[58%_center]" />
          <div aria-hidden="true" className="absolute inset-0 -z-10 bg-[linear-gradient(90deg,rgba(42,25,18,0.88)_0%,rgba(42,25,18,0.72)_43%,rgba(42,25,18,0.12)_100%)]" />
          <div className="relative flex min-h-[470px] max-w-2xl flex-col justify-between p-6 text-[#fff9f1] sm:min-h-[520px] sm:p-10 lg:p-14">
            <div className="flex w-fit items-center gap-2 rounded-full border border-white/25 bg-black/15 px-3.5 py-2 text-xs font-medium text-white/90 backdrop-blur-sm">
              <span className="size-1.5 rounded-full bg-[#f1c265]" />Vojta&apos;s table <span className="text-white/50">/</span> student-3
            </div>
            <div className="pb-1 pt-12 sm:pt-16">
              <p className="mb-4 flex items-center gap-2 text-[11px] font-bold tracking-[0.2em] text-[#f1c265] uppercase"><Sparkles aria-hidden="true" className="size-3.5" />Good things, straight from the wok</p>
              <h1 id="little-wok-title" className="max-w-xl text-5xl font-semibold leading-[0.98] tracking-[-0.065em] sm:text-6xl lg:text-7xl">A little wok.<br /><span className="text-[#f4c86e]">A lot of flavor.</span></h1>
              <p className="mt-5 max-w-md text-base leading-7 text-white/80 sm:text-lg">A small Chinese kitchen serving big comfort — wok-tossed, shared, and made for one more bite.</p>
              <div className="mt-7 flex flex-wrap items-center gap-3">
                <a href="#menu" className="inline-flex h-11 items-center gap-2 rounded-full bg-[#f4c86e] px-5 text-sm font-semibold text-[#302a25] transition-transform hover:-translate-y-0.5">See what&apos;s cooking <ArrowDown aria-hidden="true" className="size-4" /></a>
                <Button type="button" onClick={startNewDish} className="h-11 rounded-full border border-white/35 bg-white/10 px-5 text-sm font-semibold text-white shadow-none hover:bg-white/20">Add a menu dish</Button>
              </div>
            </div>
            <div className="flex flex-wrap items-center gap-x-6 gap-y-2 border-t border-white/20 pt-4 text-xs text-white/75">
              <span className="inline-flex items-center gap-2"><span className="size-1.5 rounded-full bg-[#9ec279]" />Menu shared live with Connected World</span>
              <span className="font-semibold text-white">{dishes.length} {dishes.length === 1 ? "dish" : "dishes"} on the menu</span>
              {totalOrders > 0 && <span>{totalOrders} fictional {totalOrders === 1 ? "order" : "orders"}</span>}
            </div>
          </div>
        </section>

        <section id="menu" aria-labelledby="menu-heading" className="scroll-mt-8 pt-14 sm:pt-20">
          <div className="flex flex-col gap-5 sm:flex-row sm:items-end sm:justify-between">
            <div>
              <p className="text-[11px] font-bold tracking-[0.2em] text-[#a44a35] uppercase">A little something for everyone</p>
              <h2 id="menu-heading" className="mt-2 text-3xl font-semibold tracking-[-0.055em] sm:text-4xl">The menu<span className="text-[#b73c29]">.</span></h2>
              <p className="mt-2 max-w-lg text-sm leading-6 text-[#766a5e]">Everything here is loaded from Vojta&apos;s student-3 workspace. Tap refresh to check for new dishes.</p>
            </div>
            <div className="flex flex-wrap items-center gap-2">
              <Button type="button" variant="outline" size="sm" onClick={() => void mutate()} disabled={isLoading || busy} className="h-9 rounded-full border-[#e3d7c8] bg-white/70 px-4 text-[#51463c] hover:bg-white">
                <RefreshCw aria-hidden="true" data-icon="inline-start" className={isLoading ? "animate-spin" : ""} />Refresh menu
              </Button>
              <Button type="button" onClick={startNewDish} className="h-9 rounded-full bg-[#b73c29] px-4 text-white hover:bg-[#9f3020]"><Plus aria-hidden="true" data-icon="inline-start" />Add a dish</Button>
            </div>
          </div>

          <div className="mt-6 grid gap-3 rounded-2xl border border-[#e8ded0] bg-[#fffaf2]/80 p-3 sm:grid-cols-[minmax(220px,1fr)_220px] sm:p-4">
            <div className="relative">
              <label htmlFor="little-wok-search" className="sr-only">Search the menu</label>
              <Search aria-hidden="true" className="pointer-events-none absolute left-3.5 top-1/2 size-4 -translate-y-1/2 text-[#958575]" />
              <Input id="little-wok-search" type="search" value={query} onChange={(event) => setQuery(event.target.value)} placeholder="Search noodles, dumplings…" className="h-11 border-[#e5d8c7] bg-white pl-10 text-[#302a25] placeholder:text-[#9a8b7b] focus-visible:ring-[#b73c29]/25" />
            </div>
            <div>
              <label htmlFor="little-wok-category" className="sr-only">Filter by menu section</label>
              <select id="little-wok-category" value={activeCategory} onChange={(event) => setActiveCategory(event.target.value)} className="h-11 w-full rounded-md border border-[#e5d8c7] bg-white px-3 text-sm text-[#51463c] outline-none focus-visible:ring-2 focus-visible:ring-[#b73c29]/25">
                <option value="All dishes">All menu sections</option>
                {categories.map((category) => <option key={category} value={category}>{category}</option>)}
              </select>
            </div>
          </div>

          {statusMessage && <p role="status" className="mt-4 rounded-xl border border-[#73915f]/20 bg-[#e9f0e2] px-4 py-3 text-sm text-[#43613b]">{statusMessage}</p>}
          {actionError && <div role="alert" className="mt-4 flex items-start gap-2 rounded-xl border border-[#b73c29]/20 bg-[#fcedea] px-4 py-3 text-sm text-[#8f3325]"><CircleAlert aria-hidden="true" className="mt-0.5 size-4 shrink-0" /><p>{actionError}</p></div>}

          {isLoading ? (
            <div className="mt-7 grid gap-5 sm:grid-cols-2 xl:grid-cols-3" aria-label="Loading the menu">
              {Array.from({ length: 3 }, (_, index) => <div key={index} className="rounded-[1.65rem] border border-[#e8ded0] bg-white p-4"><Skeleton className="aspect-[1.55] w-full rounded-xl bg-[#eee7df]" /><Skeleton className="mt-5 h-5 w-36 bg-[#eee7df]" /><Skeleton className="mt-3 h-4 w-full bg-[#eee7df]" /><Skeleton className="mt-2 h-4 w-2/3 bg-[#eee7df]" /></div>)}
            </div>
          ) : error ? (
            <div role="alert" className="mt-7 rounded-2xl border border-[#b73c29]/20 bg-[#fcedea] p-6 text-[#8f3325]">
              <p className="font-semibold">We couldn&apos;t reach the shared menu.</p>
              <p className="mt-1 text-sm">{error instanceof Error ? error.message : "Check your connection and try again."}</p>
              <Button type="button" variant="outline" onClick={() => void mutate()} className="mt-4 rounded-full border-[#b73c29]/25 bg-white text-[#8f3325] hover:bg-[#fff7f4]"><RefreshCw aria-hidden="true" data-icon="inline-start" />Try again</Button>
            </div>
          ) : visibleDishes.length ? (
            <div className="mt-7 grid items-start gap-5 sm:grid-cols-2 xl:grid-cols-3">
              {visibleDishes.map((dish) => <LittleWokDishCard key={dish.id} dish={dish} onAdd={addToCart} onEdit={(selected) => { setEditingDish(selected); setActionError(""); setEditorOpen(true); }} onDelete={setDeleteTarget} />)}
            </div>
          ) : dishes.length === 0 ? (
            <div className="mt-7 overflow-hidden rounded-[1.75rem] border border-[#e8ded0] bg-[#fffaf2]">
              <div className="grid min-h-[350px] lg:grid-cols-[1.1fr_0.9fr]">
                <div className="flex flex-col items-start justify-center p-7 sm:p-10 lg:p-12">
                  <Badge className="border-0 bg-[#f8e4d8] text-[#9f3828] hover:bg-[#f8e4d8]">Kitchen warming up</Badge>
                  <h3 className="mt-5 max-w-md text-3xl font-semibold leading-tight tracking-[-0.05em] text-[#302a25] sm:text-4xl">The first bites are yours to dream up.</h3>
                  <p className="mt-4 max-w-md text-sm leading-6 text-[#766a5e]">Start with five playful sample dishes, or add your own one by one. Nothing is added until you choose an action and confirm it.</p>
                  <div className="mt-6 flex flex-wrap gap-3">
                    <Button type="button" onClick={() => setSampleDialogOpen(true)} disabled={busy} className="h-11 rounded-full bg-[#b73c29] px-5 text-white hover:bg-[#9f3020]"><Sparkles aria-hidden="true" data-icon="inline-start" />Make a little menu</Button>
                    <Button type="button" variant="outline" onClick={startNewDish} className="h-11 rounded-full border-[#e3d7c8] bg-white text-[#51463c] hover:bg-[#faf5ed]"><Plus aria-hidden="true" data-icon="inline-start" />Create one dish</Button>
                  </div>
                </div>
                <div className="relative min-h-64 bg-[#eee2d1] lg:min-h-full">
                  <Image src="/little-wok/dumplings.png" alt="Fresh golden dumplings beside a dipping sauce" fill sizes="(max-width: 1024px) 100vw, 45vw" className="object-cover" />
                  <span className="absolute bottom-4 left-4 rounded-full bg-[#fffaf2]/95 px-3 py-1.5 text-xs font-semibold text-[#51463c]">Made fresh, shared together</span>
                </div>
              </div>
            </div>
          ) : (
            <div className="mt-7 rounded-[1.65rem] border border-dashed border-[#e2d4c2] bg-white/60 px-6 py-14 text-center">
              <Search aria-hidden="true" className="mx-auto size-7 text-[#a28e7a]" />
              <h3 className="mt-3 font-semibold text-[#51463c]">No dishes match that search.</h3>
              <p className="mt-1 text-sm text-[#817466]">Try another dish name or clear the section filter.</p>
              <Button type="button" variant="outline" onClick={() => { setQuery(""); setActiveCategory("All dishes"); }} className="mt-4 rounded-full border-[#e3d7c8] bg-white text-[#51463c] hover:bg-[#faf5ed]">Clear filters</Button>
            </div>
          )}
        </section>

        {orders.length > 0 && <section aria-labelledby="order-history-heading" className="mt-16 border-t border-[#e4d9cb] pt-10">
          <div className="flex flex-wrap items-end justify-between gap-3">
            <div>
              <p className="text-[11px] font-bold tracking-[0.2em] text-[#a44a35] uppercase">From the classroom table</p>
              <h2 id="order-history-heading" className="mt-2 text-2xl font-semibold tracking-[-0.05em]">Recent pretend orders</h2>
            </div>
            <p className="text-xs text-[#817466]">Shared from student-3 · no real payments</p>
          </div>
          <div className="mt-5 grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
            {orders.slice(0, 5).map((order) => {
              const detail = getOrderDetails(order);
              return <article key={order.id} className="rounded-2xl border border-[#e8ded0] bg-[#fffaf2] p-4">
                <div className="flex items-center justify-between gap-3"><span className="inline-flex items-center gap-2 text-sm font-semibold text-[#51463c]"><Clock3 aria-hidden="true" className="size-4 text-[#a44a35]" />{formatOrderDate(detail.placedAt)}</span><span className="text-sm font-bold text-[#b73c29]">{formatKronor(detail.total)}</span></div>
                <p className="mt-2 text-sm text-[#766a5e]">{detail.itemCount} {detail.itemCount === 1 ? "dish" : "dishes"} · fictional classroom order</p>
              </article>;
            })}
          </div>
        </section>}

        <section id="our-kitchen" className="mt-16 overflow-hidden rounded-[1.75rem] bg-[#e8dfd1] px-6 py-8 sm:px-9 sm:py-10">
          <div className="flex flex-col gap-6 md:flex-row md:items-center md:justify-between">
            <div className="flex items-start gap-4">
              <span className="flex size-12 shrink-0 items-center justify-center rounded-2xl bg-[#f7f0e6] text-[#a43b29]"><ChefHat aria-hidden="true" className="size-6" /></span>
              <div><p className="text-[11px] font-bold tracking-[0.18em] text-[#a44a35] uppercase">A tiny kitchen, a big idea</p><h2 className="mt-1 text-xl font-semibold tracking-[-0.04em] text-[#302a25]">Cooked up by Vojta</h2><p className="mt-2 max-w-xl text-sm leading-6 text-[#766a5e]">Little Wok is a classroom storefront. Its menu and fictional orders live in one shared API workspace, so the menu stays in sync wherever it&apos;s viewed.</p></div>
            </div>
            <Link href="/" className={buttonVariants({ variant: "outline", className: "w-fit shrink-0 rounded-full border-[#d7cabb] bg-[#fffaf2] px-4 text-[#51463c] hover:bg-white" })}><Utensils aria-hidden="true" data-icon="inline-start" />Connected World</Link>
          </div>
        </section>

        <footer className="flex flex-col gap-2 py-7 text-xs text-[#8b7e70] sm:flex-row sm:items-center sm:justify-between">
          <span>Little Wok · Vojta&apos;s student-3 workspace</span>
          <span>Fictional menu and orders for a coding workshop.</span>
        </footer>
      </main>

      <LittleWokDishEditor key={editorOpen ? editingDish?.id ?? "new" : "closed"} open={editorOpen} dish={editingDish} busy={busy} onOpenChange={setEditorOpen} onSubmit={submitDish} />
      <LittleWokCartDialog open={cartOpen} lines={cart} busy={busy} onOpenChange={setCartOpen} onChangeQuantity={changeQuantity} onCheckout={placeOrder} />
      <LittleWokKeyDialog open={keyDialogOpen} value={keyValue} error={keyError} busy={busy} onOpenChange={handleKeyDialogChange} onValueChange={setKeyValue} onSubmit={submitKey} />

      <AlertDialog open={sampleDialogOpen} onOpenChange={setSampleDialogOpen}>
        <AlertDialogContent className="border-[#e8ded0] bg-[#fffaf2] text-[#302a25]">
          <AlertDialogHeader>
            <div className="mb-1 flex size-10 items-center justify-center rounded-xl bg-[#f8e4d8] text-[#9f3828]"><Sparkles aria-hidden="true" className="size-5" /></div>
            <AlertDialogTitle className="text-[#302a25]">Add five sample dishes?</AlertDialogTitle>
            <AlertDialogDescription className="text-[#766a5e]">This adds five fictional menu records to Vojta&apos;s student-3 workspace only. The shared API will not be changed for anyone else. You&apos;ll need the classroom write key to continue.</AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter className="border-[#e8ded0] bg-[#f6efe4]">
            <AlertDialogCancel disabled={busy} className="border-[#ded1c0] text-[#51463c]">Cancel</AlertDialogCancel>
            <AlertDialogAction disabled={busy} onClick={() => requestMutation({ method: "POST", url: recordsEndpoint, kind: "samples" })} className="bg-[#b73c29] text-white hover:bg-[#9f3020]">Yes, add the menu</AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>

      <AlertDialog open={Boolean(deleteTarget)} onOpenChange={(open) => { if (!open) setDeleteTarget(null); }}>
        <AlertDialogContent className="border-[#e8ded0] bg-[#fffaf2] text-[#302a25]">
          <AlertDialogHeader>
            <AlertDialogTitle className="text-[#302a25]">Remove {deleteTarget?.data.name}?</AlertDialogTitle>
            <AlertDialogDescription className="text-[#766a5e]">This deletes this dish from Vojta&apos;s shared menu. It does not affect any other workspace.</AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter className="border-[#e8ded0] bg-[#f6efe4]">
            <AlertDialogCancel disabled={busy} className="border-[#ded1c0] text-[#51463c]">Keep dish</AlertDialogCancel>
            <AlertDialogAction disabled={busy} onClick={confirmDelete} className="bg-[#a83223] text-white hover:bg-[#8c2c20]">Delete dish</AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </div>
  );
}
