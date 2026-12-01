import type { WorkspaceConfig, WorkspaceId } from "@/lib/types";

export const WORKSPACES: WorkspaceConfig[] = [
  {
    id: "student-1",
    name: "Adéla",
    description: "Meme-o-meter — Jak moc jsi online? Otestuj svůj přehled internetových memů.",
    icon: "code",
    accent: "#d8fa62",
    accentSoft: "rgba(216, 250, 98, 0.12)",
    accentLine: "rgba(216, 250, 98, 0.34)",
    appHref: "/meme-o-meter",
    appLabel: "Play Meme-o-meter",
  },
  {
    id: "student-2",
    name: "Ondra",
    description: "Fresh ideas, shared in real time.",
    icon: "palette",
    accent: "#bba2ff",
    accentSoft: "rgba(187, 162, 255, 0.12)",
    accentLine: "rgba(187, 162, 255, 0.34)",
  },
  {
    id: "student-3",
    name: "Vojta",
    description: "Little Wok — a Chinese kitchen menu, shared with the classroom API.",
    icon: "gamepad",
    accent: "#ffbd74",
    accentSoft: "rgba(255, 189, 116, 0.12)",
    accentLine: "rgba(255, 189, 116, 0.34)",
    appHref: "/little-wok",
    appLabel: "Visit Little Wok",
  },
  {
    id: "student-4",
    name: "Vašek",
    description: "Paddock — a live motorsport roster of drivers and teams across six series.",
    icon: "flag",
    accent: "#e5a64c",
    accentSoft: "rgba(229, 166, 76, 0.12)",
    accentLine: "rgba(229, 166, 76, 0.34)",
    appHref: "/paddock",
    appLabel: "Visit Paddock",
  },
  {
    id: "student-5",
    name: "Martin",
    description: "One more idea joining the network.",
    icon: "rocket",
    accent: "#74c8ff",
    accentSoft: "rgba(116, 200, 255, 0.12)",
    accentLine: "rgba(116, 200, 255, 0.34)",
  },
];

export function getWorkspace(id: string): WorkspaceConfig | undefined {
  return WORKSPACES.find((workspace) => workspace.id === id);
}

export function isWorkspaceId(value: string): value is WorkspaceId {
  return WORKSPACES.some((workspace) => workspace.id === value);
}
