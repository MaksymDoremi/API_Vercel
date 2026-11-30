import { useState } from "react";
import { Braces, ChevronDown, Pencil, Trash2 } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardFooter, CardHeader } from "@/components/ui/card";
import { formatFieldLabel, formatTimestamp } from "@/lib/formatters";
import type { JsonValue, RecordDto, WorkspaceConfig } from "@/lib/types";

function isObjectValue(value: JsonValue): value is { [key: string]: JsonValue } {
  return typeof value === "object" && value !== null && !Array.isArray(value);
}

function PrimaryTitle({ data }: { data: JsonValue }): string | null {
  if (!isObjectValue(data)) return null;
  const titleKey = Object.keys(data).find((key) => ["name", "title", "label"].includes(key.toLowerCase()));
  if (!titleKey) return null;
  const value = data[titleKey];
  return typeof value === "string" || typeof value === "number" ? String(value) : null;
}

function ValueView({ value, depth = 0 }: { value: JsonValue; depth?: number }) {
  if (depth > 6) {
    return <pre className="max-w-full overflow-x-auto whitespace-pre-wrap break-words font-mono text-xs text-muted-foreground">{JSON.stringify(value)}</pre>;
  }

  if (value === null) return <Badge variant="outline" className="font-normal text-muted-foreground">null</Badge>;
  if (typeof value === "boolean") {
    return <Badge variant={value ? "secondary" : "outline"} className={value ? "border-primary/20 bg-primary/10 text-primary" : "text-muted-foreground"}>{value ? "True" : "False"}</Badge>;
  }
  if (typeof value === "number") {
    return <span className="font-mono text-sm font-semibold tabular-nums text-foreground">{new Intl.NumberFormat("en", { maximumFractionDigits: 4 }).format(value)}</span>;
  }
  if (typeof value === "string") {
    return <p className="whitespace-pre-wrap break-words text-sm leading-6 text-foreground/85">{value || <span className="text-muted-foreground">Empty string</span>}</p>;
  }

  if (Array.isArray(value)) {
    if (value.length === 0) return <span className="text-sm text-muted-foreground">No items</span>;
    const isTagList = value.every((item) => ["string", "number", "boolean"].includes(typeof item) || item === null);
    if (isTagList) {
      return (
        <div className="flex flex-wrap gap-2">
          {value.map((item, index) => <Badge key={`${index}-${String(item)}`} variant="secondary" className="max-w-full break-words font-normal">{item === null ? "null" : String(item)}</Badge>)}
        </div>
      );
    }
    return (
      <ul className="flex flex-col gap-2">
        {value.map((item, index) => <li key={index} className="rounded-lg border border-border/60 bg-background/35 p-3"><ValueView value={item} depth={depth + 1} /></li>)}
      </ul>
    );
  }

  const entries = Object.entries(value);
  return (
    <details className="group/nested rounded-xl border border-border/60 bg-background/35">
      <summary className="flex cursor-pointer list-none items-center justify-between gap-3 px-3 py-2.5 text-xs text-muted-foreground marker:hidden [&::-webkit-details-marker]:hidden">
        <span>{entries.length} {entries.length === 1 ? "field" : "fields"} · nested object</span>
        <ChevronDown aria-hidden="true" className="size-3.5 transition-transform group-open/nested:rotate-180" />
      </summary>
      <div className="flex flex-col gap-3 border-t border-border/60 px-3 py-3">
        {entries.length === 0 ? <span className="text-sm text-muted-foreground">Empty object</span> : entries.map(([key, child]) => (
          <div key={key} className="grid gap-1.5 sm:grid-cols-[minmax(6rem,0.42fr)_minmax(0,1fr)] sm:gap-4">
            <span className="break-words text-xs font-medium text-muted-foreground">{formatFieldLabel(key)}</span>
            <ValueView value={child} depth={depth + 1} />
          </div>
        ))}
      </div>
    </details>
  );
}

export function RecordCard({
  record,
  workspace,
  onEdit,
  onDelete,
}: {
  record: RecordDto;
  workspace: WorkspaceConfig;
  onEdit: (record: RecordDto) => void;
  onDelete: (record: RecordDto) => void;
}) {
  const [jsonOpen, setJsonOpen] = useState(false);
  const mainTitle = PrimaryTitle({ data: record.data });
  const attributes = isObjectValue(record.data)
    ? Object.entries(record.data).filter(([key]) => !["name", "title", "label"].includes(key.toLowerCase()))
    : [["value", record.data] as [string, JsonValue]];

  return (
    <Card className="overflow-hidden border-border/70 bg-card/70 transition-colors hover:border-[var(--workspace-line)]" style={{ "--workspace-accent": workspace.accent, "--workspace-line": workspace.accentLine } as React.CSSProperties}>
      <CardHeader className="flex flex-row items-start justify-between gap-4 px-5 pt-5">
        <div className="min-w-0">
          <div className="mb-2 inline-flex items-center gap-2 text-[11px] font-medium tracking-[0.12em] text-muted-foreground uppercase">
            <span className="size-1.5 rounded-full" style={{ background: "var(--workspace-accent)" }} /> Record
          </div>
          <h3 className="max-w-full truncate text-lg font-semibold tracking-tight" title={mainTitle ?? record.id}>{mainTitle || `Record ${record.id.slice(0, 8)}`}</h3>
          <p className="mt-1 truncate font-mono text-[11px] text-muted-foreground">{record.id}</p>
        </div>
        <div className="flex shrink-0 items-center gap-1">
          <Button variant="ghost" size="icon-sm" aria-label={`Edit ${mainTitle || "record"}`} onClick={() => onEdit(record)}><Pencil /></Button>
          <Button variant="ghost" size="icon-sm" aria-label={`Delete ${mainTitle || "record"}`} className="text-muted-foreground hover:text-destructive" onClick={() => onDelete(record)}><Trash2 /></Button>
        </div>
      </CardHeader>

      <CardContent className="flex flex-col gap-4 px-5 pb-5 pt-3">
        {attributes.length === 0 ? <p className="text-sm text-muted-foreground">This record has no additional fields.</p> : attributes.map(([key, value]) => (
          <div key={key} className="grid gap-2 border-t border-border/50 pt-3 sm:grid-cols-[minmax(6rem,0.38fr)_minmax(0,1fr)] sm:gap-4">
            <span className="break-words text-xs font-medium text-muted-foreground">{formatFieldLabel(key)}</span>
            <ValueView value={value} />
          </div>
        ))}

        <details open={jsonOpen} onToggle={(event) => setJsonOpen(event.currentTarget.open)} className="overflow-hidden rounded-xl border border-border/60 bg-background/40">
          <summary className="flex cursor-pointer list-none items-center gap-2 px-3 py-2.5 text-xs font-medium text-muted-foreground marker:hidden hover:text-foreground [&::-webkit-details-marker]:hidden">
            <Braces aria-hidden="true" className="size-3.5 text-primary" /> Raw JSON
            <ChevronDown aria-hidden="true" className="ml-auto size-3.5 transition-transform open:rotate-180" />
          </summary>
          <pre className="max-h-64 overflow-auto border-t border-border/60 p-3 font-mono text-[11px] leading-5 text-primary/90">{JSON.stringify(record, null, 2)}</pre>
        </details>
      </CardContent>
      <CardFooter className="justify-between border-t border-border/50 bg-background/25 px-5 py-3 text-[11px] text-muted-foreground">
        <span>Updated {formatTimestamp(record.updatedAt)}</span>
        <Badge variant="outline" className="border-border/70 font-mono text-[10px]">JSON</Badge>
      </CardFooter>
    </Card>
  );
}
