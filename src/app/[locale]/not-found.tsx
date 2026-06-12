import Link from "next/link";
import { Button } from "@/components/ui/button";
import { defaultLocale } from "@/i18n/config";
import { getDictionary } from "@/i18n/get-dictionary";

export default function NotFound() {
  // not-found.tsx receives no params; default to English copy.
  const dict = getDictionary(defaultLocale);

  return (
    <div className="mx-auto grid min-h-[60svh] w-full max-w-6xl content-center gap-4 px-4 sm:px-6">
      <p className="lab-label">404</p>
      <h1 className="font-serif text-4xl text-balance sm:text-6xl">{dict.notFound.title}</h1>
      <p className="max-w-md text-pretty text-muted-foreground">{dict.notFound.text}</p>
      <div>
        <Button render={<Link href={`/${defaultLocale}`} />} variant="outline">
          {dict.notFound.backHome}
        </Button>
      </div>
    </div>
  );
}
