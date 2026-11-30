import type { RecordDto, WorkspaceSummary } from "@/lib/types";

export const CLASSROOM_KEY_SESSION_STORAGE_KEY = "connected-world-classroom-key";

export function getSavedClassroomKey(): string | null {
  return window.sessionStorage.getItem(CLASSROOM_KEY_SESSION_STORAGE_KEY);
}

export function saveClassroomKey(key: string): void {
  window.sessionStorage.setItem(CLASSROOM_KEY_SESSION_STORAGE_KEY, key);
}

export function forgetClassroomKey(): void {
  window.sessionStorage.removeItem(CLASSROOM_KEY_SESSION_STORAGE_KEY);
}

export async function fetchJson<T>(url: string): Promise<T> {
  const response = await fetch(url, { cache: "no-store" });
  const payload = (await response.json()) as T | { error?: string };
  if (!response.ok) {
    const message = "error" in (payload as object) ? (payload as { error?: string }).error : undefined;
    throw new Error(message ?? `Request failed with status ${response.status}.`);
  }
  return payload as T;
}

export type WorkspaceListResponse = WorkspaceSummary[];
export type RecordListResponse = RecordDto[];
