import Link from "next/link";
import { Braces, CircleHelp, Code2, Radio } from "lucide-react";

const navigation = [
  { href: "/", label: "Workspaces" },
  { href: "/vroom", label: "Vroom" },
  { href: "/paddock", label: "Paddock" },
  { href: "/meme-o-meter", label: "Meme-o-meter" },
  { href: "/playground", label: "API playground" },
  { href: "/docs", label: "API guide" },
];

export function AppHeader() {
  return (
    <>
      <a
        href="#main-content"
        className="sr-only z-50 rounded-md bg-primary px-4 py-2 text-sm font-semibold text-primary-foreground focus:not-sr-only focus:fixed focus:left-4 focus:top-4"
      >
        Skip to content
      </a>
      <header className="sticky top-0 z-40 border-b border-border/70 bg-background/85 backdrop-blur-xl">
        <nav
          aria-label="Main navigation"
          className="mx-auto flex max-w-7xl items-center justify-between gap-5 px-5 py-4 sm:px-8"
        >
          <Link href="/" className="group flex shrink-0 items-center gap-3" aria-label="Connected World home">
            <span className="flex size-10 items-center justify-center rounded-2xl border border-primary/20 bg-primary/10 text-primary transition-transform group-hover:rotate-[-6deg]">
              <Braces aria-hidden="true" />
            </span>
            <span className="flex flex-col">
              <span className="text-sm font-semibold tracking-tight">Connected World</span>
              <span className="text-[11px] tracking-[0.18em] text-muted-foreground uppercase">Workshop network</span>
            </span>
          </Link>

          <div className="hidden items-center gap-1 rounded-full border border-border/70 bg-card/70 p-1 md:flex">
            {navigation.map((item) => (
              <Link
                key={item.href}
                href={item.href}
                className="rounded-full px-3 py-2 text-xs font-medium text-muted-foreground transition-colors hover:bg-white/5 hover:text-foreground sm:px-4 sm:text-sm"
              >
                {item.label}
              </Link>
            ))}
          </div>
          <Link href="/vroom" className="rounded-full border border-primary/20 bg-primary/10 px-3 py-2 text-xs font-semibold text-primary md:hidden">Vroom</Link>

          <div className="hidden items-center gap-2 rounded-full border border-border/70 bg-card/70 px-3 py-2 text-xs text-muted-foreground md:flex">
            <Radio aria-hidden="true" className="size-3.5 text-primary" />
            <span>Shared database</span>
          </div>
        </nav>
      </header>
    </>
  );
}

export function PageEyebrow({ children }: { children: React.ReactNode }) {
  return (
    <div className="inline-flex items-center gap-2 rounded-full border border-border/80 bg-card/70 px-3 py-1.5 text-xs font-medium text-muted-foreground">
      <Code2 aria-hidden="true" className="size-3.5 text-primary" />
      {children}
    </div>
  );
}

export function HelpLink({ href, children }: { href: string; children: React.ReactNode }) {
  return (
    <Link href={href} className="inline-flex items-center gap-2 text-sm font-medium text-primary transition-colors hover:text-primary/80">
      <CircleHelp aria-hidden="true" className="size-4" />
      {children}
    </Link>
  );
}
