import { ArrowRight, Brain, Clock3, Sparkles } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Field, FieldGroup, FieldLabel } from "@/components/ui/field";
import { Input } from "@/components/ui/input";
import { CATEGORY_OPTIONS, DIFFICULTY_OPTIONS, TIMER_SECONDS, type Difficulty, type QuizCategory } from "@/lib/meme-quiz";

interface MemeSetupPanelProps {
  playerName: string;
  category: QuizCategory;
  difficulty: Difficulty;
  canStart: boolean;
  loadingRecords: boolean;
  onPlayerNameChange: (value: string) => void;
  onCategoryChange: (value: QuizCategory) => void;
  onDifficultyChange: (value: Difficulty) => void;
  onStart: () => void;
}

export function MemeSetupPanel({
  playerName,
  category,
  difficulty,
  canStart,
  loadingRecords,
  onPlayerNameChange,
  onCategoryChange,
  onDifficultyChange,
  onStart,
}: MemeSetupPanelProps) {
  const trimmedName = playerName.trim();

  return (
    <Card className="overflow-hidden rounded-[1.75rem] border-[#31372d] bg-[#191d17] text-[#f5f6ed] shadow-[0_24px_80px_-48px_rgba(0,0,0,0.8)]">
      <CardHeader className="gap-3 px-5 pt-6 sm:px-7 sm:pt-7">
        <div className="flex items-center gap-2 text-[#d8fa62]">
          <span className="flex size-9 items-center justify-center rounded-xl bg-[#d8fa62]/10"><Brain aria-hidden="true" className="size-4" /></span>
          <span className="font-mono text-[11px] font-semibold tracking-[0.16em] uppercase">Nastav si kvíz</span>
        </div>
        <CardTitle className="text-2xl tracking-[-0.03em] sm:text-3xl">Připravený na internet?</CardTitle>
        <CardDescription className="max-w-xl text-sm leading-6 text-[#a9b09f]">Zvol si téma i tempo. Pět otázek rozhodne, jestli jsi meme nováček, nebo chodící internetový archiv.</CardDescription>
      </CardHeader>

      <CardContent className="flex flex-col gap-6 px-5 pb-6 sm:px-7 sm:pb-7">
        <FieldGroup>
          <Field>
            <FieldLabel htmlFor="meme-player-name" className="text-sm text-[#e6e9dd]">Tvoje přezdívka</FieldLabel>
            <Input
              id="meme-player-name"
              value={playerName}
              onChange={(event) => onPlayerNameChange(event.target.value.slice(0, 24))}
              maxLength={24}
              autoComplete="nickname"
              placeholder="Třeba PixelPanda"
              className="h-12 rounded-xl border-[#394137] bg-[#11140f] text-[#f5f6ed] placeholder:text-[#788071] focus-visible:ring-[#d8fa62]/40"
              aria-describedby="meme-name-hint"
            />
            <p id="meme-name-hint" className="text-xs text-[#858d7e]">Zadej přezdívku do 24 znaků. Použijeme ji jen pro žebříček a historii her.</p>
          </Field>
        </FieldGroup>

        <fieldset className="flex flex-col gap-3">
          <legend className="text-sm font-medium text-[#e6e9dd]">Kategorie</legend>
          <div className="grid grid-cols-2 gap-2 sm:grid-cols-4">
            {CATEGORY_OPTIONS.map((option) => {
              const selected = category === option.value;
              return (
                <label key={option.value} className="group cursor-pointer">
                  <input
                    className="peer sr-only"
                    type="radio"
                    name="meme-category"
                    value={option.value}
                    checked={selected}
                    onChange={() => onCategoryChange(option.value)}
                  />
                  <span className={`flex min-h-[88px] flex-col justify-between rounded-xl border p-3 transition-colors focus-within:ring-2 focus-within:ring-[#d8fa62] ${selected ? "border-[#d8fa62]/70 bg-[#d8fa62]/10" : "border-[#343a30] bg-[#141711] hover:border-[#59624f]"}`}>
                    <span className={`text-sm font-semibold ${selected ? "text-[#e6fb9c]" : "text-[#e7e9df]"}`}>{option.label}</span>
                    <span className="mt-2 text-[11px] leading-4 text-[#929a89]">{option.description}</span>
                  </span>
                </label>
              );
            })}
          </div>
        </fieldset>

        <fieldset className="flex flex-col gap-3">
          <legend className="text-sm font-medium text-[#e6e9dd]">Obtížnost</legend>
          <div className="grid grid-cols-3 gap-2">
            {DIFFICULTY_OPTIONS.map((option) => {
              const selected = difficulty === option.value;
              return (
                <label key={option.value} className="group cursor-pointer">
                  <input
                    className="peer sr-only"
                    type="radio"
                    name="meme-difficulty"
                    value={option.value}
                    checked={selected}
                    onChange={() => onDifficultyChange(option.value)}
                  />
                  <span className={`flex min-h-[72px] flex-col justify-center gap-1 rounded-xl border px-3 py-2 transition-colors ${selected ? "border-[#ff8068]/70 bg-[#ff8068]/10" : "border-[#343a30] bg-[#141711] hover:border-[#59624f]"}`}>
                    <span className={`text-sm font-bold ${selected ? "text-[#ffad9a]" : "text-[#e7e9df]"}`}>{option.label}</span>
                    <span className="text-[11px] text-[#929a89]">{option.description}</span>
                  </span>
                </label>
              );
            })}
          </div>
        </fieldset>

        <div className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-[#343a30] bg-[#141711] px-4 py-3">
          <div className="flex items-center gap-2 text-xs text-[#a9b09f]"><Clock3 aria-hidden="true" className="size-4 text-[#ff8068]" /> {TIMER_SECONDS[difficulty]} sekund na každou otázku</div>
          <div className="flex items-center gap-2 text-xs text-[#a9b09f]"><Sparkles aria-hidden="true" className="size-4 text-[#d8fa62]" /> 5 otázek · body za správné odpovědi</div>
        </div>

        <Button
          type="button"
          onClick={onStart}
          disabled={!trimmedName || !canStart}
          className="h-12 rounded-xl bg-[#d8fa62] text-sm font-bold text-[#171a12] hover:bg-[#e5ff91] disabled:opacity-50"
        >
          {loadingRecords ? "Načítám žebříček…" : canStart ? "Spustit kvíz" : "Nejprve načti žebříček"}
          <ArrowRight data-icon="inline-end" />
        </Button>
      </CardContent>
    </Card>
  );
}
