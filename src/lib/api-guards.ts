import { timingSafeEqual } from "node:crypto";
import { apiError } from "@/lib/api-http";
import { JsonValue } from "@/lib/types";

const MAX_REQUEST_BYTES = 8 * 1024;

export function requireClassroomKey(request: Request): Response | null {
  const expected = process.env.CLASSROOM_API_KEY;
  if (!expected) {
    return apiError("Write access is not configured on this server.", 503);
  }

  const supplied = request.headers.get("X-API-Key");
  if (!supplied) return apiError("A valid X-API-Key header is required.", 401);

  const expectedBytes = Buffer.from(expected);
  const suppliedBytes = Buffer.from(supplied);
  const valid =
    expectedBytes.length === suppliedBytes.length &&
    timingSafeEqual(expectedBytes, suppliedBytes);

  return valid ? null : apiError("A valid X-API-Key header is required.", 401);
}

export async function readRecordData(
  request: Request,
): Promise<{ data: JsonValue } | Response> {
  const contentType = request.headers.get("content-type") ?? "";
  if (!contentType.toLowerCase().includes("application/json")) {
    return apiError("Send the request body as application/json.", 400);
  }

  const declaredLength = Number(request.headers.get("content-length"));
  if (Number.isFinite(declaredLength) && declaredLength > MAX_REQUEST_BYTES) {
    return apiError("The request body must be 8 KB or smaller.", 413);
  }

  if (!request.body) return apiError("A JSON request body is required.", 400);

  const reader = request.body.getReader();
  const chunks: Uint8Array[] = [];
  let byteLength = 0;

  try {
    while (true) {
      const { done, value } = await reader.read();
      if (done) break;
      byteLength += value.byteLength;
      if (byteLength > MAX_REQUEST_BYTES) {
        await reader.cancel();
        return apiError("The request body must be 8 KB or smaller.", 413);
      }
      chunks.push(value);
    }
  } catch {
    return apiError("The request body could not be read.", 400);
  }

  const bodyBytes = new Uint8Array(byteLength);
  let offset = 0;
  for (const chunk of chunks) {
    bodyBytes.set(chunk, offset);
    offset += chunk.byteLength;
  }

  let body: unknown;
  try {
    body = JSON.parse(new TextDecoder("utf-8", { fatal: true }).decode(bodyBytes));
  } catch {
    return apiError("The request body must contain valid JSON.", 400);
  }

  if (typeof body !== "object" || body === null || Array.isArray(body) || !("data" in body)) {
    return apiError('The request body must be an object with a "data" property.', 400);
  }

  return { data: (body as { data: JsonValue }).data };
}
