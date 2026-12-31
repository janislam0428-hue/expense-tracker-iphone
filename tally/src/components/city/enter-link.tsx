"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useEffect, useState, type CSSProperties, type MouseEvent, type ReactNode } from "react";
import { createPortal } from "react-dom";
import type { Motif } from "@/lib/city";
import { Avatar } from "./avatar";

/** Where each building's entrance is, as percentages of its picture. */
const DOORS: Record<Motif, [number, number]> = {
  coffee: [54, 65], bar: [53, 66], skincare: [38, 64], cosmetics: [38, 64], clothing: [38, 64],
  mall: [38, 64], food: [39, 64], mtr: [44, 69], airport: [44, 69], groceries: [38, 64],
  gathering: [43, 56], gift: [38, 64], bills: [38, 64], subscription: [38, 64], vault: [39, 64],
};
const DURATION_MS = 1500;

type Props = { href: string; motif: Motif; title: string; className?: string; children: ReactNode };

/** A link that first shows "me" walking into the building. */
export function EnterLink({ href, motif, title, className, children }: Props) {
  const router = useRouter();
  const [entering, setEntering] = useState(false);

  useEffect(() => {
    if (!entering) return;
    const timer = setTimeout(() => router.push(href), DURATION_MS);
    // Also runs when the page is hidden, so the overlay is gone when you come back.
    return () => {
      clearTimeout(timer);
      setEntering(false);
    };
  }, [entering, href, router]);

  function onClick(e: MouseEvent) {
    if (e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    e.preventDefault();
    setEntering(true);
  }

  const [x, y] = DOORS[motif];
  const door = { "--door-x": `${x}%`, "--door-y": `${y}%` } as CSSProperties;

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
              className="city-fade fixed inset-0 z-50 grid place-content-center gap-4 bg-black/80 p-4 text-white"
              aria-label={`Entering ${title}. Tap to skip.`}
            >
              <span className="relative block w-[min(92vw,520px)] overflow-hidden rounded-2xl" style={door}>
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img src={`/city/${motif}.svg`} alt="" className="city-zoom block aspect-[4/3] w-full" />
                <Avatar className="city-walk absolute h-[34%] -translate-x-1/2 -translate-y-full" />
              </span>
              <span className="text-center text-[15px] font-medium">Entering {title}…</span>
            </button>,
            document.body,
          )
        : null}
    </>
  );
}
