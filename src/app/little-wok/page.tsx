import type { Metadata } from "next";
import { LittleWokStore } from "@/components/little-wok-store";

export const metadata: Metadata = {
  title: "Little Wok — Chinese Kitchen",
  description: "Browse Vojta's Little Wok menu, build a bag, and place a fictional classroom order. Menu and order history are shared through Connected World.",
};

export default function LittleWokPage() {
  return <LittleWokStore />;
}
