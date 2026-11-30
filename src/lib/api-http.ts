const CORS_HEADERS = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Methods": "GET, POST, PUT, DELETE, OPTIONS",
  "Access-Control-Allow-Headers": "Content-Type, X-API-Key",
  "Cache-Control": "no-store, no-cache, must-revalidate, max-age=0",
  Pragma: "no-cache",
};

export function apiJson<T>(body: T, status = 200, extraHeaders?: HeadersInit): Response {
  const headers = new Headers(CORS_HEADERS);
  headers.set("Content-Type", "application/json; charset=utf-8");
  if (extraHeaders) {
    new Headers(extraHeaders).forEach((value, key) => headers.set(key, value));
  }
  return Response.json(body, { status, headers });
}

export function apiError(message: string, status: number, extraHeaders?: HeadersInit): Response {
  return apiJson({ error: message }, status, extraHeaders);
}

export function apiOptions(): Response {
  return new Response(null, { status: 204, headers: CORS_HEADERS });
}

export function internalApiError(): Response {
  return apiError(
    "The server could not complete the request. Check the Redis and API key configuration.",
    500,
  );
}
