import type { Metadata, Viewport } from "next";
import { PaddockMarketplace } from "@/components/paddock-marketplace";

export const metadata: Metadata = {
  title: "Paddock — Motorsport roster",
  description: "Explore drivers and teams across Formula 1, WEC, WRC, MotoGP, GT World Challenge and DTM, powered by the Connected World API.",
  applicationName: "Paddock",
};

export const viewport: Viewport = {
  width: "device-width",
  initialScale: 1,
  themeColor: "#f2efe8",
};

export default function PaddockPage() {
  return <PaddockMarketplace />;
}
