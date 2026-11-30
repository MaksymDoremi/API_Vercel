import type { Metadata, Viewport } from "next";
import { MemeOMeter } from "@/components/meme-o-meter";

export const metadata: Metadata = {
  title: "Meme-o-meter — Jak moc jsi online?",
  description: "Pět otázek z klasických memů, TikToku a internetových legend. Zahraj si kvíz a porovnej skóre ve třídním žebříčku.",
  applicationName: "Meme-o-meter",
};

export const viewport: Viewport = {
  width: "device-width",
  initialScale: 1,
  themeColor: "#11140f",
};

export default function MemeOMeterPage() {
  return <MemeOMeter />;
}
