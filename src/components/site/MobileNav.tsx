"use client";

import { Menu } from "lucide-react";
import Link from "next/link";
import { useState } from "react";
import type { NavItem } from "@/components/site/MainNav";
import { Button } from "@/components/ui/button";
import {
  Sheet,
  SheetContent,
  SheetHeader,
  SheetTitle,
  SheetTrigger,
} from "@/components/ui/sheet";

export function MobileNav({
  items,
  openLabel,
  closeLabel,
  siteName,
}: {
  items: NavItem[];
  openLabel: string;
  closeLabel: string;
  siteName: string;
}) {
  const [open, setOpen] = useState(false);

  return (
    <Sheet open={open} onOpenChange={setOpen}>
      <SheetTrigger
        render={
          <Button variant="ghost" size="icon" className="md:hidden">
            <Menu aria-hidden="true" />
            <span className="sr-only">{openLabel}</span>
          </Button>
        }
      />
      <SheetContent
        side="right"
        aria-describedby={undefined}
        closeLabel={closeLabel}
        className="overscroll-contain"
      >
        <SheetHeader>
          <SheetTitle className="font-mono text-sm tracking-[0.18em] uppercase">
            {siteName}
          </SheetTitle>
        </SheetHeader>
        <nav className="flex flex-col gap-1 px-4">
          {items.map((item) => (
            <Link
              key={item.href}
              href={item.href}
              onClick={() => setOpen(false)}
              className="border-b border-border py-3 font-serif text-2xl"
            >
              {item.label}
            </Link>
          ))}
        </nav>
      </SheetContent>
    </Sheet>
  );
}
