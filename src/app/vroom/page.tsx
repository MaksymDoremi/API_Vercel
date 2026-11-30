import type { Metadata, Viewport } from "next";
import { VroomMarketplace } from "@/components/vroom-marketplace";

export const metadata: Metadata = {
  title: "Vroom — auta, co mají příběh",
  description: "Responzivní tržiště ojetých aut Ondřeje. Procházejte nabídku, přidávejte inzeráty a posílejte cenové nabídky přes Connected World API.",
  applicationName: "Vroom",
};

export const viewport: Viewport = {
  width: "device-width",
  initialScale: 1,
  themeColor: "#f4f2ec",
};

export default function VroomPage() {
  return <VroomMarketplace />;
}
