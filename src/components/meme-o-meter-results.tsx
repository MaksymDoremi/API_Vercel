import { Check, Clock3, RotateCcw, Save, Sparkles, X } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { categoryLabel, difficultyLabel, type Difficulty, type QuizAttempt, type QuizCategory, type QuizQuestion } from "@/lib/meme-quiz";

type SaveStatus = "pending" | "saving" | "saved" | "error";

interface MemeResultsPanelProps {
  playerName: string;
  category: QuizCategory;
  difficulty: Difficulty;
  questions: QuizQuestion[];
  selectedAnswers: Array<number | null>;
  score: number;
  attempt: QuizAttempt;
  saveStatus: SaveStatus;
  saveMessage: string;
  onReplay: () => void;
  onSave: () => void;
}

function resultHeadline(score: number): string {
  if (score === 5) return "Meme legenda. Bez debat.";
  if (score >= 4) return "Internet tě jen tak nepřechytračí.";
  if (score >= 2) return "Máš dobrý základ. Ještě pár scrollů.";
  return "Nový internetový rabbit hole čeká.";
}

export function MemeResultsPanel({
  playerName,
  category,
  difficulty,
  questions,
  selectedAnswers,
  score,
  attempt,
  saveStatus,
  saveMessage,
  onReplay,
  onSave,
}: MemeResultsPanelProps) {
  const saved = saveStatus === "saved";
  const busy = saveStatus === "saving";

  return (
    <div className="flex flex-col gap-4">
      <Card className="overflow-hidden rounded-[1.75rem] border-[#31372d] bg-[#191d17] text-[#f5f6ed]">
        <CardContent className="grid gap-6 p-5 sm:grid-cols-[1fr_auto] sm:items-center sm:p-7">
          <div>
            <div className="mb-3 flex items-center gap-2 text-[#d8fa62]"><Sparkles aria-hidden="true" className="size-4" /><span className="font-mono text-[10px] font-semibold tracking-[0.16em] uppercase">Kvíz dokončen</span></div>
            <p className="text-sm text-[#a9b09f]">Skvělá jízda, {playerName}.</p>
            <h2 className="mt-1 text-2xl font-semibold tracking-[-0.035em] sm:text-3xl">{resultHeadline(score)}</h2>
            <div className="mt-4 flex flex-wrap gap-2">
              <Badge variant="outline" className="border-[#46513d] bg-[#11140f] text-[#d8fa62]">{categoryLabel(category)}</Badge>
              <Badge variant="outline" className="border-[#46513d] bg-[#11140f] text-[#c2c9b9]">{difficultyLabel(difficulty)}</Badge>
              <Badge variant="outline" className="border-[#46513d] bg-[#11140f] text-[#c2c9b9]">{attempt.total} otázek</Badge>
            </div>
          </div>
          <div className="flex items-center gap-4 rounded-2xl border border-[#d8fa62]/20 bg-[#d8fa62]/[0.06] p-4 sm:min-w-44 sm:flex-col sm:gap-1 sm:text-center">
            <span className="font-mono text-5xl font-black tracking-[-0.08em] text-[#d8fa62] tabular-nums">{score}<span className="text-2xl text-[#929a89]">/5</span></span>
            <span className="text-xs text-[#a9b09f]">správných odpovědí</span>
          </div>
        </CardContent>
      </Card>

      <Card className="rounded-[1.75rem] border-[#31372d] bg-[#191d17] text-[#f5f6ed]">
        <CardHeader className="px-5 pt-5 sm:px-6 sm:pt-6">
          <CardTitle className="text-lg">Jak to dopadlo?</CardTitle>
        </CardHeader>
        <CardContent className="flex flex-col gap-2 px-5 pb-5 sm:px-6 sm:pb-6">
          {questions.map((question, index) => {
            const selected = selectedAnswers[index];
            const wasCorrect = selected === question.correctIndex;
            return (
              <div key={question.id} className="flex items-start gap-3 rounded-xl border border-[#343a30] bg-[#141711] p-3">
                <span className={`mt-0.5 flex size-7 shrink-0 items-center justify-center rounded-lg ${wasCorrect ? "bg-[#d8fa62]/10 text-[#d8fa62]" : "bg-[#ff8068]/10 text-[#ff9b88]"}`}>
                  {wasCorrect ? <Check aria-label="Správně" className="size-4" /> : selected === null || selected === undefined ? <Clock3 aria-label="Čas vypršel" className="size-4" /> : <X aria-label="Špatně" className="size-4" />}
                </span>
                <div className="min-w-0 flex-1">
                  <p className="text-sm font-medium leading-5">{question.prompt}</p>
                  <p className="mt-1 text-xs leading-5 text-[#a4ac99]">
                    {selected === null || selected === undefined ? "Tvoje odpověď: čas vypršel" : `Tvoje odpověď: ${question.answers[selected]}`}
                  </p>
                  {!wasCorrect && <p className="mt-1 text-xs leading-5 text-[#d8fa62]">Správně: {question.answers[question.correctIndex]}</p>}
                </div>
              </div>
            );
          })}
        </CardContent>
      </Card>

      <div className="rounded-2xl border border-[#343a30] bg-[#191d17] p-4 sm:p-5">
        <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
          <div role="status" aria-live="polite">
            <p className={`text-sm font-semibold ${saved ? "text-[#d8fa62]" : saveStatus === "error" ? "text-[#ff9b88]" : "text-[#e7e9df]"}`}>
              {saved ? "Výsledek je uložený v žebříčku." : busy ? "Ukládám výsledek…" : saveStatus === "error" ? "Výsledek se nepodařilo uložit." : "Výsledek čeká na uložení do žebříčku."}
            </p>
            {saveMessage && <p className="mt-1 text-xs leading-5 text-[#929a89]">{saveMessage}</p>}
          </div>
          <div className="flex flex-wrap gap-2">
            {!saved && (
              <Button type="button" variant="outline" onClick={onSave} disabled={busy} className="rounded-xl border-[#46513d] bg-[#141711] text-[#d8fa62] hover:bg-[#d8fa62]/10">
                {busy ? <Clock3 data-icon="inline-start" className="animate-pulse" /> : <Save data-icon="inline-start" />}
                {saveStatus === "error" ? "Zkusit uložit znovu" : "Uložit výsledek"}
              </Button>
            )}
            <Button type="button" onClick={onReplay} className="rounded-xl bg-[#d8fa62] text-[#171a12] hover:bg-[#e5ff91]">
              Hrát znovu <RotateCcw data-icon="inline-end" />
            </Button>
          </div>
        </div>
      </div>
    </div>
  );
}
