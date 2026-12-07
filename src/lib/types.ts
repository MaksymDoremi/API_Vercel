export type JsonValue =
  | string
  | number
  | boolean
  | null
  | JsonValue[]
  | { [key: string]: JsonValue };

export interface RecordDto {
  id: string;
  workspace: string;
  createdAt: string;
  updatedAt: string;
  data: JsonValue;
}

export type WorkspaceId = `student-${1 | 2 | 3 | 4 | 5}`;

export interface WorkspaceConfig {
  id: WorkspaceId;
  name: string;
  description: string;
  icon: "code" | "palette" | "gamepad" | "music" | "rocket" | "flag";
  accent: string;
  accentSoft: string;
  accentLine: string;
  appHref?: string;
  appLabel?: string;
}

export interface WorkspaceSummary extends WorkspaceConfig {
  recordCount: number;
  lastUpdated: string | null;
}
