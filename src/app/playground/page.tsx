import type { Metadata } from "next";
import { ApiPlayground } from "@/components/api-playground";

export const metadata: Metadata = {
  title: "API Playground",
  description: "Send real requests to the Connected World classroom API and inspect each response.",
};

export default function PlaygroundPage() {
  return <ApiPlayground />;
}
