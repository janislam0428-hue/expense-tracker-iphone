"use client";

import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { useEffect, useState, type MouseEvent, type ReactNode } from "react";
import { createPortal } from "react-dom";
import type { Motif } from "@/lib/city";
import { AvatarBack } from "./avatar";

/** Where each building's entrance is, as percentages of its picture. */
const DURATION_MS = 1200;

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
    router.prefetch(href);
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
              className="fixed inset-0 z-50 flex items-center justify-center overflow-hidden bg-[#f4f4f5]"
              aria-label={`Opening ${title}. Tap to skip.`}
            >
              {/* One layer: the building grows with me in front of it, then both fade away. */}
              <span className="city-enter relative block w-[min(130vw,760px)] shrink-0">
                {/* The same picture as on the map, so it is already loaded. */}
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img src={`/city/${motif}-lot.svg`} alt="" width={453} height={340} className="block h-auto w-full" />
                <AvatarBack className="absolute bottom-[2%] left-[41%] h-[34%] w-[18%]" />
              </span>
            </button>,
            document.body,
          )
        : null}
    </>
  );
}
