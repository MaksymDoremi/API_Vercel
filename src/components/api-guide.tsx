import Link from "next/link";
import { ArrowRight, Braces, CircleHelp, Database, KeyRound, Radio, ShieldCheck } from "lucide-react";
import { AppHeader, PageEyebrow } from "@/components/app-header";
import { CopyAgentGuide } from "@/components/copy-agent-guide";
import { WORKSPACES } from "@/lib/workspaces";
import { Badge } from "@/components/ui/badge";
import { buttonVariants } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";

const routeGroups = [
  {
    title: "Discover workspaces",
    description: "Start by asking the API which student spaces are available.",
    routes: [{ method: "GET", path: "/api/workspaces", detail: "List the five workspaces, record counts, and latest update times." }],
  },
  {
    title: "Read workspace records",
    description: "Each workspace has its own collection of flexible JSON records.",
    routes: [
      { method: "GET", path: "/api/workspaces/:workspace/records", detail: "List every record in one workspace." },
      { method: "GET", path: "/api/workspaces/:workspace/records/:id", detail: "Read one record by its ID." },
    ],
  },
  {
    title: "Change records",
    description: "Writes need the classroom key in the X-API-Key request header.",
    routes: [
      { method: "POST", path: "/api/workspaces/:workspace/records", detail: "Create a new record. Returns the record with its generated ID and timestamps." },
      { method: "PUT", path: "/api/workspaces/:workspace/records/:id", detail: "Replace a record’s data. The record ID and creation time stay the same." },
      { method: "DELETE", path: "/api/workspaces/:workspace/records/:id", detail: "Permanently delete one record. Returns { success: true }." },
    ],
  },
];

function EndpointTable({
  routes,
}: {
  routes: Array<{ method: string; path: string; detail: string }>;
}) {
  return (
    <div className="divide-y divide-border/60 rounded-xl border border-border/70 bg-background/35">
      {routes.map((route) => (
        <div key={`${route.method}-${route.path}`} className="grid gap-2 px-4 py-4 sm:grid-cols-[5.5rem_minmax(0,1fr)] sm:gap-4">
          <Badge variant="outline" className={`w-fit font-mono text-[10px] ${route.method === "GET" ? "border-sky-200/20 bg-sky-200/5 text-sky-200" : route.method === "DELETE" ? "border-rose-200/20 bg-rose-200/5 text-rose-200" : "border-primary/20 bg-primary/5 text-primary"}`}>{route.method}</Badge>
          <div className="min-w-0"><code className="block break-all font-mono text-xs text-foreground">{route.path}</code><p className="mt-1.5 text-xs leading-5 text-muted-foreground">{route.detail}</p></div>
        </div>
      ))}
    </div>
  );
}

function CodeBlock({ children, label }: { children: string; label?: string }) {
  return (
    <div className="overflow-hidden rounded-xl border border-border/70 bg-[#070b12]">
      {label && <div className="border-b border-border/60 px-4 py-2 text-[10px] font-semibold tracking-[0.15em] text-muted-foreground uppercase">{label}</div>}
      <pre className="overflow-x-auto p-4 font-mono text-xs leading-6 text-emerald-100/90"><code>{children}</code></pre>
    </div>
  );
}

export function ApiGuide({ baseUrl }: { baseUrl: string }) {
  return (
    <>
      <AppHeader />
      <main id="main-content" className="mx-auto max-w-7xl px-5 pb-20 pt-10 sm:px-8 sm:pt-14">
        <section className="relative overflow-hidden rounded-[2rem] border border-border/70 bg-card/55 px-6 py-9 sm:px-10 sm:py-12">
          <div aria-hidden="true" className="pointer-events-none absolute -right-20 -top-32 size-80 rounded-full bg-primary/10 blur-[100px]" />
          <div className="relative">
            <PageEyebrow><span className="size-1.5 rounded-full bg-primary" /> Clear, copyable API docs</PageEyebrow>
            <h1 className="mt-5 max-w-4xl text-4xl font-semibold tracking-[-0.045em] sm:text-5xl">A small API, <span className="text-primary">built to be shared.</span></h1>
            <p className="mt-4 max-w-2xl text-base leading-7 text-muted-foreground">Connect a project in any language. Read live classroom data, send updates when you need to, and keep the request shape simple.</p>
            <div className="mt-7 flex flex-wrap gap-3">
              <Link href="/playground" className={buttonVariants({ size: "lg", className: "rounded-full px-5" })}>Open API playground <ArrowRight data-icon="inline-end" /></Link>
              <a href="#endpoints" className={buttonVariants({ variant: "outline", size: "lg", className: "rounded-full border-border/80 bg-background/40 px-5" })}>Browse endpoints</a>
            </div>
          </div>
        </section>

        <section aria-label="Current API address" className="mt-4 grid gap-3 sm:grid-cols-[1fr_1fr]">
          <Card className="border-primary/20 bg-primary/[0.035]"><CardContent className="flex items-start gap-3 p-5"><div className="flex size-9 shrink-0 items-center justify-center rounded-xl bg-primary/10 text-primary"><Radio aria-hidden="true" className="size-4" /></div><div className="min-w-0"><p className="text-xs font-semibold tracking-[0.12em] text-muted-foreground uppercase">Current base URL</p><code className="mt-2 block break-all font-mono text-sm text-primary">{baseUrl}</code></div></CardContent></Card>
          <Card className="border-border/70 bg-card/45"><CardContent className="flex items-start gap-3 p-5"><div className="flex size-9 shrink-0 items-center justify-center rounded-xl bg-sky-300/10 text-sky-200"><Braces aria-hidden="true" className="size-4" /></div><div><p className="text-sm font-semibold">What is an API?</p><p className="mt-1 text-xs leading-5 text-muted-foreground">Think of it as a messenger: your app asks this server for data, the server reads or updates Redis, then sends back a JSON response.</p></div></CardContent></Card>
        </section>

        <div className="mt-8 grid gap-8 lg:grid-cols-[minmax(0,1fr)_18rem]">
          <div className="min-w-0 space-y-10">
            <section id="start-here" className="scroll-mt-24" aria-labelledby="start-heading">
              <div className="mb-4"><p className="text-xs font-semibold tracking-[0.18em] text-primary uppercase">Start here</p><h2 id="start-heading" className="mt-2 text-2xl font-semibold tracking-tight">How the classroom API works</h2></div>
              <div className="grid gap-3 sm:grid-cols-3">
                {[
                  { icon: Database, title: "One shared store", text: "Each workspace has its own records. Your app reads live data—nothing is preloaded as a sample." },
                  { icon: Braces, title: "Flexible JSON", text: "The data field can hold any JSON value, so each student can shape records for their project." },
                  { icon: Radio, title: "Cross-origin ready", text: "The API supports browser requests from other origins, including JSON and X-API-Key headers." },
                ].map(({ icon: Icon, title, text }) => <Card key={title} className="border-border/70 bg-card/50"><CardContent className="p-5"><div className="flex size-9 items-center justify-center rounded-xl bg-primary/10 text-primary"><Icon aria-hidden="true" className="size-4" /></div><h3 className="mt-4 text-sm font-semibold">{title}</h3><p className="mt-2 text-xs leading-5 text-muted-foreground">{text}</p></CardContent></Card>)}
              </div>
            </section>

            <section id="endpoints" className="scroll-mt-24" aria-labelledby="endpoints-heading">
              <div className="mb-5"><p className="text-xs font-semibold tracking-[0.18em] text-primary uppercase">Reference</p><h2 id="endpoints-heading" className="mt-2 text-2xl font-semibold tracking-tight">Endpoints</h2><p className="mt-2 text-sm text-muted-foreground">Replace <code className="rounded bg-muted px-1.5 py-0.5 font-mono text-xs">:workspace</code> with a workspace ID and <code className="rounded bg-muted px-1.5 py-0.5 font-mono text-xs">:id</code> with a record ID.</p></div>
              <div className="space-y-4">
                {routeGroups.map((group) => <Card key={group.title} className="border-border/70 bg-card/50"><CardHeader className="pb-3"><CardTitle className="text-sm">{group.title}</CardTitle><p className="text-xs leading-5 text-muted-foreground">{group.description}</p></CardHeader><CardContent className="pt-0"><EndpointTable routes={group.routes} /></CardContent></Card>)}
              </div>
              <div className="mt-4 flex flex-wrap gap-2">{WORKSPACES.map((workspace) => <Badge key={workspace.id} variant="outline" className="border-border/70 text-[10px] text-muted-foreground">{workspace.name} <code className="ml-1 font-mono">{workspace.id}</code></Badge>)}</div>
            </section>

            <section id="request-shape" className="scroll-mt-24" aria-labelledby="shape-heading">
              <div className="mb-4"><p className="text-xs font-semibold tracking-[0.18em] text-primary uppercase">Request and response</p><h2 id="shape-heading" className="mt-2 text-2xl font-semibold tracking-tight">Keep the data in one field</h2><p className="mt-2 max-w-2xl text-sm leading-6 text-muted-foreground">Every write request sends JSON with a top-level <code className="rounded bg-muted px-1.5 py-0.5 font-mono text-xs">data</code> property. The API adds the record ID, workspace ID, and timestamps.</p></div>
              <CodeBlock label="POST request body">{`{
  "data": {
    "yourField": "your value",
    "anotherField": 42
  }
}`}</CodeBlock>
              <div className="mt-4"><CodeBlock label="Response shape">{`{
  "id": "generated-record-id",
  "workspace": "student-1",
  "createdAt": "2026-11-30T18:30:00.000Z",
  "updatedAt": "2026-11-30T18:30:00.000Z",
  "data": {
    "yourField": "your value",
    "anotherField": 42
  }
}`}</CodeBlock></div>
              <div className="mt-4 rounded-xl border border-border/70 bg-card/45 p-4 text-sm leading-6 text-muted-foreground"><span className="font-medium text-foreground">Limits:</span> request body up to 8 KB, up to 100 records in each workspace, and 120 requests per minute per client IP.</div>
            </section>

            <section id="fetch-examples" className="scroll-mt-24" aria-labelledby="fetch-heading">
              <div className="mb-4"><p className="text-xs font-semibold tracking-[0.18em] text-primary uppercase">JavaScript examples</p><h2 id="fetch-heading" className="mt-2 text-2xl font-semibold tracking-tight">CRUD with fetch()</h2><p className="mt-2 max-w-2xl text-sm leading-6 text-muted-foreground">This complete example lists, reads, creates, updates, and deletes records. Replace the record ID with one returned by the API.</p></div>
              <CodeBlock label="Browser JavaScript">{`const API_BASE_URL = ${JSON.stringify(baseUrl)};
const workspace = "student-1";
const recordId = "REPLACE_WITH_RECORD_ID";
const classroomKey = window.prompt("Enter the classroom write key") ?? "";

async function request(path, options = {}) {
  const response = await fetch(API_BASE_URL + path, options);
  const result = await response.json();
  if (!response.ok) throw new Error(response.status + ": " + result.error);
  return result;
}

// GET: list all records
const records = await request("/api/workspaces/" + workspace + "/records");

// GET: read one record
const record = await request("/api/workspaces/" + workspace + "/records/" + recordId);

// POST: create a fictional record
const created = await request("/api/workspaces/" + workspace + "/records", {
  method: "POST",
  headers: { "Content-Type": "application/json", "X-API-Key": classroomKey },
  body: JSON.stringify({ data: { title: "Moon garden", level: 10, active: true, tags: ["night", "plants"], settings: { glow: true } } }),
});

// PUT: replace the record data
const updated = await request("/api/workspaces/" + workspace + "/records/" + recordId, {
  method: "PUT",
  headers: { "Content-Type": "application/json", "X-API-Key": classroomKey },
  body: JSON.stringify({ data: { title: "Moon garden v2", level: 11, active: true } }),
});

// DELETE: permanently remove one record
const deleted = await request("/api/workspaces/" + workspace + "/records/" + recordId, {
  method: "DELETE",
  headers: { "X-API-Key": classroomKey },
});`}</CodeBlock>
              <p className="mt-3 text-xs leading-5 text-muted-foreground">For a real interface, collect the classroom key through a clearly labeled input instead of a browser prompt. The shared key is intentionally for this workshop only.</p>
            </section>

            <section id="authentication" className="scroll-mt-24" aria-labelledby="auth-heading">
              <div className="mb-4"><p className="text-xs font-semibold tracking-[0.18em] text-primary uppercase">Write access</p><h2 id="auth-heading" className="mt-2 text-2xl font-semibold tracking-tight">A key for changes, not reads</h2></div>
              <Card className="border-primary/15 bg-primary/[0.035]"><CardContent className="flex items-start gap-4 p-5 sm:p-6"><div className="flex size-10 shrink-0 items-center justify-center rounded-xl bg-primary/10 text-primary"><KeyRound aria-hidden="true" className="size-5" /></div><div><h3 className="text-sm font-semibold">Required for POST, PUT, and DELETE</h3><p className="mt-2 text-sm leading-6 text-muted-foreground">Send the instructor-provided key in the <code className="rounded bg-muted px-1.5 py-0.5 font-mono text-xs">X-API-Key</code> header. GET requests do not require a key. The dashboard and playground ask for the key manually and keep it in this tab&apos;s session storage after you enter it.</p><p className="mt-3 flex items-start gap-2 text-xs leading-5 text-amber-100/80"><ShieldCheck aria-hidden="true" className="mt-0.5 size-4 shrink-0 text-amber-200" />This is a shared classroom key, not user-specific authentication. It is suitable for this demo, not private production data or a key embedded in a public production bundle.</p></div></CardContent></Card>
            </section>

            <section id="cors" className="scroll-mt-24" aria-labelledby="cors-heading">
              <div className="mb-4"><p className="text-xs font-semibold tracking-[0.18em] text-primary uppercase">Browser access</p><h2 id="cors-heading" className="mt-2 text-2xl font-semibold tracking-tight">CORS is ready for localhost</h2><p className="mt-2 max-w-2xl text-sm leading-6 text-muted-foreground">CORS lets a browser app on another origin—for example, a student&apos;s localhost project—call this API. The API sends these headers on successful and failed responses:</p></div>
              <CodeBlock label="Response headers">{`Access-Control-Allow-Origin: *
Access-Control-Allow-Methods: GET, POST, PUT, DELETE, OPTIONS
Access-Control-Allow-Headers: Content-Type, X-API-Key`}</CodeBlock>
              <p className="mt-3 text-xs leading-5 text-muted-foreground">OPTIONS preflight requests return 204. Cookies and cross-origin credentials are not used; send the classroom key only in the X-API-Key header for write requests.</p>
            </section>

            <section id="errors" className="scroll-mt-24" aria-labelledby="errors-heading">
              <div className="mb-4"><p className="text-xs font-semibold tracking-[0.18em] text-primary uppercase">Troubleshooting</p><h2 id="errors-heading" className="mt-2 text-2xl font-semibold tracking-tight">Status codes you may see</h2></div>
              <div className="overflow-hidden rounded-xl border border-border/70 bg-card/45">
                {[ ["400", "Invalid JSON, missing data property, or wrong content type."], ["401", "Missing or incorrect X-API-Key on a write request."], ["404", "Workspace or record ID does not exist."], ["409", "The workspace already contains 100 records."], ["413", "Request body exceeds 8 KB."], ["429", "Rate limit reached; wait and retry."], ["503", "Write access is not configured on the server."], ["500", "The server could not complete the request; check its Redis configuration." ] ].map(([status, detail]) => <div key={status} className="grid gap-1 border-b border-border/60 px-4 py-3 last:border-0 sm:grid-cols-[4rem_minmax(0,1fr)] sm:gap-4"><span className="font-mono text-xs text-primary">{status}</span><p className="text-xs leading-5 text-muted-foreground">{detail}</p></div>)}
              </div>
            </section>

            <section id="agent-guide" className="scroll-mt-24" aria-labelledby="agent-heading">
              <div className="mb-4"><p className="text-xs font-semibold tracking-[0.18em] text-primary uppercase">Copy and build</p><h2 id="agent-heading" className="mt-2 text-2xl font-semibold tracking-tight">Give an AI coding agent the right context</h2><p className="mt-2 max-w-2xl text-sm leading-6 text-muted-foreground">Copy this guide and paste it into your coding agent. It includes the live API address, routes, payload shape, and guardrails against fake data and hardcoded secrets.</p></div>
              <CopyAgentGuide />
            </section>
          </div>

          <aside className="h-fit space-y-4 lg:sticky lg:top-24">
            <Card className="border-border/70 bg-card/50"><CardHeader><CardTitle className="flex items-center gap-2 text-sm"><CircleHelp aria-hidden="true" className="size-4 text-primary" />On this page</CardTitle></CardHeader><CardContent className="flex flex-col gap-1 pt-0">
              {[ ["start-here", "How it works"], ["endpoints", "Endpoints"], ["request-shape", "Request shape"], ["fetch-examples", "JavaScript CRUD"], ["authentication", "Write access"], ["cors", "CORS"], ["errors", "Status codes"], ["agent-guide", "Agent guide"] ].map(([href, label]) => <a key={href} href={`#${href}`} className="rounded-lg px-3 py-2 text-sm text-muted-foreground transition-colors hover:bg-muted/60 hover:text-foreground">{label}</a>)}
            </CardContent></Card>
            <Card className="border-border/70 bg-card/50"><CardContent className="p-5"><p className="text-xs font-semibold tracking-[0.15em] text-muted-foreground uppercase">Prefer to experiment?</p><h3 className="mt-2 text-base font-semibold">Send a real request</h3><p className="mt-2 text-xs leading-5 text-muted-foreground">Use the playground to test reads and writes against the live API.</p><Link href="/playground" className={buttonVariants({ variant: "outline", size: "sm", className: "mt-4 w-full rounded-full" })}>Open playground <ArrowRight data-icon="inline-end" /></Link></CardContent></Card>
          </aside>
        </div>
      </main>
    </>
  );
}
