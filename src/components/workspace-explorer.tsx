"use client";

import { useState, type FormEvent } from "react";
import Link from "next/link";
import useSWR from "swr";
import { ArrowLeft, ArrowUpRight, Braces, CircleAlert, Database, KeyRound, Plus, RefreshCw, ShieldCheck, Trash2 } from "lucide-react";
import { AlertDialog, AlertDialogAction, AlertDialogCancel, AlertDialogContent, AlertDialogDescription, AlertDialogFooter, AlertDialogHeader, AlertDialogTitle } from "@/components/ui/alert-dialog";
import { Badge } from "@/components/ui/badge";
import { Button, buttonVariants } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Empty, EmptyContent, EmptyDescription, EmptyHeader, EmptyMedia, EmptyTitle } from "@/components/ui/empty";
import { Field, FieldDescription, FieldGroup, FieldLabel } from "@/components/ui/field";
import { Input } from "@/components/ui/input";
import { Skeleton } from "@/components/ui/skeleton";
import { Textarea } from "@/components/ui/textarea";
import { AppHeader, PageEyebrow } from "@/components/app-header";
import { RecordCard } from "@/components/record-card";
import { fetchJson, forgetClassroomKey, getSavedClassroomKey, saveClassroomKey } from "@/lib/client-api";
import type { JsonValue, RecordDto, WorkspaceConfig } from "@/lib/types";

type MutationRequest = {
  method: "POST" | "PUT" | "DELETE";
  url: string;
  body?: string;
  closeEditor?: boolean;
};

export function WorkspaceExplorer({ workspace }: { workspace: WorkspaceConfig }) {
  const endpoint = `/api/workspaces/${workspace.id}/records`;
  const { data: records, error, isLoading, mutate } = useSWR<RecordDto[]>(endpoint, (url: string) => fetchJson<RecordDto[]>(url), {
    refreshInterval: 0,
    revalidateOnFocus: false,
    revalidateOnReconnect: false,
  });
  const [editorOpen, setEditorOpen] = useState(false);
  const [editingRecord, setEditingRecord] = useState<RecordDto | null>(null);
  const [draft, setDraft] = useState("{}");
  const [editorError, setEditorError] = useState("");
  const [keyDialogOpen, setKeyDialogOpen] = useState(false);
  const [classroomKeyInput, setClassroomKeyInput] = useState("");
  const [keyError, setKeyError] = useState("");
  const [pendingMutation, setPendingMutation] = useState<MutationRequest | null>(null);
  const [deleteTarget, setDeleteTarget] = useState<RecordDto | null>(null);
  const [busy, setBusy] = useState(false);
  const [message, setMessage] = useState<{ kind: "success" | "error"; text: string } | null>(null);

  function openNewRecord() {
    setEditingRecord(null);
    setDraft("{}");
    setEditorError("");
    setMessage(null);
    setEditorOpen(true);
  }

  function openEditRecord(record: RecordDto) {
    setEditingRecord(record);
    setDraft(JSON.stringify(record.data, null, 2));
    setEditorError("");
    setMessage(null);
    setEditorOpen(true);
  }

  async function sendMutation(mutation: MutationRequest, key: string) {
    setBusy(true);
    setMessage(null);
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
      const payload = (await response.json()) as { error?: string; success?: boolean };

      if (response.status === 401) {
        forgetClassroomKey();
        setPendingMutation(mutation);
        setClassroomKeyInput("");
        setKeyError("That key was not accepted. Enter the classroom key again.");
        setKeyDialogOpen(true);
        return;
      }
      if (!response.ok) {
        const text = payload.error ?? `Request failed with status ${response.status}.`;
        if (mutation.closeEditor) setEditorError(text);
        else setMessage({ kind: "error", text });
        return;
      }

      setPendingMutation(null);
      setKeyDialogOpen(false);
      if (mutation.closeEditor) setEditorOpen(false);
      setDeleteTarget(null);
      setMessage({ kind: "success", text: mutation.method === "DELETE" ? "Record removed from this workspace." : "Record saved to the shared database." });
      await mutate();
    } catch {
      const text = "The API could not be reached. Check your connection and try again.";
      if (mutation.closeEditor) setEditorError(text);
      else setMessage({ kind: "error", text });
    } finally {
      setBusy(false);
    }
  }

  function startMutation(mutation: MutationRequest) {
    setPendingMutation(mutation);
    const savedKey = getSavedClassroomKey();
    if (savedKey) {
      void sendMutation(mutation, savedKey);
      return;
    }
    setClassroomKeyInput("");
    setKeyError("");
    setKeyDialogOpen(true);
  }

  async function handleEditorSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setEditorError("");

    let data: JsonValue;
    try {
      data = JSON.parse(draft) as JsonValue;
    } catch {
      setEditorError("That is not valid JSON yet. Check the commas, quotes, and brackets.");
      return;
    }

    const body = JSON.stringify({ data });
    if (new TextEncoder().encode(body).byteLength > 8 * 1024) {
      setEditorError("This record is larger than 8 KB. Remove some data and try again.");
      return;
    }

    startMutation({
      method: editingRecord ? "PUT" : "POST",
      url: editingRecord ? `${endpoint}/${encodeURIComponent(editingRecord.id)}` : endpoint,
      body,
      closeEditor: true,
    });
  }

  function handleKeySubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const key = classroomKeyInput.trim();
    if (!key) {
      setKeyError("Enter the classroom write key to continue.");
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

  function confirmDelete() {
    if (!deleteTarget) return;
    const mutation = {
      method: "DELETE" as const,
      url: `${endpoint}/${encodeURIComponent(deleteTarget.id)}`,
    };
    setDeleteTarget(null);
    startMutation(mutation);
  }

  const recordCount = records?.length ?? 0;

  return (
    <>
      <AppHeader />
      <main id="main-content" className="mx-auto max-w-7xl px-5 pb-20 pt-8 sm:px-8 sm:pt-12">
        <div className="mb-7 flex flex-wrap items-center justify-between gap-3">
          <Link href="/" className="inline-flex items-center gap-2 text-sm text-muted-foreground transition-colors hover:text-foreground"><ArrowLeft aria-hidden="true" className="size-4" /> All workspaces</Link>
          <PageEyebrow><span className="size-1.5 rounded-full bg-primary" /> Workspace view</PageEyebrow>
        </div>

        <section className="relative overflow-hidden rounded-[2rem] border border-border/70 bg-card/55 p-6 sm:p-9" style={{ "--workspace-accent": workspace.accent, "--workspace-soft": workspace.accentSoft, "--workspace-line": workspace.accentLine } as React.CSSProperties}>
          <div aria-hidden="true" className="pointer-events-none absolute -right-16 -top-24 size-72 rounded-full blur-[90px]" style={{ background: "var(--workspace-soft)" }} />
          <div className="relative flex flex-col gap-8 lg:flex-row lg:items-end lg:justify-between">
            <div>
              <div className="flex flex-wrap items-center gap-3">
                <Badge variant="outline" className="border-[var(--workspace-line)] bg-[var(--workspace-soft)] font-mono" style={{ color: workspace.accent }}>{workspace.id}</Badge>
                <span className="text-xs text-muted-foreground">A shared student workspace</span>
              </div>
              <h1 className="mt-5 text-4xl font-semibold tracking-[-0.04em] sm:text-5xl">{workspace.name}</h1>
              <p className="mt-3 max-w-2xl text-base leading-7 text-muted-foreground">{workspace.description} Store any JSON shape—your data can be different from every other project.</p>
            </div>
            <div className="flex flex-wrap items-center gap-3">
              <Button variant="outline" className="rounded-full border-border/80" onClick={() => void mutate()} disabled={isLoading || busy}><RefreshCw data-icon="inline-start" className={isLoading ? "animate-spin" : ""} /> Refresh</Button>
              <Button onClick={openNewRecord} className="rounded-full"><Plus data-icon="inline-start" /> New record</Button>
            </div>
          </div>
          <div className="relative mt-8 grid gap-3 border-t border-border/60 pt-5 sm:grid-cols-3">
            <div className="flex items-center gap-3"><Database aria-hidden="true" className="size-4" style={{ color: workspace.accent }} /><span className="text-sm text-muted-foreground">{recordCount} {recordCount === 1 ? "record" : "records"}</span></div>
            <div className="flex items-center gap-3"><Braces aria-hidden="true" className="size-4 text-primary" /><span className="text-sm text-muted-foreground">Flexible JSON data</span></div>
            <div className="flex items-center gap-3"><ShieldCheck aria-hidden="true" className="size-4 text-primary" /><span className="text-sm text-muted-foreground">Write access uses a classroom key</span></div>
          </div>
        </section>

        <section className="mt-10" aria-labelledby="records-heading">
          <div className="mb-5 flex flex-wrap items-end justify-between gap-4">
            <div><p className="text-xs font-semibold tracking-[0.18em] text-muted-foreground uppercase">Workspace data</p><h2 id="records-heading" className="mt-2 text-2xl font-semibold tracking-tight">Records <span className="text-muted-foreground">({recordCount})</span></h2></div>
            <Button variant="ghost" size="sm" className="rounded-full text-muted-foreground" onClick={() => { forgetClassroomKey(); setMessage({ kind: "success", text: "The saved write key was removed from this browser tab." }); }}><KeyRound data-icon="inline-start" /> Forget write key</Button>
          </div>

          {message && <div role={message.kind === "error" ? "alert" : "status"} className={`mb-5 flex items-start gap-2 rounded-xl border p-3 text-sm ${message.kind === "error" ? "border-rose-300/20 bg-rose-400/5 text-rose-100" : "border-primary/20 bg-primary/5 text-primary"}`}><CircleAlert aria-hidden="true" className="mt-0.5 size-4 shrink-0" /><p>{message.text}</p></div>}

          {isLoading ? (
            <div className="grid gap-4 lg:grid-cols-2">{Array.from({ length: 4 }, (_, index) => <Card key={index} className="border-border/70 bg-card/70"><CardContent className="flex flex-col gap-4 p-5"><Skeleton className="h-6 w-40" /><Skeleton className="h-4 w-56" /><Skeleton className="h-20 w-full" /></CardContent></Card>)}</div>
          ) : error ? (
            <div role="alert" className="rounded-2xl border border-rose-300/20 bg-rose-400/5 p-5 text-sm text-rose-100"><p className="font-medium">Records could not be loaded.</p><p className="mt-1 text-rose-100/70">{error.message}</p><Button variant="outline" size="sm" className="mt-4 rounded-full" onClick={() => void mutate()}>Try again</Button></div>
          ) : recordCount === 0 ? (
            <Card className="border-border/70 bg-card/45">
              <Empty className="min-h-72 border-0 bg-transparent">
                <EmptyHeader>
                  <EmptyMedia variant="icon"><Braces aria-hidden="true" /></EmptyMedia>
                  <EmptyTitle>This workspace is ready for its first idea</EmptyTitle>
                  <EmptyDescription>Create a record with any JSON data. No fixed schema, no sample records—just your project&apos;s shape.</EmptyDescription>
                </EmptyHeader>
                <EmptyContent><Button className="rounded-full" onClick={openNewRecord}><Plus data-icon="inline-start" /> Create first record</Button></EmptyContent>
              </Empty>
            </Card>
          ) : (
            <div className="grid gap-4 lg:grid-cols-2">
              {records?.map((record) => <RecordCard key={record.id} record={record} workspace={workspace} onEdit={openEditRecord} onDelete={setDeleteTarget} />)}
            </div>
          )}
        </section>

        <section className="mt-8 flex flex-col gap-4 rounded-2xl border border-border/70 bg-card/45 p-5 sm:flex-row sm:items-center sm:justify-between sm:p-6">
          <div className="flex items-start gap-3"><div className="mt-0.5 flex size-9 shrink-0 items-center justify-center rounded-xl bg-primary/10 text-primary"><ArrowUpRight aria-hidden="true" className="size-4" /></div><div><h3 className="text-sm font-medium">Connect another app</h3><p className="mt-1 text-sm text-muted-foreground">Use this workspace&apos;s API route from your own frontend.</p></div></div>
          <Link href="/docs" className={buttonVariants({ variant: "ghost", size: "sm", className: "shrink-0 rounded-full text-primary" })}>View endpoint guide <ArrowUpRight data-icon="inline-end" /></Link>
        </section>
      </main>

      <Dialog open={editorOpen} onOpenChange={setEditorOpen}>
        <DialogContent className="max-h-[92vh] overflow-y-auto sm:max-w-xl">
          <DialogHeader>
            <DialogTitle>{editingRecord ? "Edit record data" : "Create a record"}</DialogTitle>
            <DialogDescription>Write any valid JSON value. The server stores it with a generated ID and timestamps.</DialogDescription>
          </DialogHeader>
          <form onSubmit={(event) => void handleEditorSubmit(event)} className="flex flex-col gap-5">
            <FieldGroup>
              <Field>
                <FieldLabel htmlFor="record-data">Record data</FieldLabel>
                <Textarea id="record-data" value={draft} onChange={(event) => setDraft(event.target.value)} rows={12} spellCheck={false} className="min-h-56 resize-y font-mono text-xs leading-5" aria-invalid={Boolean(editorError)} />
                <FieldDescription>Use double quotes around strings and property names. Maximum request size: 8 KB.</FieldDescription>
              </Field>
            </FieldGroup>
            {editorError && <p role="alert" className="text-sm text-rose-300">{editorError}</p>}
            <DialogFooter className="-mx-4 -mb-4">
              <Button type="button" variant="outline" className="rounded-full" onClick={() => setEditorOpen(false)}>Cancel</Button>
              <Button type="submit" className="rounded-full" disabled={busy}>{busy ? "Saving…" : editingRecord ? "Save changes" : "Create record"}</Button>
            </DialogFooter>
          </form>
        </DialogContent>
      </Dialog>

      <Dialog open={keyDialogOpen} onOpenChange={(open) => { setKeyDialogOpen(open); if (open) setClassroomKeyInput(""); }}>
        <DialogContent className="sm:max-w-md">
          <DialogHeader>
            <div className="mb-1 flex size-10 items-center justify-center rounded-xl bg-primary/10 text-primary"><KeyRound aria-hidden="true" className="size-5" /></div>
            <DialogTitle>Enter the classroom write key</DialogTitle>
            <DialogDescription>This shared key authorizes this change. After you enter it, it is kept only in session storage for this browser tab.</DialogDescription>
          </DialogHeader>
          <form onSubmit={handleKeySubmit} className="flex flex-col gap-4">
            <FieldGroup>
              <Field>
                <FieldLabel htmlFor="classroom-api-key">Classroom API key</FieldLabel>
                <Input id="classroom-api-key" type="password" autoComplete="new-password" value={classroomKeyInput} onChange={(event) => setClassroomKeyInput(event.target.value)} placeholder="Paste the key shared by your instructor" aria-invalid={Boolean(keyError)} />
              </Field>
            </FieldGroup>
            {keyError && <p role="alert" className="text-sm text-rose-300">{keyError}</p>}
            <DialogFooter className="-mx-4 -mb-4">
              <Button type="button" variant="outline" className="rounded-full" onClick={() => setKeyDialogOpen(false)}>Cancel</Button>
              <Button type="submit" className="rounded-full" disabled={busy}>{busy ? "Checking…" : "Continue"}</Button>
            </DialogFooter>
          </form>
        </DialogContent>
      </Dialog>

      <AlertDialog open={Boolean(deleteTarget)} onOpenChange={(open) => { if (!open) setDeleteTarget(null); }}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Delete this record?</AlertDialogTitle>
            <AlertDialogDescription>This permanently removes the record from {workspace.name}&apos;s shared database. This action cannot be undone.</AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel onClick={() => setDeleteTarget(null)}>Keep record</AlertDialogCancel>
            <AlertDialogAction variant="destructive" onClick={confirmDelete}><Trash2 data-icon="inline-start" /> Delete record</AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </>
  );
}
