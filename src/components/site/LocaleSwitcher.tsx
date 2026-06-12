"use client";

import { usePathname, useRouter } from "next/navigation";
import { Button } from "@/components/ui/button";
import { isLocale, locales, localeNames, type Locale } from "@/i18n/config";

function currentLocaleOf(pathname: string): Locale {
  const first = pathname.split("/")[1];
  return isLocale(first) ? first : "en";
}

export function LocaleSwitcher({ label }: { label: string }) {
  const pathname = usePathname();
  const router = useRouter();
  const current = currentLocaleOf(pathname);

  function switchTo(locale: Locale) {
    if (locale === current) return;
    const segments = pathname.split("/");
    segments[1] = locale;
    // Keep ?seed=… and friends so the exact artwork state survives the switch.
    router.push(segments.join("/") + window.location.search);
  }

  return (
    <div
      role="group"
      aria-label={label}
      className="flex items-center rounded-md border border-border"
    >
      {locales.map((locale) => (
        <Button
          key={locale}
          variant="ghost"
          size="xs"
          lang={locale}
          aria-pressed={locale === current}
          aria-label={localeNames[locale]}
          onClick={() => switchTo(locale)}
          className={
            locale === current
              ? "rounded-sm bg-muted font-mono uppercase"
              : "rounded-sm font-mono uppercase text-muted-foreground"
          }
        >
          {locale}
        </Button>
      ))}
    </div>
  );
}
