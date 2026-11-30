import type { WorkspaceConfig, WorkspaceId } from "@/lib/types";

export const WORKSPACES: WorkspaceConfig[] = [
  {
    id: "student-1",
    name: "Adéla",
    description: "A little corner of the connected world.",
    icon: "code",
    accent: "#8bf0c8",
    accentSoft: "rgba(139, 240, 200, 0.12)",
    accentLine: "rgba(139, 240, 200, 0.34)",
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
    description: "Built to experiment and explore.",
    icon: "gamepad",
    accent: "#ffbd74",
    accentSoft: "rgba(255, 189, 116, 0.12)",
    accentLine: "rgba(255, 189, 116, 0.34)",
  },
  {
    id: "student-4",
    name: "Vašek",
    description: "Small projects, big imagination.",
    icon: "music",
    accent: "#ff8ca7",
    accentSoft: "rgba(255, 140, 167, 0.12)",
    accentLine: "rgba(255, 140, 167, 0.34)",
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
