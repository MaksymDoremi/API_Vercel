import { apiJson, apiOptions, internalApiError } from "@/lib/api-http";
import { checkRateLimit } from "@/lib/redis";
import { listRecords } from "@/lib/records";
import { WORKSPACES } from "@/lib/workspaces";
import type { WorkspaceSummary } from "@/lib/types";

export const runtime = "nodejs";

export async function OPTIONS() {
  return apiOptions();
}

export async function GET(request: Request) {
  try {
    const limited = await checkRateLimit(request);
    if (limited) return limited;

    const summaries = await Promise.all(
      WORKSPACES.map(async (workspace): Promise<WorkspaceSummary> => {
        const records = await listRecords(workspace.id);
        const lastUpdated = records.reduce<string | null>((latest, record) => {
          if (!latest || record.updatedAt > latest) return record.updatedAt;
          return latest;
        }, null);

        return { ...workspace, recordCount: records.length, lastUpdated };
      }),
    );

    return apiJson(summaries);
  } catch {
    return internalApiError();
  }
}
