"use client";

import { useState, type FormEvent } from "react";
import useSWR from "swr";
import { ArrowUpRight, Check, CircleAlert, Clock3, Copy, KeyRound, Play, Terminal, Trash2 } from "lucide-react";
import { AppHeader, PageEyebrow } from "@/components/app-header";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Field, FieldDescription, FieldGroup, FieldLabel } from "@/components/ui/field";
import { Input } from "@/components/ui/input";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Skeleton } from "@/components/ui/skeleton";
import { Textarea } from "@/components/ui/textarea";
import { ToggleGroup, ToggleGroupItem } from "@/components/ui/toggle-group";
import { fetchJson, getSavedClassroomKey, saveClassroomKey, forgetClassroomKey, type WorkspaceListResponse } from "@/lib/client-api";

type HttpMethod = "GET" | "POST" | "PUT" | "DELETE";
type ResponseState = { status: number | null; duration: number; body: unknown; error?: string };

function prettyBody(body: unknown): string {
  if (typeof body === "string") return body;
  try {
    return JSON.stringify(body, null, 2) ?? "null";
  } catch {
    return String(body);
  }
}

function buildFetchExample(method: HttpMethod, route: string, rawBody: string): string {
  const isWrite = method !== "GET";
  const hasBody = method === "POST" || method === "PUT";
  const headerLines = [
    ...(hasBody ? ['    "Content-Type": "application/json",'] : []),
    ...(isWrite ? ['    "X-API-Key": "YOUR_CLASSROOM_API_KEY",'] : []),
  ];
  let bodyLine = "";
  if (hasBody) {
    try {
      const parsed = JSON.stringify(JSON.parse(rawBody), null, 2);
      const indented = parsed.split("\n").map((line, index) => index === 0 ? line : `    ${line}`).join("\n");
      bodyLine = `  body: JSON.stringify(${indented}),\n`;
    } catch {
      bodyLine = "  // Enter valid JSON above before sending this request.\n";
    }
  }

  return `const endpoint = window.location.origin + ${JSON.stringify(route)};\nconst response = await fetch(endpoint, {\n  method: ${JSON.stringify(method)},\n${headerLines.length ? `  headers: {\n${headerLines.join("\n")}\n  },\n` : ""}${bodyLine}});\nconst result = await response.json();\nconsole.log("HTTP", response.status, result);`;
}

export function ApiPlayground() {
  const { data: workspaces, error: workspaceError, isLoading: workspacesLoading } = useSWR<WorkspaceListResponse>("/api/workspaces", (url: string) => fetchJson<WorkspaceListResponse>(url), {
    refreshInterval: 0,
    revalidateOnFocus: false,
    revalidateOnReconnect: false,
  });
  const [workspace, setWorkspace] = useState("student-1");
  const [method, setMethod] = useState<HttpMethod>("GET");
  const [recordId, setRecordId] = useState("");
  const [body, setBody] = useState('{\n  "data": {}\n}');
  const [keyInput, setKeyInput] = useState("");
  const [isSending, setIsSending] = useState(false);
  const [requestError, setRequestError] = useState("");
  const [response, setResponse] = useState<ResponseState | null>(null);
  const [copied, setCopied] = useState(false);
  const [exampleCopied, setExampleCopied] = useState(false);
  const needsRecordId = method === "PUT" || method === "DELETE" || (method === "GET" && Boolean(recordId.trim()));
  const isWriteMethod = method !== "GET";
  const route = `/api/workspaces/${workspace}/records${needsRecordId && recordId.trim() ? `/${encodeURIComponent(recordId.trim())}` : ""}`;
  const fetchExample = buildFetchExample(method, route, body);

  async function sendRequest(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setRequestError("");

    if ((method === "PUT" || method === "DELETE") && !recordId.trim()) {
      setRequestError(`${method} requests need a record ID.`);
      return;
    }

    let parsedBody: unknown;
    if (method === "POST" || method === "PUT") {
      try {
        parsedBody = JSON.parse(body);
      } catch {
        setRequestError("The request body is not valid JSON.");
        return;
      }
      if (typeof parsedBody !== "object" || parsedBody === null || Array.isArray(parsedBody) || !("data" in parsedBody)) {
        setRequestError('The JSON body must be an object with a "data" property.');
        return;
      }
    }

    const key = keyInput.trim();
    if (isWriteMethod && !key) {
      setRequestError("Enter the classroom API key, or choose the saved key for this tab.");
      return;
    }
    if (isWriteMethod) saveClassroomKey(key);

    const startedAt = performance.now();
    setIsSending(true);
    try {
      const result = await fetch(route, {
        method,
        headers: {
          ...(method === "POST" || method === "PUT" ? { "Content-Type": "application/json" } : {}),
          ...(isWriteMethod ? { "X-API-Key": key } : {}),
        },
        ...(method === "POST" || method === "PUT" ? { body: JSON.stringify(parsedBody) } : {}),
        cache: "no-store",
      });
      const text = await result.text();
      let parsedResponse: unknown = text;
      try {
        parsedResponse = text ? JSON.parse(text) : null;
      } catch {
        parsedResponse = text || null;
      }
      const duration = Math.round(performance.now() - startedAt);
      setResponse({ status: result.status, duration, body: parsedResponse });

      if (result.status === 401 && isWriteMethod) {
        forgetClassroomKey();
        setKeyInput("");
        setRequestError("The API key was not accepted. It has been cleared from this tab.");
      }
    } catch {
      setResponse({ status: null, duration: Math.round(performance.now() - startedAt), body: null, error: "The request could not reach the API." });
    } finally {
      setIsSending(false);
    }
  }

  async function copyEndpoint() {
    try {
      await navigator.clipboard.writeText(`${window.location.origin}${route}`);
      setCopied(true);
      window.setTimeout(() => setCopied(false), 1800);
    } catch {
      setRequestError("The endpoint could not be copied. Select and copy it instead.");
    }
  }

  async function copyFetchExample() {
    try {
      await navigator.clipboard.writeText(fetchExample);
      setExampleCopied(true);
      window.setTimeout(() => setExampleCopied(false), 1800);
    } catch {
      setRequestError("The example could not be copied. Select and copy it instead.");
    }
  }

  function loadSavedKey() {
    const saved = getSavedClassroomKey();
    if (saved) {
      setKeyInput(saved);
      setRequestError("");
      return;
    }
    setRequestError("There is no key saved in this browser tab yet.");
  }

  return (
    <>
      <AppHeader />
      <main id="main-content" className="mx-auto max-w-7xl px-5 pb-20 pt-10 sm:px-8 sm:pt-14">
        <section className="relative overflow-hidden rounded-[2rem] border border-border/70 bg-card/55 px-6 py-9 sm:px-10 sm:py-12">
          <div aria-hidden="true" className="pointer-events-none absolute -right-20 -top-32 size-80 rounded-full bg-primary/10 blur-[100px]" />
          <div className="relative">
            <PageEyebrow><span className="size-1.5 rounded-full bg-primary" /> Interactive request lab</PageEyebrow>
            <h1 className="mt-5 text-4xl font-semibold tracking-[-0.045em] sm:text-5xl">Try the API, <span className="text-primary">one request at a time.</span></h1>
            <p className="mt-4 max-w-2xl text-base leading-7 text-muted-foreground">Choose a workspace, pick an HTTP method, and inspect the real response. Changes are written to the shared classroom database.</p>
          </div>
        </section>

        <div className="mt-8 grid gap-5 lg:grid-cols-[minmax(0,1.1fr)_minmax(20rem,0.9fr)]">
          <Card className="border-border/70 bg-card/60">
            <CardHeader className="border-b border-border/60 px-5 py-5 sm:px-6">
              <div className="flex items-center gap-3"><div className="flex size-9 items-center justify-center rounded-xl bg-primary/10 text-primary"><Terminal aria-hidden="true" className="size-4" /></div><div><CardTitle className="text-base">Request builder</CardTitle><p className="mt-1 text-xs text-muted-foreground">Configure a request to the live API</p></div></div>
            </CardHeader>
            <CardContent className="p-5 sm:p-6">
              <form onSubmit={(event) => void sendRequest(event)} className="flex flex-col gap-6">
                <FieldGroup>
                  <Field>
                    <FieldLabel htmlFor="workspace-select">Workspace</FieldLabel>
                    {workspacesLoading || !workspaces ? <Skeleton className="h-10 w-full" /> : (
                      <Select value={workspace} onValueChange={(value) => { if (value) { setWorkspace(value); setResponse(null); } }}>
                        <SelectTrigger id="workspace-select" className="h-10 w-full bg-background/50"><SelectValue placeholder="Choose a workspace" /></SelectTrigger>
                        <SelectContent>
                          {workspaces.map((item) => <SelectItem key={item.id} value={item.id}>{item.name} <span className="ml-1 font-mono text-xs text-muted-foreground">{item.id}</span></SelectItem>)}
                        </SelectContent>
                      </Select>
                    )}
                    {workspaceError && <FieldDescription className="text-destructive">Workspace list unavailable: {workspaceError.message}</FieldDescription>}
                  </Field>

                  <Field>
                    <FieldLabel>HTTP method</FieldLabel>
                    <ToggleGroup value={[method]} onValueChange={(value) => { const selected = value[0]; if (selected) { setMethod(selected as HttpMethod); setRequestError(""); setResponse(null); } }} aria-label="HTTP method" variant="outline" className="w-full flex-wrap justify-start rounded-xl border border-border/70 bg-background/40 p-1" spacing={1}>
                      {(["GET", "POST", "PUT", "DELETE"] as const).map((item) => <ToggleGroupItem key={item} value={item} className={`flex-1 rounded-lg px-2 font-mono text-xs data-[state=on]:bg-primary/10 data-[state=on]:text-primary ${item === "DELETE" ? "data-[state=on]:text-rose-300" : ""}`}>{item}</ToggleGroupItem>)}
                    </ToggleGroup>
                  </Field>

                  {(method === "GET" || method === "PUT" || method === "DELETE") && (
                    <Field>
                      <FieldLabel htmlFor="record-id">Record ID <span className="font-normal text-muted-foreground">{method === "GET" ? "(optional)" : "(required)"}</span></FieldLabel>
                      <Input id="record-id" value={recordId} onChange={(event) => { setRecordId(event.target.value); setResponse(null); }} placeholder="Paste a record ID" className="h-10 bg-background/50 font-mono text-xs" />
                      <FieldDescription>Leave blank on GET to list every record in the workspace.</FieldDescription>
                    </Field>
                  )}

                  {(method === "POST" || method === "PUT") && (
                    <Field>
                      <FieldLabel htmlFor="request-body">JSON request body</FieldLabel>
                      <Textarea id="request-body" value={body} onChange={(event) => { setBody(event.target.value); setResponse(null); }} rows={8} spellCheck={false} className="min-h-36 resize-y bg-background/50 font-mono text-xs leading-5" />
                      <FieldDescription>Wrap any value you want to save in a top-level <code className="rounded bg-muted px-1 py-0.5 font-mono text-[11px]">data</code> property. Maximum body size is 8 KB.</FieldDescription>
                    </Field>
                  )}

                  {isWriteMethod && (
                    <Field>
                      <div className="flex flex-wrap items-center justify-between gap-2">
                        <FieldLabel htmlFor="playground-api-key">Classroom write key</FieldLabel>
                        <Button type="button" variant="link" size="sm" className="h-auto p-0 text-xs" onClick={loadSavedKey}><KeyRound data-icon="inline-start" /> Use key saved in this tab</Button>
                      </div>
                      <Input id="playground-api-key" type="password" autoComplete="new-password" value={keyInput} onChange={(event) => setKeyInput(event.target.value)} placeholder="Enter manually; not prefilled" className="h-10 bg-background/50" />
                      <FieldDescription>The key is saved to this tab&apos;s session storage only after you enter and send it.</FieldDescription>
                    </Field>
                  )}
                </FieldGroup>

                {requestError && <p role="alert" className="flex items-start gap-2 text-sm text-rose-300"><CircleAlert aria-hidden="true" className="mt-0.5 size-4 shrink-0" />{requestError}</p>}

                <div className="rounded-xl border border-border/70 bg-background/40 p-3">
                  <div className="mb-2 flex items-center justify-between gap-3"><span className="text-[10px] font-semibold tracking-[0.16em] text-muted-foreground uppercase">Request URL</span><Button type="button" variant="ghost" size="icon-xs" aria-label="Copy request URL" onClick={() => void copyEndpoint()}>{copied ? <Check /> : <Copy />}</Button></div>
                  <code className="block break-all font-mono text-xs leading-5 text-primary">{route}</code>
                </div>

                <Button type="submit" size="lg" disabled={isSending || workspacesLoading || Boolean(workspaceError)} className="w-full rounded-xl">
                  {isSending ? <Clock3 data-icon="inline-start" className="animate-pulse" /> : <Play data-icon="inline-start" />}
                  {isSending ? "Sending request…" : `Send ${method} request`}
                  <ArrowUpRight data-icon="inline-end" />
                </Button>
              </form>
            </CardContent>
          </Card>

          <div className="flex min-w-0 flex-col gap-5">
          <Card className="min-h-[32rem] overflow-hidden border-border/70 bg-card/60">
            <CardHeader className="border-b border-border/60 px-5 py-5 sm:px-6">
              <div className="flex items-center justify-between gap-3"><div className="flex items-center gap-3"><div className="flex size-9 items-center justify-center rounded-xl bg-sky-300/10 text-sky-200"><ArrowUpRight aria-hidden="true" className="size-4" /></div><div><CardTitle className="text-base">Response</CardTitle><p className="mt-1 text-xs text-muted-foreground">Status, timing, and response body</p></div></div>{response && response.status !== null && <Badge variant="outline" className={response.status < 400 ? "border-primary/25 bg-primary/10 text-primary" : "border-rose-300/25 bg-rose-300/10 text-rose-200"}>{response.status}</Badge>}</div>
            </CardHeader>
            <CardContent className="p-5 sm:p-6">
              {!response ? (
                <div className="flex min-h-80 flex-col items-center justify-center rounded-xl border border-dashed border-border/70 bg-background/25 px-6 text-center">
                  <div className="flex size-12 items-center justify-center rounded-2xl border border-border/70 bg-card text-muted-foreground"><Terminal aria-hidden="true" className="size-5" /></div>
                  <h2 className="mt-4 text-sm font-medium">Your response will appear here</h2>
                  <p className="mt-2 max-w-xs text-xs leading-5 text-muted-foreground">Choose a method and workspace, then send a request to see the live API result.</p>
                </div>
              ) : (
                <div className="flex flex-col gap-4">
                  <div className="flex flex-wrap items-center gap-2 text-xs text-muted-foreground"><Badge variant="secondary" className="font-mono">{method}</Badge><span className="font-mono">{route}</span><span className="ml-auto flex items-center gap-1.5"><Clock3 aria-hidden="true" className="size-3.5" />{response.duration} ms</span></div>
                  {response.error && <p role="alert" className="text-sm text-rose-300">{response.error}</p>}
                  <pre className="min-h-72 max-h-[38rem] overflow-auto rounded-xl border border-border/70 bg-[#070b12] p-4 font-mono text-xs leading-5 text-emerald-100/90"><code>{prettyBody(response.body)}</code></pre>
                  {response.status !== null && response.status >= 400 && <p className="flex items-center gap-2 text-xs text-muted-foreground"><CircleAlert aria-hidden="true" className="size-3.5 text-amber-300" />The API returned an error response. See the error message above and the guide for status codes.</p>}
                </div>
              )}
              {method === "DELETE" && <p className="mt-5 flex items-start gap-2 rounded-xl border border-amber-200/15 bg-amber-200/5 p-3 text-xs leading-5 text-amber-100/80"><Trash2 aria-hidden="true" className="mt-0.5 size-3.5 shrink-0" />DELETE removes a record permanently. Confirm the record ID before sending.</p>}
            </CardContent>
          </Card>

          <Card className="border-border/70 bg-card/50">
            <CardHeader className="flex flex-row items-center justify-between gap-3 pb-3">
              <div><CardTitle className="text-sm">Generated fetch() example</CardTitle><p className="mt-1 text-xs text-muted-foreground">Updates automatically with your request settings</p></div>
              <Button type="button" variant="outline" size="icon-sm" aria-label="Copy generated JavaScript example" onClick={() => void copyFetchExample()}>{exampleCopied ? <Check /> : <Copy />}</Button>
            </CardHeader>
            <CardContent className="pt-0"><pre className="max-h-80 overflow-auto rounded-xl border border-border/70 bg-[#070b12] p-4 font-mono text-[11px] leading-5 text-sky-100/90"><code>{fetchExample}</code></pre><p className="mt-3 text-[11px] leading-5 text-muted-foreground">The key in this example is a placeholder. Never paste your actual key into source code.</p></CardContent>
          </Card>
          </div>
        </div>

        <section className="mt-6 rounded-2xl border border-border/70 bg-card/45 p-5 sm:p-6">
          <div className="flex items-start gap-3"><div className="flex size-9 shrink-0 items-center justify-center rounded-xl bg-primary/10 text-primary"><KeyRound aria-hidden="true" className="size-4" /></div><div><h2 className="text-sm font-medium">A note about write access</h2><p className="mt-1 max-w-3xl text-sm leading-6 text-muted-foreground">GET requests are public. POST, PUT, and DELETE require the classroom key. This shared key is intended for a classroom demo, not as user-specific authentication for private production data.</p></div></div>
        </section>
      </main>
    </>
  );
}
