"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useEffect, useState, type CSSProperties, type MouseEvent, type ReactNode } from "react";
import { createPortal } from "react-dom";
import type { Motif } from "@/lib/city";
import { Avatar } from "./avatar";

/** Where each building's entrance is, as percentages of its picture. */
const DOORS: Record<Motif, [number, number]> = {
  coffee: [50, 66], bar: [52, 62], skincare: [50, 66], cosmetics: [50, 66], clothing: [50, 68],
  mall: [49, 70], food: [46, 68], mtr: [40, 60], airport: [46, 60], groceries: [52, 68],
  gathering: [50, 68], gift: [52, 70], bills: [46, 68], subscription: [46, 70], vault: [46, 70],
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
                <img src={`/city/${motif}.webp`} alt="" className="city-zoom block aspect-[4/3] w-full" />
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
