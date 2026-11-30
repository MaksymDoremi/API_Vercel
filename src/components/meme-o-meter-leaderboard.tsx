import { Crown, RefreshCw, Sparkles, Trophy } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Skeleton } from "@/components/ui/skeleton";
import { categoryLabel, type MemeQuizRecord } from "@/lib/meme-quiz";

interface MemeLeaderboardProps {
  records: MemeQuizRecord[];
  loading: boolean;
  refreshing: boolean;
  error?: string;
  activePlayerName: string;
  examplesAdding: boolean;
  onRefresh: () => void;
  onAddExamples: () => void;
}

const rankStyles = [
  "border-[#d8fa62]/35 bg-[#d8fa62]/10 text-[#e3fb92]",
  "border-[#c9d1c1]/25 bg-white/[0.04] text-[#d4d9cc]",
  "border-[#c78b63]/30 bg-[#c78b63]/10 text-[#e6b894]",
];

export function MemeLeaderboard({
  records,
  loading,
  refreshing,
  error,
  activePlayerName,
  examplesAdding,
  onRefresh,
  onAddExamples,
}: MemeLeaderboardProps) {
  const ranked = [...records].sort((left, right) => {
    const bestDifference = right.data.bestScore - left.data.bestScore;
    if (bestDifference !== 0) return bestDifference;
    const latestDifference = right.data.score - left.data.score;
    if (latestDifference !== 0) return latestDifference;
    return right.updatedAt.localeCompare(left.updatedAt);
  });
  const totalAttempts = records.reduce((sum, record) => sum + record.data.completedQuizzes, 0);

  return (
    <Card className="rounded-[1.75rem] border-[#31372d] bg-[#191d17] text-[#f5f6ed]">
      <CardHeader className="flex flex-row items-start justify-between gap-3 px-5 pt-5 sm:px-6 sm:pt-6">
        <div>
          <div className="mb-2 flex items-center gap-2 text-[#d8fa62]"><Trophy aria-hidden="true" className="size-4" /><span className="font-mono text-[10px] font-semibold tracking-[0.16em] uppercase">Sdílený žebříček</span></div>
          <CardTitle className="text-xl tracking-tight">Meme radar třídy</CardTitle>
          <p className="mt-1 text-xs text-[#929a89]">{records.length} {records.length === 1 ? "hráč" : "hráčů"} · {totalAttempts} {totalAttempts === 1 ? "odehraná hra" : "odehraných her"}</p>
        </div>
        <Button type="button" variant="outline" size="icon-sm" onClick={onRefresh} disabled={loading || refreshing} aria-label="Obnovit žebříček" className="shrink-0 rounded-full border-[#3a4235] bg-[#141711] text-[#c8d0bb] hover:bg-[#252b20] hover:text-white">
          <RefreshCw className={refreshing ? "animate-spin" : ""} />
        </Button>
      </CardHeader>

      <CardContent className="flex flex-col gap-4 px-5 pb-5 sm:px-6 sm:pb-6">
        {loading ? (
          <div className="flex flex-col gap-2" aria-label="Načítám žebříček">
            {Array.from({ length: 4 }, (_, index) => <Skeleton key={index} className="h-[66px] rounded-xl bg-[#252b20]" />)}
          </div>
        ) : error ? (
          <div role="alert" className="rounded-xl border border-[#ff8068]/25 bg-[#ff8068]/5 p-4 text-sm text-[#ffc9be]">
            <p className="font-semibold">Žebříček se nepodařilo načíst.</p>
            <p className="mt-1 text-xs leading-5 text-[#d9a59b]">{error}</p>
            <Button type="button" variant="outline" size="sm" onClick={onRefresh} className="mt-3 rounded-full border-[#ff8068]/30 bg-transparent text-[#ffd3ca] hover:bg-[#ff8068]/10">Zkusit znovu</Button>
          </div>
        ) : ranked.length === 0 ? (
          <div className="rounded-xl border border-dashed border-[#3d4637] bg-[#141711] px-4 py-7 text-center">
            <div className="mx-auto flex size-10 items-center justify-center rounded-xl bg-[#d8fa62]/10 text-[#d8fa62]"><Sparkles aria-hidden="true" className="size-5" /></div>
            <p className="mt-3 text-sm font-semibold">Žebříček čeká na první skóre</p>
            <p className="mt-1 text-xs leading-5 text-[#929a89]">Odehraj kvíz nebo přidej ukázkové profily tlačítkem níže.</p>
          </div>
        ) : (
          <ol className="flex flex-col gap-2" aria-label="Pořadí hráčů podle nejlepšího skóre">
            {ranked.map((record, index) => {
              const isCurrentPlayer = activePlayerName.trim().toLocaleLowerCase() === record.data.playerName.toLocaleLowerCase();
              const latest = record.data.history[0];
              return (
                <li key={record.id} aria-current={isCurrentPlayer ? "true" : undefined} className={`flex items-center gap-3 rounded-xl border px-3 py-3 ${isCurrentPlayer ? "border-[#d8fa62]/40 bg-[#d8fa62]/[0.07]" : "border-[#343a30] bg-[#141711]"}`}>
                  <span className={`flex size-8 shrink-0 items-center justify-center rounded-lg border font-mono text-xs font-bold ${rankStyles[index] ?? "border-[#343a30] bg-[#1b2018] text-[#929a89]"}`}>
                    {index === 0 ? <Crown aria-label="První místo" className="size-4" /> : String(index + 1).padStart(2, "0")}
                  </span>
                  <div className="min-w-0 flex-1">
                    <div className="flex min-w-0 items-center gap-2">
                      <p className="truncate text-sm font-semibold">{record.data.playerName}</p>
                      {isCurrentPlayer && <Badge variant="outline" className="border-[#d8fa62]/30 bg-[#d8fa62]/10 px-1.5 py-0 text-[9px] text-[#d8fa62]">TY</Badge>}
                    </div>
                    <p className="mt-1 truncate text-[11px] text-[#8f9787]">{latest ? `${categoryLabel(latest.category)} · ${record.data.completedQuizzes} her` : `${record.data.completedQuizzes} her`}</p>
                  </div>
                  <div className="shrink-0 text-right">
                    <p className="font-mono text-lg font-bold tabular-nums text-[#d8fa62]">{record.data.bestScore}<span className="text-xs text-[#818979">/5</span></p>
                    <p className="text-[10px] text-[#858d7e]">nejlepší</p>
                  </div>
                </li>
              );
            })}
          </ol>
        )}

        <div className="border-t border-[#343a30] pt-4">
          <Button type="button" variant="outline" onClick={onAddExamples} disabled={examplesAdding} className="h-auto min-h-10 w-full justify-center rounded-xl border-[#3b4434] bg-[#141711] px-3 py-2 text-xs font-medium text-[#cbd2c0] hover:border-[#d8fa62]/40 hover:bg-[#d8fa62]/5 hover:text-[#efffc0]">
            <Sparkles data-icon="inline-start" />
            {examplesAdding ? "Přidávám ukázkové hráče…" : "Přidat 5 ukázkových hráčů"}
          </Button>
          <p className="mt-2 text-center text-[10px] leading-4 text-[#747d6d]">Ukázkové profily se přidají až po kliknutí a nikdy se nevkládají automaticky.</p>
        </div>
      </CardContent>
    </Card>
  );
}
