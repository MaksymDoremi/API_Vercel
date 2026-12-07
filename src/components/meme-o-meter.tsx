"use client";

import { useCallback, useEffect, useMemo, useRef, useState, type FormEvent } from "react";
import Link from "next/link";
import useSWR from "swr";
import { ArrowLeft, ArrowUpRight, KeyRound, Radio, ShieldCheck, Sparkles } from "lucide-react";
import { AppHeader } from "@/components/app-header";
import { MemeLeaderboard } from "@/components/meme-o-meter-leaderboard";
import { MemeQuestionPanel } from "@/components/meme-o-meter-question";
import { MemeResultsPanel } from "@/components/meme-o-meter-results";
import { MemeSetupPanel } from "@/components/meme-o-meter-setup";
import { Button, buttonVariants } from "@/components/ui/button";
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Field, FieldGroup, FieldLabel } from "@/components/ui/field";
import { Input } from "@/components/ui/input";
import {
  API_BASE_URL,
  ATTEMPT_HISTORY_LIMIT,
  CATEGORY_OPTIONS,
  QUIZ_LENGTH,
  QUIZ_QUESTIONS,
  TIMER_SECONDS,
  WORKSPACE_ID,
  makeSampleProfiles,
  type Difficulty,
  type MemeQuizData,
  type MemeQuizRecord,
  type QuizAttempt,
  type QuizCategory,
  type QuizQuestion,
} from "@/lib/meme-quiz";

type QuizScreen = "setup" | "playing" | "result";
type SaveStatus = "pending" | "saving" | "saved" | "error";
type CompletedRun = { playerName: string; attempt: QuizAttempt };
type PendingWrite = { kind: "attempt"; run: CompletedRun } | { kind: "samples" };
type QuizRun = {
  playerName: string;
  category: QuizCategory;
  difficulty: Difficulty;
  questions: QuizQuestion[];
};

type ApiErrorBody = { error?: string; success?: boolean };
const RECORDS_URL = `${API_BASE_URL}/api/workspaces/${WORKSPACE_ID}/records`;
const CATEGORIES: QuizCategory[] = ["Classic", "TikTok", "Internet lore"];
const DIFFICULTIES: Difficulty[] = ["Easy", "Medium", "Hard"];

function isObject(value: unknown): value is Record<string, unknown> {
  return typeof value === "object" && value !== null && !Array.isArray(value);
}

function normalizeAttempt(value: unknown): QuizAttempt | null {
  if (!isObject(value)) return null;
  const { date, score, total, category, difficulty } = value;
  if (
    typeof date !== "string" || Number.isNaN(Date.parse(date)) ||
    typeof score !== "number" || !Number.isInteger(score) || score < 0 || score > QUIZ_LENGTH ||
    typeof total !== "number" || total !== QUIZ_LENGTH ||
    typeof category !== "string" || !(CATEGORY_OPTIONS.some((option) => option.value === category)) ||
    typeof difficulty !== "string" || !DIFFICULTIES.includes(difficulty as Difficulty)
  ) return null;
  return { date, score, total, category: category as QuizCategory, difficulty: difficulty as Difficulty };
}

function normalizeRecord(value: unknown): MemeQuizRecord | null {
  if (!isObject(value) || typeof value.id !== "string" || value.workspace !== WORKSPACE_ID || typeof value.createdAt !== "string" || typeof value.updatedAt !== "string" || !isObject(value.data)) return null;
  const data = value.data;
  if (typeof data.playerName !== "string" || data.playerName.trim().length === 0) return null;
  const history = Array.isArray(data.history)
    ? data.history.map(normalizeAttempt).filter((attempt): attempt is QuizAttempt => attempt !== null).slice(0, ATTEMPT_HISTORY_LIMIT)
    : [];
  const score = typeof data.score === "number" && Number.isInteger(data.score) ? Math.max(0, Math.min(QUIZ_LENGTH, data.score)) : history[0]?.score ?? 0;
  const bestScore = typeof data.bestScore === "number" && Number.isInteger(data.bestScore) ? Math.max(score, Math.max(0, Math.min(QUIZ_LENGTH, data.bestScore))) : Math.max(score, ...history.map((attempt) => attempt.score));
  const completedQuizzes = typeof data.completedQuizzes === "number" && Number.isInteger(data.completedQuizzes) && data.completedQuizzes >= 0 ? data.completedQuizzes : history.length;
  const normalizedData: MemeQuizData = {
    playerName: data.playerName.trim().slice(0, 24),
    score,
    completedQuizzes,
    bestScore,
    history,
  };
  return {
    id: value.id,
    workspace: WORKSPACE_ID,
    createdAt: value.createdAt,
    updatedAt: value.updatedAt,
    data: normalizedData,
  };
}

async function fetchStudentRecords(): Promise<MemeQuizRecord[]> {
  const response = await fetch(RECORDS_URL, { cache: "no-store", headers: { Accept: "application/json" } });
  const payload: unknown = await response.json().catch(() => null);
  if (!response.ok) {
    const message = isObject(payload) && typeof payload.error === "string" ? payload.error : `Požadavek skončil stavem ${response.status}.`;
    throw new Error(message);
  }
  if (!Array.isArray(payload)) throw new Error("API vrátilo neplatný seznam hráčů.");
  return payload.map(normalizeRecord).filter((record): record is MemeQuizRecord => record !== null);
}

function shuffle<T>(items: T[]): T[] {
  const result = [...items];
  for (let index = result.length - 1; index > 0; index -= 1) {
    const target = Math.floor(Math.random() * (index + 1));
    [result[index], result[target]] = [result[target], result[index]];
  }
  return result;
}

function makeRound(category: QuizCategory): QuizQuestion[] {
  let selected: QuizQuestion[];
  if (category === "Mixed") {
    const firstFromEachCategory = CATEGORIES.map((item) => shuffle(QUIZ_QUESTIONS.filter((question) => question.category === item))[0]);
    const firstIds = new Set(firstFromEachCategory.map((question) => question.id));
    const rest = shuffle(QUIZ_QUESTIONS.filter((question) => !firstIds.has(question.id))).slice(0, QUIZ_LENGTH - firstFromEachCategory.length);
    selected = [...firstFromEachCategory, ...rest];
  } else {
    selected = shuffle(QUIZ_QUESTIONS.filter((question) => question.category === category)).slice(0, QUIZ_LENGTH);
  }

  return shuffle(selected).map((question) => {
    const answers = shuffle(question.answers.map((text, index) => ({ text, correct: index === question.correctIndex })));
    return {
      ...question,
      answers: answers.map((answer) => answer.text),
      correctIndex: answers.findIndex((answer) => answer.correct),
    };
  });
}

async function readApiMessage(response: Response): Promise<ApiErrorBody> {
  return (await response.json().catch(() => ({}))) as ApiErrorBody;
}

export function MemeOMeter() {
  const { data: records, error: loadError, isLoading, isValidating, mutate } = useSWR<MemeQuizRecord[]>(RECORDS_URL, fetchStudentRecords, {
    refreshInterval: 0,
    revalidateOnFocus: false,
    revalidateOnReconnect: false,
  });
  const [screen, setScreen] = useState<QuizScreen>("setup");
  const [playerName, setPlayerName] = useState("");
  const [category, setCategory] = useState<QuizCategory>("Mixed");
  const [difficulty, setDifficulty] = useState<Difficulty>("Medium");
  const [activeRun, setActiveRun] = useState<QuizRun | null>(null);
  const [questionIndex, setQuestionIndex] = useState(0);
  const [score, setScore] = useState(0);
  const [remainingTime, setRemainingTime] = useState(TIMER_SECONDS.Medium);
  const [feedback, setFeedback] = useState<"correct" | "wrong" | "timeout" | null>(null);
  const [selectedAnswers, setSelectedAnswers] = useState<Array<number | null>>([]);
  const [completedRun, setCompletedRun] = useState<CompletedRun | null>(null);
  const [saveStatus, setSaveStatus] = useState<SaveStatus>("pending");
  const [saveMessage, setSaveMessage] = useState("");
  const [notice, setNotice] = useState<{ kind: "success" | "error"; text: string } | null>(null);
  const [pendingWrite, setPendingWrite] = useState<PendingWrite | null>(null);
  const [keyDialogOpen, setKeyDialogOpen] = useState(false);
  const [keyInput, setKeyInput] = useState("");
  const [keyError, setKeyError] = useState("");
  const [writeBusy, setWriteBusy] = useState(false);
  const classroomKey = useRef<string | null>(null);
  const writeLock = useRef(false);
  const answerLock = useRef(false);
  const transitionTimer = useRef<number | null>(null);

  useEffect(() => {
    return () => {
      if (transitionTimer.current !== null) window.clearTimeout(transitionTimer.current);
    };
  }, []);

  const executeWrite = useCallback(async (write: PendingWrite, key: string) => {
    if (writeLock.current) return;
    writeLock.current = true;
    setWriteBusy(true);
    setNotice(null);
    if (write.kind === "attempt") {
      setSaveStatus("saving");
      setSaveMessage("Odesílám skóre do sdíleného API.");
    }

    try {
      const latestRecords = await fetchStudentRecords();
      if (write.kind === "attempt") {
        const normalizedName = write.run.playerName.trim().toLocaleLowerCase();
        const existing = latestRecords.find((record) => record.data.playerName.toLocaleLowerCase() === normalizedName);
        const previous = existing?.data;
        const history = [write.run.attempt, ...(previous?.history ?? [])].slice(0, ATTEMPT_HISTORY_LIMIT);
        const nextData: MemeQuizData = {
          playerName: write.run.playerName.trim().slice(0, 24),
          score: write.run.attempt.score,
          completedQuizzes: (previous?.completedQuizzes ?? 0) + 1,
          bestScore: Math.max(previous?.bestScore ?? 0, write.run.attempt.score),
          history,
        };
        const response = await fetch(existing ? `${RECORDS_URL}/${encodeURIComponent(existing.id)}` : RECORDS_URL, {
          method: existing ? "PUT" : "POST",
          headers: { "Content-Type": "application/json", "X-API-Key": key },
          body: JSON.stringify({ data: nextData }),
          cache: "no-store",
        });
        const payload = await readApiMessage(response);
        if (response.status === 401) {
          classroomKey.current = null;
          setPendingWrite(write);
          setKeyInput("");
          setKeyError("Klíč nebyl přijat. Zkontroluj ho a zkus to znovu.");
          setKeyDialogOpen(true);
          setSaveStatus("pending");
          setSaveMessage("Výsledek zůstává připravený k uložení.");
          return;
        }
        if (!response.ok) throw new Error(payload.error ?? `Uložení skončilo stavem ${response.status}.`);
        setCompletedRun(write.run);
        setPendingWrite(null);
        setSaveStatus("saved");
        setSaveMessage(`Nejlepší skóre: ${nextData.bestScore}/5 · odehráno her: ${nextData.completedQuizzes}.`);
        void mutate();
        return;
      }

      const sampleProfiles = makeSampleProfiles();
      const existingNames = new Set(latestRecords.map((record) => record.data.playerName.toLocaleLowerCase()));
      let added = 0;
      let skipped = 0;
      for (const profile of sampleProfiles) {
        const name = profile.data.playerName.toLocaleLowerCase();
        if (existingNames.has(name)) {
          skipped += 1;
          continue;
        }
        const response = await fetch(RECORDS_URL, {
          method: "POST",
          headers: { "Content-Type": "application/json", "X-API-Key": key },
          body: JSON.stringify({ data: profile.data }),
          cache: "no-store",
        });
        const payload = await readApiMessage(response);
        if (response.status === 401) {
          classroomKey.current = null;
          setPendingWrite(write);
          setKeyInput("");
          setKeyError("Klíč nebyl přijat. Zkontroluj ho a zkus to znovu.");
          setKeyDialogOpen(true);
          return;
        }
        if (!response.ok) throw new Error(payload.error ?? `Přidání ukázkového profilu skončilo stavem ${response.status}.`);
        existingNames.add(name);
        added += 1;
      }
      setPendingWrite(null);
      setNotice({
        kind: "success",
        text: added > 0 ? `Přidáno ${added} ukázkových hráčů${skipped ? `, ${skipped} existujících přeskočeno` : ""}.` : "Všech pět ukázkových profilů už v žebříčku je.",
      });
      void mutate();
    } catch (error) {
      const message = error instanceof Error ? error.message : "Požadavek se nepodařilo dokončit.";
      if (write.kind === "attempt") {
        setSaveStatus("error");
        setSaveMessage(message);
      } else {
        setNotice({ kind: "error", text: message });
        void mutate();
      }
    } finally {
      writeLock.current = false;
      setWriteBusy(false);
    }
  }, [mutate]);

  const requestWrite = useCallback((write: PendingWrite) => {
    setPendingWrite(write);
    setNotice(null);
    const savedKey = classroomKey.current;
    if (savedKey) {
      void executeWrite(write, savedKey);
      return;
    }
    setKeyInput("");
    setKeyError("");
    setKeyDialogOpen(true);
  }, [executeWrite]);

  const handleAnswer = useCallback((selectedIndex: number) => {
    if (!activeRun || answerLock.current || screen !== "playing") return;
    const question = activeRun.questions[questionIndex];
    if (!question) return;

    answerLock.current = true;
    const isCorrect = selectedIndex === question.correctIndex;
    const isTimeout = selectedIndex < 0;
    const nextScore = score + (isCorrect ? 1 : 0);
    setScore(nextScore);
    setSelectedAnswers((current) => {
      const next = [...current];
      next[questionIndex] = isTimeout ? null : selectedIndex;
      return next;
    });
    setFeedback(isTimeout ? "timeout" : isCorrect ? "correct" : "wrong");

    transitionTimer.current = window.setTimeout(() => {
      if (questionIndex + 1 >= activeRun.questions.length) {
        const run: CompletedRun = {
          playerName: activeRun.playerName,
          attempt: {
            date: new Date().toISOString(),
            score: nextScore,
            total: activeRun.questions.length,
            category: activeRun.category,
            difficulty: activeRun.difficulty,
          },
        };
        setCompletedRun(run);
        setSaveStatus("pending");
        setSaveMessage("Zadej přezdívku a připoj výsledek ke sdílenému žebříčku.");
        setScreen("result");
        setFeedback(null);
        requestWrite({ kind: "attempt", run });
        return;
      }
      setQuestionIndex((current) => current + 1);
      setRemainingTime(TIMER_SECONDS[activeRun.difficulty]);
      setFeedback(null);
      answerLock.current = false;
    }, 650);
  }, [activeRun, questionIndex, requestWrite, score, screen]);

  useEffect(() => {
    if (screen !== "playing" || feedback !== null) return;
    const timeout = window.setTimeout(() => {
      if (remainingTime <= 1) {
        setRemainingTime(0);
        handleAnswer(-1);
      } else {
        setRemainingTime(remainingTime - 1);
      }
    }, 1000);
    return () => window.clearTimeout(timeout);
  }, [feedback, handleAnswer, remainingTime, screen]);

  const totalAttempts = useMemo(() => (records ?? []).reduce((sum, record) => sum + record.data.completedQuizzes, 0), [records]);
  const currentProfile = useMemo(() => {
    const name = (activeRun?.playerName ?? playerName).trim().toLocaleLowerCase();
    return name ? (records ?? []).find((record) => record.data.playerName.toLocaleLowerCase() === name) ?? null : null;
  }, [activeRun?.playerName, playerName, records]);
  const activeQuestion = activeRun?.questions[questionIndex];
  const examplesAdding = writeBusy && pendingWrite?.kind === "samples";

  function startQuiz() {
    const cleanName = playerName.trim().slice(0, 24);
    if (!cleanName) return;
    const questions = makeRound(category);
    const run = { playerName: cleanName, category, difficulty, questions };
    setActiveRun(run);
    setQuestionIndex(0);
    setScore(0);
    setRemainingTime(TIMER_SECONDS[difficulty]);
    setFeedback(null);
    setSelectedAnswers([]);
    setCompletedRun(null);
    setPendingWrite(null);
    setSaveStatus("pending");
    setSaveMessage("");
    setNotice(null);
    answerLock.current = false;
    setScreen("playing");
  }

  function replayQuiz() {
    if (transitionTimer.current !== null) window.clearTimeout(transitionTimer.current);
    setScreen("setup");
    setActiveRun(null);
    setFeedback(null);
    setSelectedAnswers([]);
    setCompletedRun(null);
    setPendingWrite(null);
    setSaveStatus("pending");
    setSaveMessage("");
    answerLock.current = false;
  }

  function openKeyDialog() {
    setPendingWrite(null);
    setKeyInput("");
    setKeyError("");
    setKeyDialogOpen(true);
  }

  function submitKey(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const key = keyInput.trim();
    if (!key) {
      setKeyError("Zadej classroom write key.");
      return;
    }
    classroomKey.current = key;
    setKeyDialogOpen(false);
    setKeyInput("");
    setKeyError("");
    if (pendingWrite) {
      void executeWrite(pendingWrite, key);
    } else {
      setNotice({ kind: "success", text: "Klíč zůstane v paměti jen do obnovení nebo opuštění stránky." });
    }
  }

  function forgetKey() {
    classroomKey.current = null;
    setNotice({ kind: "success", text: "Klíč byl odstraněn z paměti stránky." });
  }

  return (
    <>
      <AppHeader />
      <main id="main-content" className="relative min-h-[calc(100vh-72px)] overflow-hidden bg-[#11140f] text-[#f5f6ed]">
        <div aria-hidden="true" className="pointer-events-none absolute -top-40 right-[-8rem] size-[30rem] rounded-full bg-[#d8fa62]/[0.07] blur-[120px]" />
        <div aria-hidden="true" className="pointer-events-none absolute left-[-10rem] top-[38rem] size-[28rem] rounded-full bg-[#ff8068]/[0.06] blur-[120px]" />

        <div className="relative mx-auto max-w-7xl px-5 pb-20 pt-7 sm:px-8 sm:pt-10">
          <div className="mb-8 flex flex-wrap items-center justify-between gap-3">
            <Link href="/" className="inline-flex items-center gap-2 text-sm text-[#a2aa98] transition-colors hover:text-white"><ArrowLeft aria-hidden="true" className="size-4" /> Zpět do Connected World</Link>
            <div className="flex flex-wrap items-center gap-2">
              <Button type="button" variant="ghost" size="sm" onClick={openKeyDialog} className="rounded-full text-xs text-[#a2aa98] hover:bg-white/5 hover:text-white">
                <KeyRound data-icon="inline-start" /> Nastavit nebo změnit write key
              </Button>
              <Button type="button" variant="outline" size="sm" onClick={forgetKey} className="rounded-full border-[#3a4235] bg-[#191d17] text-xs text-[#c8d0bb] hover:bg-[#252b20]">Zapomenout klíč</Button>
            </div>
          </div>

          <section className="mb-7 grid gap-6 rounded-[2rem] border border-[#31372d] bg-[linear-gradient(130deg,rgba(216,250,98,0.06),rgba(255,128,104,0.035)_50%,rgba(25,29,23,0.92))] p-6 sm:p-9 lg:grid-cols-[minmax(0,1fr)_auto] lg:items-end lg:p-11">
            <div>
              <div className="mb-5 inline-flex items-center gap-2 rounded-full border border-[#48523e] bg-[#11140f]/70 px-3 py-1.5 font-mono text-[10px] font-semibold tracking-[0.16em] text-[#d8fa62] uppercase">
                <span className="size-1.5 rounded-full bg-[#d8fa62]" /> Adéla · student-1 · Meme-o-meter
              </div>
              <h1 className="max-w-3xl text-4xl font-black leading-[0.98] tracking-[-0.065em] sm:text-6xl lg:text-7xl">Jak moc jsi<br /><span className="text-[#d8fa62]">online?</span></h1>
              <p className="mt-5 max-w-2xl text-base leading-7 text-[#b0b7a6] sm:text-lg">Pět otázek. Tři kouty internetu. Jeden test, který změří tvůj meme radar.</p>
              <div className="mt-6 flex flex-wrap gap-2 text-xs text-[#c3c9ba]">
                <span className="inline-flex items-center gap-2 rounded-full border border-[#414a38] bg-[#11140f]/60 px-3 py-2"><Radio aria-hidden="true" className="size-3.5 text-[#d8fa62]" /> Živá data ze sdíleného API</span>
                <span className="inline-flex items-center gap-2 rounded-full border border-[#414a38] bg-[#11140f]/60 px-3 py-2"><Sparkles aria-hidden="true" className="size-3.5 text-[#ff9b88]" /> Skóre se ukládá do žebříčku</span>
              </div>
            </div>
            <div className="flex items-center gap-3 rounded-2xl border border-[#3b4434] bg-[#11140f]/70 p-4 lg:min-w-56">
              <div className="flex size-12 items-center justify-center rounded-2xl bg-[#d8fa62]/10 text-[#d8fa62]"><Sparkles aria-hidden="true" className="size-5" /></div>
              <div>
                <p className="font-mono text-xl font-bold tabular-nums">{(records ?? []).length.toString().padStart(2, "0")}</p>
                <p className="text-xs text-[#929a89]">hráčů v žebříčku</p>
                <p className="mt-1 text-[10px] text-[#747d6d]">{totalAttempts} dokončených her</p>
              </div>
            </div>
          </section>

          {notice && (
            <div role={notice.kind === "error" ? "alert" : "status"} className={`mb-5 rounded-xl border px-4 py-3 text-sm ${notice.kind === "error" ? "border-[#ff8068]/35 bg-[#ff8068]/[0.08] text-[#ffd3ca]" : "border-[#d8fa62]/25 bg-[#d8fa62]/[0.06] text-[#e8f8bf]"}`}>
              {notice.text}
            </div>
          )}

          <div className="grid items-start gap-5 xl:grid-cols-[minmax(0,1.45fr)_minmax(330px,0.8fr)]">
            <section aria-label="Meme-o-meter kvíz">
              {screen === "setup" && (
                <MemeSetupPanel
                  playerName={playerName}
                  category={category}
                  difficulty={difficulty}
                  canStart={!isLoading && Boolean(records)}
                  loadingRecords={isLoading}
                  onPlayerNameChange={setPlayerName}
                  onCategoryChange={setCategory}
                  onDifficultyChange={setDifficulty}
                  onStart={startQuiz}
                />
              )}
              {screen === "playing" && activeRun && activeQuestion && (
                <MemeQuestionPanel
                  question={activeQuestion}
                  category={activeRun.category}
                  difficulty={activeRun.difficulty}
                  questionIndex={questionIndex}
                  totalQuestions={activeRun.questions.length}
                  remainingTime={remainingTime}
                  timeLimit={TIMER_SECONDS[activeRun.difficulty]}
                  feedback={feedback}
                  onAnswer={handleAnswer}
                />
              )}
              {screen === "result" && activeRun && completedRun && (
                <MemeResultsPanel
                  playerName={activeRun.playerName}
                  category={completedRun.attempt.category}
                  difficulty={completedRun.attempt.difficulty}
                  questions={activeRun.questions}
                  selectedAnswers={selectedAnswers}
                  score={completedRun.attempt.score}
                  attempt={completedRun.attempt}
                  saveStatus={saveStatus}
                  saveMessage={saveMessage}
                  onReplay={replayQuiz}
                  onSave={() => requestWrite({ kind: "attempt", run: completedRun })}
                />
              )}
            </section>

            <aside className="flex flex-col gap-4" aria-label="Výsledky třídy">
              <MemeLeaderboard
                records={records ?? []}
                loading={isLoading}
                refreshing={isValidating && !isLoading}
                error={loadError?.message}
                activePlayerName={activeRun?.playerName ?? playerName}
                examplesAdding={examplesAdding}
                onRefresh={() => void mutate()}
                onAddExamples={() => requestWrite({ kind: "samples" })}
              />
              {currentProfile && (
                <section className="rounded-2xl border border-[#343a30] bg-[#191d17] p-5" aria-labelledby="player-history-heading">
                  <div className="flex items-center justify-between gap-3">
                    <div>
                      <p className="font-mono text-[10px] font-semibold tracking-[0.16em] text-[#8f9787] uppercase">Herní profil</p>
                      <h2 id="player-history-heading" className="mt-1 text-lg font-semibold">{currentProfile.data.playerName}</h2>
                    </div>
                    <div className="text-right"><p className="font-mono text-lg font-bold text-[#d8fa62]">{currentProfile.data.bestScore}/5</p><p className="text-[10px] text-[#858d7e]">osobní rekord</p></div>
                  </div>
                  <p className="mt-3 text-xs text-[#929a89]">{currentProfile.data.completedQuizzes} dokončených her · {currentProfile.data.history.length} posledních výsledků v historii</p>
                  <ul className="mt-4 flex flex-col gap-2">
                    {currentProfile.data.history.slice(0, 3).map((attempt) => (
                      <li key={`${attempt.date}-${attempt.score}`} className="flex items-center justify-between gap-3 border-t border-[#343a30] pt-2 text-xs">
                        <span className="truncate text-[#a6ad9d]">{new Intl.DateTimeFormat("cs-CZ", { day: "numeric", month: "short" }).format(new Date(attempt.date))} · {attempt.category}</span>
                        <span className="shrink-0 font-mono font-semibold text-[#d8fa62]">{attempt.score}/{attempt.total}</span>
                      </li>
                    ))}
                  </ul>
                </section>
              )}
            </aside>
          </div>

          <section className="mt-6 flex flex-col gap-4 rounded-2xl border border-[#31372d] bg-[#191d17]/70 p-4 sm:flex-row sm:items-center sm:justify-between sm:p-5">
            <div className="flex items-start gap-3">
              <div className="mt-0.5 flex size-9 shrink-0 items-center justify-center rounded-xl bg-[#d8fa62]/10 text-[#d8fa62]"><ShieldCheck aria-hidden="true" className="size-4" /></div>
              <div><h2 className="text-sm font-semibold">Tvoje data zůstávají součástí Connected World</h2><p className="mt-1 max-w-2xl text-xs leading-5 text-[#929a89]">Aplikace čte a zapisuje pouze workspace student-1. Čtení je veřejné; klíč se posílá jen při zápisu v hlavičce X-API-Key.</p></div>
            </div>
            <Link href="/workspaces/student-1" className={buttonVariants({ variant: "ghost", size: "sm", className: "shrink-0 rounded-full text-[#d8fa62] hover:bg-[#d8fa62]/10 hover:text-[#efffc0]" })}>Zobrazit data <ArrowUpRight data-icon="inline-end" /></Link>
          </section>

          <div className="mt-5 flex flex-wrap items-center justify-between gap-3 text-[10px] text-[#6f7868]">
            <span>MEME-O-METER · ADÉLA · STUDENT-1</span>
            <span>Časovač: easy {TIMER_SECONDS.Easy} s · medium {TIMER_SECONDS.Medium} s · hard {TIMER_SECONDS.Hard} s</span>
          </div>
        </div>
      </main>

      <Dialog open={keyDialogOpen} onOpenChange={(open) => { setKeyDialogOpen(open); if (open) { setKeyInput(""); setKeyError(""); } }}>
        <DialogContent className="border-[#394137] bg-[#191d17] text-[#f5f6ed] sm:max-w-md">
          <DialogHeader>
            <div className="mb-1 flex size-10 items-center justify-center rounded-xl bg-[#d8fa62]/10 text-[#d8fa62]"><KeyRound aria-hidden="true" className="size-5" /></div>
            <DialogTitle className="text-xl">Připoj výsledek k žebříčku</DialogTitle>
            <DialogDescription className="text-sm leading-6 text-[#a9b09f]">Pro zápis do sdíleného API zadej classroom write key. Po ručním zadání zůstane jen v paměti této stránky. Po obnovení stránky ho zadej znovu.</DialogDescription>
          </DialogHeader>
          <form onSubmit={submitKey} className="flex flex-col gap-4">
            <FieldGroup>
              <Field>
                <FieldLabel htmlFor="meme-classroom-key" className="text-[#e6e9dd]">Classroom write key</FieldLabel>
                <Input
                  id="meme-classroom-key"
                  type="password"
                  autoComplete="new-password"
                  value={keyInput}
                  onChange={(event) => setKeyInput(event.target.value)}
                  placeholder="Zadej klíč od vyučujícího"
                  aria-invalid={Boolean(keyError)}
                  className="h-11 rounded-xl border-[#394137] bg-[#11140f] text-[#f5f6ed] placeholder:text-[#788071] focus-visible:ring-[#d8fa62]/40"
                />
              </Field>
            </FieldGroup>
            {keyError && <p role="alert" className="text-sm text-[#ff9b88]">{keyError}</p>}
            <DialogFooter>
              <Button type="button" variant="outline" onClick={() => setKeyDialogOpen(false)} className="rounded-full border-[#3a4235] bg-transparent text-[#c8d0bb] hover:bg-[#252b20]">Zrušit</Button>
              <Button type="submit" disabled={writeBusy} className="rounded-full bg-[#d8fa62] text-[#171a12] hover:bg-[#e5ff91]">{writeBusy ? "Ověřuji…" : pendingWrite ? "Uložit a pokračovat" : "Uložit klíč"}</Button>
            </DialogFooter>
          </form>
        </DialogContent>
      </Dialog>
    </>
  );
}
