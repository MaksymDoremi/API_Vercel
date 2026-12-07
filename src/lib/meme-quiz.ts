export type MemeCategory = "Classic" | "TikTok" | "Internet lore";
export type QuizCategory = MemeCategory | "Mixed";
export type Difficulty = "Easy" | "Medium" | "Hard";

export interface QuizAttempt {
  date: string;
  score: number;
  total: number;
  category: QuizCategory;
  difficulty: Difficulty;
}

export interface MemeQuizData {
  playerName: string;
  score: number;
  completedQuizzes: number;
  bestScore: number;
  history: QuizAttempt[];
}

export interface MemeQuizRecord {
  id: string;
  workspace: string;
  createdAt: string;
  updatedAt: string;
  data: MemeQuizData;
}

export interface QuizQuestion {
  id: string;
  category: MemeCategory;
  prompt: string;
  answers: string[];
  correctIndex: number;
  explanation: string;
}

export interface SampleProfile {
  data: MemeQuizData;
}

export const API_BASE_URL = "https://api-vercel-three-peach.vercel.app";
export const WORKSPACE_ID = "student-1";
export const QUIZ_LENGTH = 5;
export const ATTEMPT_HISTORY_LIMIT = 20;

export const TIMER_SECONDS: Record<Difficulty, number> = {
  Easy: 20,
  Medium: 16,
  Hard: 12,
};

export const CATEGORY_OPTIONS: Array<{
  value: QuizCategory;
  label: string;
  description: string;
}> = [
  { value: "Mixed", label: "Mix všeho", description: "Všechny kouty internetu" },
  { value: "Classic", label: "Klasické memy", description: "Formáty, které nestárnou" },
  { value: "TikTok", label: "TikTok", description: "Trendy, zvuky a zkratky" },
  { value: "Internet lore", label: "Internetové legendy", description: "Příběhy z hlubin webu" },
];

export const DIFFICULTY_OPTIONS: Array<{
  value: Difficulty;
  label: string;
  description: string;
}> = [
  { value: "Easy", label: "Easy", description: `${TIMER_SECONDS.Easy} sekund na otázku` },
  { value: "Medium", label: "Medium", description: `${TIMER_SECONDS.Medium} sekund na otázku` },
  { value: "Hard", label: "Hard", description: `${TIMER_SECONDS.Hard} sekund na otázku` },
];

export const QUIZ_QUESTIONS: QuizQuestion[] = [
  {
    id: "classic-distracted-boyfriend",
    category: "Classic",
    prompt: "Co obvykle vyjadřuje meme Distracted Boyfriend?",
    answers: [
      "Někdo se nechá zlákat novou věcí a ignoruje tu původní",
      "Dva lidé se snaží dojít do cíle současně",
      "Někdo objevil tajný průchod ve hře",
      "Kamarádi se loučí po dlouhém výletě",
    ],
    correctIndex: 0,
    explanation: "Trojice na fotce se používá jako vtipné srovnání staré a nové posedlosti.",
  },
  {
    id: "classic-doge",
    category: "Classic",
    prompt: "Které zvíře je hlavní hvězdou meme Doge?",
    answers: ["Mops", "Shiba inu", "Jezevčík", "Červená panda"],
    correctIndex: 1,
    explanation: "Doge je fotka psa plemene shiba inu, často doplněná barevnými popisky.",
  },
  {
    id: "classic-this-is-fine",
    category: "Classic",
    prompt: "Kdy se nejčastěji používá obrázek psa This Is Fine?",
    answers: [
      "Když je všechno úplně perfektní",
      "Když někdo vyhrál závod",
      "Když je kolem chaos, ale člověk předstírá klid",
      "Když pes čeká na procházku",
    ],
    correctIndex: 2,
    explanation: "Pes sedí v hořící místnosti a klidně tvrdí, že je všechno v pořádku.",
  },
  {
    id: "classic-boromir",
    category: "Classic",
    prompt: "Odkud pochází postava ve formátu One Does Not Simply?",
    answers: ["Harry Potter", "Pán prstenů", "Star Wars", "Shrek"],
    correctIndex: 1,
    explanation: "Mem používá Boromira z filmu Pán prstenů: Společenstvo Prstenu.",
  },
  {
    id: "classic-drake",
    category: "Classic",
    prompt: "Jak se obvykle používá meme Drake Hotline Bling?",
    answers: [
      "Dvě možnosti se porovnají: jednu Drake odmítá a druhou schvaluje",
      "Ukazuje, jak se mění počasí během dne",
      "Popisuje cestu z práce domů",
      "Představuje žebříček oblíbených filmů",
    ],
    correctIndex: 0,
    explanation: "Dvě Drakeovy reakce se používají jako jednoduché ne / ano srovnání.",
  },
  {
    id: "classic-pikachu",
    category: "Classic",
    prompt: "Co vyjadřuje překvapený Pikachu s otevřenou pusou?",
    answers: [
      "Radost z narozeninového dortu",
      "Překvapení nad výsledkem, který byl vlastně předvídatelný",
      "Strach z bouřky",
      "Únavu po dlouhém tréninku",
    ],
    correctIndex: 1,
    explanation: "Surprised Pikachu je ironická reakce na něco, co mělo být jasné už předem.",
  },
  {
    id: "classic-yelling-cat",
    category: "Classic",
    prompt: "Jaký je hlavní trik meme Žena křičící na kočku?",
    answers: [
      "Spojí nesouvisející reakce do jedné vtipné scény",
      "Ukazuje kočku, která umí počítat",
      "Převádí fotografie do černobílé",
      "Porovnává dvě různá plemena koček",
    ],
    correctIndex: 0,
    explanation: "Dvě odlišné fotografie se spojí tak, aby působily jako rozhovor.",
  },
  {
    id: "tiktok-fyp",
    category: "TikTok",
    prompt: "Co znamená zkratka FYP na TikToku?",
    answers: ["Find Your Playlist", "For You Page", "Fast Video Preview", "Follow Your People"],
    correctIndex: 1,
    explanation: "For You Page je personalizovaná stránka s doporučenými videi.",
  },
  {
    id: "tiktok-duet",
    category: "TikTok",
    prompt: "Co udělá funkce Duet?",
    answers: [
      "Přidá dvě videa vedle sebe, aby na sebe mohla reagovat",
      "Vypne zvuk v celém profilu",
      "Uloží video jako soukromou zprávu",
      "Zrychlí přehrávání na dvojnásobek",
    ],
    correctIndex: 0,
    explanation: "Duet umožní vytvořit nové video vedle původního klipu.",
  },
  {
    id: "tiktok-stitch",
    category: "TikTok",
    prompt: "K čemu slouží Stitch?",
    answers: [
      "K připojení krátké části cizího videa na začátek vlastní odpovědi",
      "K automatickému překladu titulků",
      "K vytvoření soukromého playlistu",
      "K odstranění všech komentářů",
    ],
    correctIndex: 0,
    explanation: "Stitch propojí úryvek původního videa s novým navazujícím klipem.",
  },
  {
    id: "tiktok-pov",
    category: "TikTok",
    prompt: "Co znamená POV v popisku videa?",
    answers: ["Point of view", "Preview of video", "Post on vacation", "People of Vibes"],
    correctIndex: 0,
    explanation: "POV znamená point of view, tedy pohled nebo perspektivu určité osoby.",
  },
  {
    id: "tiktok-sound",
    category: "TikTok",
    prompt: "Proč se u krátkých videí často opakuje stejný zvuk?",
    answers: [
      "Tvůrci používají oblíbený zvuk jako součást trendu nebo vlastní verzi vtipu",
      "Aplikace dovolí přidat jen jeden zvuk za den",
      "Zvuk automaticky zlepší kvalitu kamery",
      "Každý zvuk je skrytý filtr na obličej",
    ],
    correctIndex: 0,
    explanation: "Společný zvuk pomáhá propojit různé verze stejného trendu.",
  },
  {
    id: "tiktok-cap",
    category: "TikTok",
    prompt: "Co znamená, když někdo napíše no cap?",
    answers: ["Bez čepice", "Bez přehánění, opravdu", "Už žádné video", "Přidat titulky"],
    correctIndex: 1,
    explanation: "V internetovém slangu no cap znamená, že člověk mluví vážně nebo bez lži.",
  },
  {
    id: "tiktok-grwm",
    category: "TikTok",
    prompt: "Co obvykle znamená GRWM v názvu videa?",
    answers: ["Get Ready With Me", "Games Really Win More", "Go Run With Music", "Great Recipes With Mango"],
    correctIndex: 0,
    explanation: "GRWM je formát videa, ve kterém se tvůrce připravuje a povídá si s publikem.",
  },
  {
    id: "internet-rickroll",
    category: "Internet lore",
    prompt: "Co se stane při klasickém rickrollu?",
    answers: [
      "Odkaz nečekaně přehraje Never Gonna Give You Up",
      "Počítač se restartuje do nouzového režimu",
      "Stránka zobrazí recept na sušenky",
      "Video se přehraje pozpátku",
    ],
    correctIndex: 0,
    explanation: "Rickroll je internetový vtípek s nečekaným videem Ricka Astleyho.",
  },
  {
    id: "internet-nyan-cat",
    category: "Internet lore",
    prompt: "Jak vypadá Nyan Cat?",
    answers: [
      "Kočka s tělem z pop-tartu, která letí vesmírem a nechává duhovou stopu",
      "Pes, který nosí sluneční brýle",
      "Robot, který skládá origami",
      "Žába na skateboardu",
    ],
    correctIndex: 0,
    explanation: "Nyan Cat je pixelová kočka letící vesmírem s duhovou stopou.",
  },
  {
    id: "internet-keyboard-cat",
    category: "Internet lore",
    prompt: "Co dělá Keyboard Cat ve starém virálním videu?",
    answers: ["Hraje na klávesy", "Řídí autobus", "Maluje obraz", "Zpívá operu"],
    correctIndex: 0,
    explanation: "Keyboard Cat je video kočky, která jako by hrála na klávesový nástroj.",
  },
  {
    id: "internet-backrooms",
    category: "Internet lore",
    prompt: "Co jsou Backrooms v internetové fikci?",
    answers: [
      "Nekonečné, opuštěné místnosti, ze kterých se člověk snaží najít cestu ven",
      "Tajná místnost v každém obchodě s hrami",
      "Archiv starých profilových fotek",
      "Podzemní závodní dráha pro modely aut",
    ],
    correctIndex: 0,
    explanation: "Backrooms jsou fiktivní labyrint prázdných žlutých místností z online hororových příběhů.",
  },
  {
    id: "internet-slender-man",
    category: "Internet lore",
    prompt: "Kde se poprvé rozšířila postava Slender Mana?",
    answers: ["V internetových hororových příbězích a obrázcích", "V učebnici biologie", "V reklamě na limonádu", "V televizní předpovědi počasí"],
    correctIndex: 0,
    explanation: "Slender Man vznikl a šířil se jako fiktivní postava internetové hororové komunity.",
  },
  {
    id: "internet-creepypasta",
    category: "Internet lore",
    prompt: "Co je creepypasta?",
    answers: [
      "Krátký strašidelný příběh, který si lidé šíří po internetu",
      "Recept na těstoviny z herního chatu",
      "Filtr, který rozmaže fotografii",
      "Název prvního internetového prohlížeče",
    ],
    correctIndex: 0,
    explanation: "Slovo creepypasta označuje internetové hororové příběhy, které si lidé kopírují a sdílejí.",
  },
  {
    id: "internet-dancing-baby",
    category: "Internet lore",
    prompt: "Proč se Dancing Baby připomíná v historii webu?",
    answers: [
      "Patřilo mezi první široce sdílené virální animace internetu",
      "Bylo první video nahrané na TikTok",
      "Sloužilo jako ikona internetového prohlížeče",
      "Byla to postava z online šachů",
    ],
    correctIndex: 0,
    explanation: "Dancing Baby se šířilo už v raných dobách webu jako 3D animace.",
  },
];

export function makeSampleProfiles(): SampleProfile[] {
  const now = Date.now();
  const at = (daysAgo: number) => new Date(now - daysAgo * 86_400_000).toISOString();

  return [
    {
      data: {
        playerName: "PixelPanda",
        score: 5,
        completedQuizzes: 3,
        bestScore: 5,
        history: [
          { date: at(0), score: 5, total: 5, category: "Classic", difficulty: "Easy" },
          { date: at(1), score: 4, total: 5, category: "Mixed", difficulty: "Medium" },
          { date: at(3), score: 3, total: 5, category: "TikTok", difficulty: "Hard" },
        ],
      },
    },
    {
      data: {
        playerName: "toast.exe",
        score: 4,
        completedQuizzes: 1,
        bestScore: 4,
        history: [{ date: at(0), score: 4, total: 5, category: "TikTok", difficulty: "Medium" }],
      },
    },
    {
      data: {
        playerName: "MemeQueen",
        score: 3,
        completedQuizzes: 2,
        bestScore: 5,
        history: [
          { date: at(0), score: 3, total: 5, category: "Internet lore", difficulty: "Hard" },
          { date: at(2), score: 5, total: 5, category: "Mixed", difficulty: "Easy" },
        ],
      },
    },
    {
      data: {
        playerName: "LoopLord",
        score: 4,
        completedQuizzes: 2,
        bestScore: 4,
        history: [
          { date: at(1), score: 4, total: 5, category: "Classic", difficulty: "Medium" },
          { date: at(4), score: 2, total: 5, category: "TikTok", difficulty: "Easy" },
        ],
      },
    },
    {
      data: {
        playerName: "CtrlZdeněk",
        score: 5,
        completedQuizzes: 1,
        bestScore: 5,
        history: [{ date: at(0), score: 5, total: 5, category: "Internet lore", difficulty: "Hard" }],
      },
    },
  ];
}

export function categoryLabel(category: QuizCategory): string {
  return CATEGORY_OPTIONS.find((option) => option.value === category)?.label ?? category;
}

export function difficultyLabel(difficulty: Difficulty): string {
  return DIFFICULTY_OPTIONS.find((option) => option.value === difficulty)?.label ?? difficulty;
}
