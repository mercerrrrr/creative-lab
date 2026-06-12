import Link from "next/link";
import { navItems } from "@/components/site/Header";
import type { Locale } from "@/i18n/config";
import type { Dictionary } from "@/i18n/get-dictionary";

export function Footer({ locale, dict }: { locale: Locale; dict: Dictionary }) {
  const items = navItems(locale, dict);

  return (
    <footer className="border-t border-border">
      <div className="mx-auto grid w-full max-w-6xl gap-8 px-4 py-10 sm:px-6 md:grid-cols-3">
        <div className="space-y-2">
          <p className="font-mono text-sm tracking-[0.18em] uppercase">
            <span aria-hidden="true" className="text-accent">
              ◆
            </span>{" "}
            {dict.site.name}
          </p>
          <p className="text-sm text-muted-foreground">{dict.footer.tagline}</p>
        </div>
        <nav
          aria-label={dict.common.menu}
          className="flex flex-col items-start gap-2"
        >
          {items.map((item) => (
            <Link
              key={item.href}
              href={item.href}
              className="text-sm text-muted-foreground transition-colors hover:text-foreground"
            >
              {item.label}
            </Link>
          ))}
        </nav>
        <div className="space-y-2 md:text-right">
          <p className="text-sm text-muted-foreground">{dict.footer.source}</p>
          <p className="lab-label">{dict.about.claudeTitle}</p>
        </div>
      </div>
    </footer>
  );
}
