import Link from "next/link";
import { LocaleSwitcher } from "@/components/site/LocaleSwitcher";
import { MainNav, type NavItem } from "@/components/site/MainNav";
import { MobileNav } from "@/components/site/MobileNav";
import { ThemeSwitcher } from "@/components/site/ThemeSwitcher";
import type { Locale } from "@/i18n/config";
import type { Dictionary } from "@/i18n/get-dictionary";

export function navItems(locale: Locale, dict: Dictionary): NavItem[] {
  return [
    { href: `/${locale}/gallery`, label: dict.nav.gallery },
    { href: `/${locale}/playground`, label: dict.nav.playground },
    { href: `/${locale}/posters`, label: dict.nav.posters },
    { href: `/${locale}/library`, label: dict.nav.library },
    { href: `/${locale}/about`, label: dict.nav.about },
  ];
}

export function Header({ locale, dict }: { locale: Locale; dict: Dictionary }) {
  const items = navItems(locale, dict);

  return (
    <header className="sticky top-0 z-40 border-b border-border bg-background/90 backdrop-blur-sm">
      <div className="mx-auto flex h-14 w-full max-w-6xl items-center justify-between gap-4 px-4 sm:px-6">
        <Link
          href={`/${locale}`}
          translate="no"
          className="flex items-baseline gap-2 font-mono text-sm font-medium tracking-[0.18em] uppercase"
        >
          <span aria-hidden="true" className="text-accent">
            ◆
          </span>
          {dict.site.name}
        </Link>

        <MainNav items={items} className="hidden md:flex" />

        <div className="flex items-center gap-1.5">
          <ThemeSwitcher label={dict.common.theme} />
          <LocaleSwitcher label={dict.common.language} />
          <MobileNav
            items={items}
            openLabel={dict.common.menu}
            closeLabel={dict.common.closeMenu}
            siteName={dict.site.name}
          />
        </div>
      </div>
    </header>
  );
}
