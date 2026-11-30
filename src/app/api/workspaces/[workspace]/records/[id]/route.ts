import { apiError, apiJson, apiOptions, internalApiError } from "@/lib/api-http";
import { readRecordData, requireClassroomKey } from "@/lib/api-guards";
import { deleteRecord, getRecord, replaceRecordData } from "@/lib/records";
import { checkRateLimit } from "@/lib/redis";
import { isWorkspaceId } from "@/lib/workspaces";

type RouteContext = { params: Promise<{ workspace: string; id: string }> };

export async function OPTIONS() {
  return apiOptions();
}

export async function GET(request: Request, { params }: RouteContext) {
  const { workspace, id } = await params;
  if (!isWorkspaceId(workspace)) return apiError("Workspace not found.", 404);

  try {
    const limited = await checkRateLimit(request);
    if (limited) return limited;

    const record = await getRecord(workspace, id);
    return record ? apiJson(record) : apiError("Record not found.", 404);
  } catch {
    return internalApiError();
  }
}

export async function PUT(request: Request, { params }: RouteContext) {
  const { workspace, id } = await params;
  if (!isWorkspaceId(workspace)) return apiError("Workspace not found.", 404);

  try {
    const limited = await checkRateLimit(request);
    if (limited) return limited;

    const unauthorized = requireClassroomKey(request);
    if (unauthorized) return unauthorized;

    const parsed = await readRecordData(request);
    if (parsed instanceof Response) return parsed;

    const record = await replaceRecordData(workspace, id, parsed.data);
    return record ? apiJson(record) : apiError("Record not found.", 404);
  } catch {
    return internalApiError();
  }
}

export async function DELETE(request: Request, { params }: RouteContext) {
  const { workspace, id } = await params;
  if (!isWorkspaceId(workspace)) return apiError("Workspace not found.", 404);

  try {
    const limited = await checkRateLimit(request);
    if (limited) return limited;

    const unauthorized = requireClassroomKey(request);
    if (unauthorized) return unauthorized;

    const deleted = await deleteRecord(workspace, id);
    return deleted ? apiJson({ success: true }) : apiError("Record not found.", 404);
  } catch {
    return internalApiError();
  }
}
