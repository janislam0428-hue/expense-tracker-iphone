// Building pictures live in public/city, one per motif.
import type { Motif } from "@/lib/city";
import { Avatar } from "./avatar";

export function BuildingArt({ motif, here = false }: { motif: Motif; here?: boolean }) {
  return (
    <span className="relative block aspect-[4/3] w-full">
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img src={`/city/${motif}.webp`} alt="" width={288} height={216} className="block h-full w-full object-cover" />
      {here ? <Avatar className="absolute right-[3%] bottom-[3%] h-[38%] drop-shadow-md" /> : null}
    </span>
  );
}
