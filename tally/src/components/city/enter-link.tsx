"use client";

import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { useEffect, useState, type MouseEvent, type ReactNode } from "react";
import { createPortal } from "react-dom";
import type { Motif } from "@/lib/city";
import { AvatarBack } from "./avatar";

/** Where each building's entrance is, as percentages of its picture. */
const DURATION_MS = 1300;

type Props = { href: string; motif: Motif; title: string; className?: string; children: ReactNode };

/** A link that first zooms into the building, seen over my shoulder. */
export function EnterLink({ href, motif, title, className, children }: Props) {
  const router = useRouter();
  const pathname = usePathname();
  // Remember where the click happened, so the overlay can never linger on the next page.
  const [from, setFrom] = useState<string | null>(null);
  const entering = from === pathname;

  useEffect(() => {
    if (!entering) return;
    const timer = setTimeout(() => router.push(href), DURATION_MS);
    // Also runs when the page is hidden, so the overlay is gone when you come back.
    return () => {
      clearTimeout(timer);
      setFrom(null);
    };
  }, [entering, href, router]);

  function onClick(e: MouseEvent) {
    if (e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    e.preventDefault();
    setFrom(pathname);
  }

  return (
    <>
      <Link href={href} onClick={onClick} className={className}>
        {children}
      </Link>
      {entering
        ? createPortal(
            <button
              type="button"
              onClick={() => router.push(href)}
              className="city-fade fixed inset-0 z-50 overflow-hidden bg-[#f4f4f5]"
              aria-label={`Opening ${title}. Tap to skip.`}
            >
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img src={`/city/${motif}.svg`} alt="" className="city-zoom absolute top-1/2 left-1/2 w-[min(100vw,640px)] -translate-x-1/2 -translate-y-1/2" />
              <AvatarBack className="city-back absolute bottom-[8%] left-1/2 h-[30%] -translate-x-1/2" />
            </button>,
            document.body,
          )
        : null}
    </>
  );
}
