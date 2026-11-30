import { Ratelimit } from "@upstash/ratelimit";
import { Redis } from "@upstash/redis";
import { apiError } from "@/lib/api-http";

let redisClient: Redis | undefined;
let limiter: Ratelimit | undefined;

export function getRedis(): Redis {
  if (redisClient) return redisClient;

  const url = process.env.UPSTASH_REDIS_REST_URL ?? process.env.KV_REST_API_URL;
  const token = process.env.UPSTASH_REDIS_REST_TOKEN ?? process.env.KV_REST_API_TOKEN;

  if (!url || !token) {
    throw new Error("Upstash Redis REST credentials are not configured.");
  }

  redisClient = new Redis({ url, token });
  return redisClient;
}

export async function checkRateLimit(request: Request): Promise<Response | null> {
  if (!limiter) {
    limiter = new Ratelimit({
      redis: getRedis(),
      limiter: Ratelimit.slidingWindow(120, "1 m"),
      prefix: "connected-world:rate-limit",
      analytics: false,
    });
  }

  const forwardedFor = request.headers.get("x-forwarded-for");
  const clientIp =
    request.headers.get("x-real-ip")?.trim() ||
    forwardedFor?.split(",").at(-1)?.trim() ||
    "unknown-client";
  const result = await limiter.limit(clientIp);

  if (result.success) return null;

  const retryAfterSeconds = Math.max(1, Math.ceil((result.reset - Date.now()) / 1000));
  return apiError("Too many requests. Please wait a moment and try again.", 429, {
    "Retry-After": String(retryAfterSeconds),
    "X-RateLimit-Limit": String(result.limit),
    "X-RateLimit-Remaining": String(result.remaining),
  });
}
