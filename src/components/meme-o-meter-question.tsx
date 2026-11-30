import { Check, Clock3, X } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { categoryLabel, difficultyLabel, type Difficulty, type QuizCategory, type QuizQuestion } from "@/lib/meme-quiz";

interface MemeQuestionPanelProps {
  question: QuizQuestion;
  category: QuizCategory;
  difficulty: Difficulty;
  questionIndex: number;
  totalQuestions: number;
  remainingTime: number;
  timeLimit: number;
  feedback: "correct" | "wrong" | "timeout" | null;
  onAnswer: (index: number) => void;
}

export function MemeQuestionPanel({
  question,
  category,
  difficulty,
  questionIndex,
  totalQuestions,
  remainingTime,
  timeLimit,
  feedback,
  onAnswer,
}: MemeQuestionPanelProps) {
  const progress = Math.max(0, Math.min(100, (remainingTime / timeLimit) * 100));
  const correct = feedback === "correct";
  const wrong = feedback === "wrong";
  const timedOut = feedback === "timeout";

  return (
    <Card className="overflow-hidden rounded-[1.75rem] border-[#31372d] bg-[#191d17] text-[#f5f6ed] shadow-[0_24px_80px_-48px_rgba(0,0,0,0.8)]">
      <CardContent className="flex flex-col gap-6 p-5 sm:p-7">
        <div className="flex flex-wrap items-center justify-between gap-4">
          <div className="flex flex-wrap items-center gap-2">
            <Badge variant="outline" className="border-[#4a5441] bg-[#11140f] text-[#d8fa62]">{categoryLabel(category)}</Badge>
            <Badge variant="outline" className="border-[#4a5441] bg-[#11140f] text-[#c0c7b7]">{difficultyLabel(difficulty)}</Badge>
          </div>
          <div className="flex items-center gap-2" aria-label={`Zbývá ${remainingTime} sekund`}>
            <span aria-hidden="true" className="relative flex size-11 items-center justify-center rounded-full p-[3px]" style={{ background: `conic-gradient(#ff8068 ${progress}%, #394137 ${progress}%)` }}>
              <span className="flex size-full items-center justify-center rounded-full bg-[#191d17] font-mono text-sm font-bold tabular-nums">{remainingTime}</span>
            </span>
            <span className="hidden text-xs text-[#9da493] sm:inline">sekund</span>
            <Clock3 aria-hidden="true" className="size-4 text-[#ff8068] sm:hidden" />
          </div>
        </div>

        <div>
          <div className="mb-3 flex items-center justify-between text-xs font-mono text-[#929a89]">
            <span>OTÁZKA {questionIndex + 1} / {totalQuestions}</span>
            <span>{Math.round(((questionIndex + 1) / totalQuestions) * 100)} %</span>
          </div>
          <div className="grid grid-cols-5 gap-1.5" aria-label={`Postup: otázka ${questionIndex + 1} z ${totalQuestions}`}>
            {Array.from({ length: totalQuestions }, (_, index) => (
              <span key={index} className={`h-1.5 rounded-full ${index <= questionIndex ? "bg-[#d8fa62]" : "bg-[#394137]"}`} />
            ))}
          </div>
        </div>

        <div className="min-h-28">
          <p className="mb-3 text-xs font-medium tracking-[0.16em] text-[#ffad9a] uppercase">{question.category}</p>
          <h2 className="max-w-2xl text-2xl font-semibold leading-tight tracking-[-0.035em] sm:text-3xl">{question.prompt}</h2>
        </div>

        <div className="grid gap-2 sm:grid-cols-2" role="group" aria-label="Možnosti odpovědi">
          {question.answers.map((answer, index) => {
            const isCorrectAnswer = index === question.correctIndex;
            const answerClass = feedback
              ? isCorrectAnswer
                ? "border-[#b6e65c]/70 bg-[#d8fa62]/10 text-[#efffc0]"
                : "border-[#343a30] bg-[#141711] text-[#858d7e]"
              : "border-[#343a30] bg-[#141711] text-[#e9ece2] hover:border-[#d8fa62]/60 hover:bg-[#d8fa62]/5";

            return (
              <Button
                key={`${question.id}-${answer}`}
                type="button"
                variant="outline"
                onClick={() => onAnswer(index)}
                disabled={feedback !== null}
                className={`h-auto min-h-[68px] justify-start rounded-xl px-4 py-3 text-left text-sm leading-5 whitespace-normal transition-colors ${answerClass}`}
              >
                <span className="mr-3 inline-flex size-7 shrink-0 items-center justify-center rounded-lg bg-white/5 font-mono text-xs text-[#aeb5a4]">{String.fromCharCode(65 + index)}</span>
                <span className="flex-1">{answer}</span>
                {feedback && isCorrectAnswer && <Check aria-hidden="true" className="ml-2 size-4 shrink-0 text-[#d8fa62]" />}
                {feedback === "wrong" && !isCorrectAnswer && <X aria-hidden="true" className="ml-2 size-4 shrink-0 text-[#ff8068]" />}
              </Button>
            );
          })}
        </div>

        <div className="min-h-12" aria-live="polite" role="status">
          {feedback && (
            <div className={`flex items-start gap-3 rounded-xl border px-4 py-3 text-sm ${correct ? "border-[#b6e65c]/30 bg-[#d8fa62]/8 text-[#e8f8bf]" : "border-[#ff8068]/30 bg-[#ff8068]/8 text-[#ffd3ca]"}`}>
              {correct ? <Check aria-hidden="true" className="mt-0.5 size-4 shrink-0" /> : <X aria-hidden="true" className="mt-0.5 size-4 shrink-0" />}
              <p><strong className="font-semibold">{correct ? "Správně!" : timedOut ? "Čas vypršel." : wrong ? "Tentokrát ne." : ""}</strong> {question.explanation}</p>
            </div>
          )}
        </div>
      </CardContent>
    </Card>
  );
}
