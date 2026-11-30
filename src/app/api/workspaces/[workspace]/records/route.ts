import { randomUUID } from "node:crypto";
import { apiError, apiJson, apiOptions, internalApiError } from "@/lib/api-http";
import { readRecordData, requireClassroomKey } from "@/lib/api-guards";
import { createRecord, listRecords } from "@/lib/records";
import { checkRateLimit } from "@/lib/redis";
import { isWorkspaceId } from "@/lib/workspaces";
import type { RecordDto } from "@/lib/types";

export const runtime = "nodejs";
type RouteContext = { params: Promise<{ workspace: string }> };

export async function OPTIONS() {
  return apiOptions();
}

export async function GET(request: Request, { params }: RouteContext) {
  const { workspace } = await params;
  if (!isWorkspaceId(workspace)) return apiError("Workspace not found.", 404);

  try {
    const limited = await checkRateLimit(request);
    if (limited) return limited;
    return apiJson(await listRecords(workspace));
  } catch {
    return internalApiError();
  }
}

export async function POST(request: Request, { params }: RouteContext) {
  const { workspace } = await params;
  if (!isWorkspaceId(workspace)) return apiError("Workspace not found.", 404);

  try {
    const limited = await checkRateLimit(request);
    if (limited) return limited;

    const unauthorized = requireClassroomKey(request);
    if (unauthorized) return unauthorized;

    const parsed = await readRecordData(request);
    if (parsed instanceof Response) return parsed;

    const timestamp = new Date().toISOString();
    const record: RecordDto = {
      id: randomUUID(),
      workspace,
      createdAt: timestamp,
      updatedAt: timestamp,
      data: parsed.data,
    };
    const result = await createRecord(record);

    if (result === "full") return apiError("This workspace has reached its 100-record limit.", 409);
    if (result === "collision") return apiError("A unique record ID could not be created. Please retry.", 500);

    return apiJson(record, 201);
  } catch {
    return internalApiError();
  }
}
