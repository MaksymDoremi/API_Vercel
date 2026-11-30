"use client";

import Link from "next/link";
import useSWR from "swr";
import { ArrowRight, ArrowUpRight, Database, RefreshCw, Sparkles } from "lucide-react";
import { Button, buttonVariants } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Skeleton } from "@/components/ui/skeleton";
import { AppHeader, PageEyebrow } from "@/components/app-header";
import { WorkspaceSymbol } from "@/components/workspace-symbol";
import { fetchJson, type WorkspaceListResponse } from "@/lib/client-api";
import { formatTimestamp } from "@/lib/formatters";
import type { WorkspaceConfig } from "@/lib/types";

function WorkspaceCard({ workspace }: { workspace: WorkspaceConfig & { recordCount: number; lastUpdated: string | null } }) {
  return (
    <Card
      className="group relative min-h-64 overflow-hidden border-border/70 bg-card/70 transition-all duration-300 hover:-translate-y-1 hover:border-[var(--workspace-line)] hover:bg-card"
      style={{
        "--workspace-accent": workspace.accent,
        "--workspace-soft": workspace.accentSoft,
        "--workspace-line": workspace.accentLine,
      } as React.CSSProperties}
    >
      <div aria-hidden="true" className="pointer-events-none absolute -right-12 -top-14 size-44 rounded-full blur-3xl transition-opacity duration-300 group-hover:opacity-100" style={{ background: "var(--workspace-soft)", opacity: 0.68 }} />
      <CardContent className="relative flex h-full flex-col px-6 py-6">
        <div className="flex items-start justify-between">
          <div className="flex size-12 items-center justify-center rounded-2xl border" style={{ background: "var(--workspace-soft)", borderColor: "var(--workspace-line)", color: "var(--workspace-accent)" }}>
            <WorkspaceSymbol workspace={workspace} className="size-5" />
          </div>
          <span className="rounded-full border border-border/70 bg-background/60 px-3 py-1 text-xs text-muted-foreground">{workspace.id}</span>
        </div>

        <div className="mt-7 flex-1">
          <h2 className="text-xl font-semibold tracking-tight">{workspace.name}</h2>
          <p className="mt-2 max-w-xs text-sm leading-6 text-muted-foreground">{workspace.description}</p>
        </div>

        <div className="mt-6 flex items-end justify-between gap-4 border-t border-border/70 pt-4">
          <div>
            <p className="text-2xl font-semibold tabular-nums" style={{ color: "var(--workspace-accent)" }}>{workspace.recordCount}</p>
            <p className="mt-0.5 text-xs text-muted-foreground">{workspace.recordCount === 1 ? "record" : "records"} · {formatTimestamp(workspace.lastUpdated)}</p>
          </div>
          <div className="flex flex-wrap items-center gap-2">
            {workspace.appHref ? (
              <>
                <Link href={workspace.appHref} className={buttonVariants({ variant: "outline", size: "sm", className: "rounded-full border-[var(--workspace-line)] bg-[var(--workspace-soft)]" })}>
                  {workspace.appLabel ?? "Open app"} <ArrowUpRight data-icon="inline-end" />
                </Link>
                <Link href={`/workspaces/${workspace.id}`} className="rounded-full px-2 py-2 text-xs text-muted-foreground transition-colors hover:text-foreground">
                  Records
                </Link>
              </>
            ) : (
              <Link href={`/workspaces/${workspace.id}`} className={buttonVariants({ variant: "outline", size: "sm", className: "rounded-full border-border/80 bg-background/40" })}>
                Explore <ArrowUpRight data-icon="inline-end" />
              </Link>
            )}
          </div>
        </div>
      </CardContent>
    </Card>
  );
}

function WorkspaceCardSkeleton() {
  return (
    <Card className="min-h-64 border-border/70 bg-card/70">
      <CardContent className="flex h-full flex-col gap-5 px-6 py-6">
        <Skeleton className="size-12 rounded-2xl" />
        <Skeleton className="h-6 w-32" />
        <Skeleton className="h-4 w-48" />
        <Skeleton className="mt-auto h-10 w-full" />
      </CardContent>
    </Card>
  );
}

export function DashboardOverview() {
  const { data, error, isLoading, mutate } = useSWR<WorkspaceListResponse>("/api/workspaces", fetchJson, {
    refreshInterval: 0,
    revalidateOnFocus: false,
    revalidateOnReconnect: false,
  });
  const totalRecords = data?.reduce((total, workspace) => total + workspace.recordCount, 0) ?? 0;

  return (
    <>
      <AppHeader />
      <main id="main-content" className="mx-auto max-w-7xl px-5 pb-20 pt-12 sm:px-8 sm:pt-16">
        <section className="relative overflow-hidden rounded-[2rem] border border-border/70 bg-card/55 px-6 py-10 sm:px-10 sm:py-14 lg:px-14">
          <div aria-hidden="true" className="pointer-events-none absolute -right-28 -top-40 size-[28rem] rounded-full bg-primary/10 blur-[110px]" />
          <div aria-hidden="true" className="pointer-events-none absolute -bottom-40 left-1/3 size-72 rounded-full bg-sky-400/5 blur-[90px]" />
          <div className="relative grid gap-10 lg:grid-cols-[1.4fr_0.6fr] lg:items-end">
            <div>
              <PageEyebrow><span className="size-1.5 rounded-full bg-primary" /> A live classroom network</PageEyebrow>
              <h1 className="mt-6 max-w-3xl text-4xl font-semibold leading-[1.08] tracking-[-0.045em] sm:text-6xl">
                Build your own thing.<br className="hidden sm:block" /> <span className="text-primary">Connect it to everyone.</span>
              </h1>
              <p className="mt-5 max-w-2xl text-base leading-7 text-muted-foreground sm:text-lg">
                Five developers. Five applications. One shared database.
              </p>
              <div className="mt-8 flex flex-wrap gap-3">
                <Link href="/playground" className={buttonVariants({ size: "lg", className: "rounded-full px-5" })}>
                  Try the API <ArrowRight data-icon="inline-end" />
                </Link>
                <Link href="/docs" className={buttonVariants({ variant: "outline", size: "lg", className: "rounded-full border-border/80 bg-background/40 px-5" })}>
                  Read the guide
                </Link>
              </div>
            </div>

            <div className="grid grid-cols-2 gap-3 sm:max-w-sm lg:justify-self-end">
              <div className="rounded-2xl border border-border/70 bg-background/50 p-4">
                <div className="flex items-center gap-2 text-muted-foreground"><Database aria-hidden="true" className="size-4 text-primary" /><span className="text-xs">Workspaces</span></div>
                <p className="mt-3 text-3xl font-semibold tabular-nums">05</p>
              </div>
              <div className="rounded-2xl border border-border/70 bg-background/50 p-4">
                <div className="flex items-center gap-2 text-muted-foreground"><Sparkles aria-hidden="true" className="size-4 text-sky-300" /><span className="text-xs">Shared records</span></div>
                <p className="mt-3 text-3xl font-semibold tabular-nums">{isLoading ? "—" : totalRecords.toString().padStart(2, "0")}</p>
              </div>
              <div className="col-span-2 flex items-center justify-between rounded-2xl border border-border/70 bg-background/50 p-4">
                <div className="flex items-center gap-3">
                  <span className="relative flex size-2.5"><span className="absolute inline-flex size-full animate-ping rounded-full bg-primary/60" /><span className="relative inline-flex size-2.5 rounded-full bg-primary" /></span>
                  <div><p className="text-sm font-medium">REST API ready</p><p className="mt-0.5 text-xs text-muted-foreground">Your projects can talk to the same data</p></div>
                </div>
                <span className="hidden font-mono text-xs text-muted-foreground sm:block">/api/workspaces</span>
              </div>
            </div>
          </div>
        </section>

        <section className="mt-14" aria-labelledby="workspace-heading">
          <div className="mb-6 flex flex-wrap items-end justify-between gap-4">
            <div>
              <p className="text-xs font-semibold tracking-[0.18em] text-primary uppercase">The shared space</p>
              <h2 id="workspace-heading" className="mt-2 text-2xl font-semibold tracking-tight sm:text-3xl">Five workspaces, one world</h2>
              <p className="mt-2 text-sm text-muted-foreground">Each workspace has its own records and a flexible data shape.</p>
            </div>
            <Button variant="outline" size="sm" className="rounded-full border-border/80" onClick={() => void mutate()} disabled={isLoading}>
              <RefreshCw data-icon="inline-start" className={isLoading ? "animate-spin" : ""} /> Refresh data
            </Button>
          </div>

          {error ? (
            <div role="alert" className="rounded-2xl border border-rose-300/20 bg-rose-400/5 p-5 text-sm text-rose-100">
              <p className="font-medium">The workspace list could not be loaded.</p>
              <p className="mt-1 text-rose-100/70">{error.message}</p>
              <Button variant="outline" size="sm" className="mt-4 rounded-full" onClick={() => void mutate()}>Try again</Button>
            </div>
          ) : (
            <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
              {isLoading || !data
                ? Array.from({ length: 5 }, (_, index) => <WorkspaceCardSkeleton key={index} />)
                : data.map((workspace) => <WorkspaceCard key={workspace.id} workspace={workspace} />)}
            </div>
          )}
        </section>

        <section className="mt-8 flex flex-col gap-4 rounded-2xl border border-border/70 bg-card/45 p-5 sm:flex-row sm:items-center sm:justify-between sm:p-6">
          <div className="flex items-start gap-3">
            <div className="mt-0.5 flex size-9 shrink-0 items-center justify-center rounded-xl bg-primary/10 text-primary"><Database aria-hidden="true" className="size-4" /></div>
            <div><h3 className="text-sm font-medium">Start with a tiny request</h3><p className="mt-1 text-sm text-muted-foreground">Pick a workspace, send a request, and see exactly what the server returns.</p></div>
          </div>
          <Link href="/playground" className={buttonVariants({ variant: "ghost", size: "sm", className: "shrink-0 rounded-full text-primary" })}>Open playground <ArrowRight data-icon="inline-end" /></Link>
        </section>
      </main>
    </>
  );
}
