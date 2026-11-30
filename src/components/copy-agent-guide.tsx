"use client";

import { useState } from "react";
import { Check, Copy, WandSparkles } from "lucide-react";
import { Button } from "@/components/ui/button";

function buildGuide(baseUrl: string): string {
  return `Build a small frontend that connects to the Connected World classroom API.

Live API base URL: ${baseUrl}

Available workspaces: Adéla (student-1), Ondra (student-2), Vojta (student-3), Vašek (student-4), Martin (student-5).

Endpoints:
- GET /api/workspaces — list workspaces, record counts, and update times.
- GET /api/workspaces/{workspace}/records — list live records in one workspace.
- GET /api/workspaces/{workspace}/records/{id} — read one record.
- POST /api/workspaces/{workspace}/records — create a record.
- PUT /api/workspaces/{workspace}/records/{id} — replace its data.
- DELETE /api/workspaces/{workspace}/records/{id} — permanently delete a record.

Write request shape: { "data": <any valid JSON value> }
The server returns { id, workspace, createdAt, updatedAt, data } for a record. Send POST, PUT, and DELETE with an X-API-Key header containing a classroom key entered by the user. GET requests do not need a key.

Implementation requirements:
- Fetch live records from the API; do not seed or hardcode sample records.
- Show loading, empty, error, and success states.
- Keep record data flexible; do not assume a fixed schema for data.
- Never commit or hardcode the classroom key. In a classroom browser demo, ask for it manually at runtime and keep it only in session storage after manual entry. This shared key is not production user authentication.
- Send JSON writes with Content-Type: application/json. The body limit is 8 KB; each workspace holds up to 100 records.
- Handle non-2xx responses using the JSON { error } message when available.

Use accessible labels, keyboard-operable controls, responsive layout, and a clear confirmation before deleting records.`;
}

export function CopyAgentGuide() {
  const [copied, setCopied] = useState(false);
  const [error, setError] = useState("");

  async function copyGuide() {
    try {
      await navigator.clipboard.writeText(buildGuide(window.location.origin));
      setCopied(true);
      setError("");
      window.setTimeout(() => setCopied(false), 2000);
    } catch {
      setError("Copy is unavailable in this browser. Select the guide text and copy it manually.");
    }
  }

  return (
    <div className="overflow-hidden rounded-2xl border border-border/70 bg-card/55">
      <div className="flex flex-wrap items-center justify-between gap-4 border-b border-border/60 px-5 py-4">
        <div className="flex items-center gap-3"><div className="flex size-9 items-center justify-center rounded-xl bg-primary/10 text-primary"><WandSparkles aria-hidden="true" className="size-4" /></div><div><p className="text-sm font-semibold">Connected World integration brief</p><p className="mt-1 text-xs text-muted-foreground">Ready to paste into an AI coding agent</p></div></div>
        <Button onClick={() => void copyGuide()} className="rounded-full"><span className="sr-only">{copied ? "Copied" : "Copy integration guide"}</span>{copied ? <Check data-icon="inline-start" /> : <Copy data-icon="inline-start" />}{copied ? "Copied" : "Copy guide"}</Button>
      </div>
      <div className="p-5">
        <pre className="max-h-96 overflow-auto whitespace-pre-wrap rounded-xl border border-border/60 bg-[#070b12] p-4 font-mono text-[11px] leading-5 text-foreground/75"><code>{buildGuide("https://your-deployment-domain")}</code></pre>
        {error && <p role="alert" className="mt-3 text-sm text-rose-300">{error}</p>}
        <p className="mt-3 text-xs leading-5 text-muted-foreground">The copied version uses this deployment&apos;s current origin automatically.</p>
      </div>
    </div>
  );
}
