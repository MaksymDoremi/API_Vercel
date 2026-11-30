import { Code2, Gamepad2, Music2, Palette, Rocket } from "lucide-react";
import type { WorkspaceConfig } from "@/lib/types";

const icons = {
  code: Code2,
  palette: Palette,
  gamepad: Gamepad2,
  music: Music2,
  rocket: Rocket,
};

export function WorkspaceSymbol({
  workspace,
  className,
}: {
  workspace: WorkspaceConfig;
  className?: string;
}) {
  const Icon = icons[workspace.icon];
  return <Icon aria-hidden="true" className={className} />;
}
