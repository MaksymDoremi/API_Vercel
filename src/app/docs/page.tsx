import type { Metadata } from "next";
import { headers } from "next/headers";
import { ApiGuide } from "@/components/api-guide";

export const metadata: Metadata = {
  title: "API Guide",
  description: "Copyable documentation for the Connected World classroom REST API, including routes, authentication, and request examples.",
};

export default async function DocsPage() {
  const requestHeaders = await headers();
  const host = (requestHeaders.get("x-forwarded-host") ?? requestHeaders.get("host") ?? "")
    .split(",")[0]
    .trim();
  const protocol = host.startsWith("localhost") || host.startsWith("127.0.0.1") ? "http" : "https";
  let baseUrl = "https://your-deployment-domain";
  try {
    if (host) baseUrl = new URL(`${protocol}://${host}`).origin;
  } catch {
    baseUrl = "https://your-deployment-domain";
  }

  return <ApiGuide baseUrl={baseUrl} />;
}
