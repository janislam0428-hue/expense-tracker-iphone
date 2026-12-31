import { AvatarShapes } from "@/components/city/avatar";
import { BUILDINGS, type Motif } from "@/lib/city";

const CAPTIONS: Partial<Record<Motif, string>> = {
  mtr: "Riding around Hong Kong",
  airport: "Ready for take-off",
};

function Bus({ x, color }: { x: number; color: string }) {
  return (
    <g transform={`translate(${x} 128)`} stroke="#2a1c1c" strokeWidth="1.2">
      <rect width="96" height="46" rx="8" fill={color} />
      {[8, 30, 52, 74].map((w) => (
        <g key={w} fill="#dff1ff">
          <rect x={w} y="6" width="16" height="12" rx="2" />
          <rect x={w} y="23" width="16" height="11" rx="2" />
        </g>
      ))}
      <circle cx="22" cy="47" r="7" fill="#26222a" />
      <circle cx="74" cy="47" r="7" fill="#26222a" />
    </g>
  );
}

function Skyline({ base }: { base: number }) {
  const heights = [56, 84, 44, 100, 68, 52, 92, 60, 76, 48, 110, 64, 80, 46, 96, 58];
  return (
    <g fill="#9bb4cf">
      {heights.map((h, i) => (
        <g key={i}>
          <rect x={i * 50 + 4} y={base - h} width="38" height={h} rx="2" />
          <path d={`M${i * 50 + 12} ${base - h + 10}v${h - 18}M${i * 50 + 24} ${base - h + 10}v${h - 18}`} stroke="#eef6ff" strokeWidth="5" strokeDasharray="6 7" />
        </g>
      ))}
    </g>
  );
}

function Transport() {
  return (
    <>
      <rect width="800" height="200" fill="#cfe8f5" />
      <Skyline base={150} />
      <path d="M0 62H800" stroke="#7b8794" strokeWidth="8" />
      {/* MTR train crossing the viaduct, with me at a window */}
      <g className="scene-train">
        {[0, 132, 264].map((x) => (
          <g key={x} transform={`translate(${x} 18)`}>
            <rect width="128" height="40" rx="9" fill="#eef1f4" stroke="#2a1c1c" />
            <rect y="28" width="128" height="6" fill="#c5232f" />
            {[10, 40, 70, 100].map((w) => (
              <rect key={w} x={w} y="7" width="20" height="17" rx="2" fill="#4d6b8a" />
            ))}
          </g>
        ))}
        <rect x="170" y="21" width="52" height="30" rx="4" fill="#fff1c9" stroke="#2a1c1c" />
        <g transform="translate(196 76) scale(0.85)" clipPath="inset(0 0 45% 0)">
          <AvatarShapes />
        </g>
      </g>
      <rect y="150" width="800" height="50" fill="#666f7c" />
      <path d="M0 176H800" stroke="#fff" strokeWidth="4" strokeDasharray="28 22" />
      <g className="scene-drive">
        <Bus x={0} color="#e0483f" />
      </g>
      <g className="scene-drive scene-late">
        <Bus x={0} color="#f2b533" />
      </g>
    </>
  );
}

function Travel() {
  return (
    <>
      <rect width="800" height="200" fill="#bfe0fb" />
      <g className="scene-cloud" fill="#fff">
        <ellipse cx="140" cy="48" rx="52" ry="18" />
        <ellipse cx="520" cy="32" rx="70" ry="20" />
      </g>
      <Skyline base={156} />
      <rect y="156" width="800" height="44" fill="#737c89" />
      <path d="M0 178H800" stroke="#fff" strokeWidth="5" strokeDasharray="34 26" />
      <g className="scene-fly">
        <g stroke="#2a1c1c" strokeWidth="1.4" strokeLinejoin="round">
          <path d="M14 150L2 108H26L58 146Z" fill="#e8edf3" />
          <path d="M8 156Q10 142 40 140H170Q212 146 220 158Q204 170 168 170H40Q10 170 8 156Z" fill="#fff" />
          <path d="M20 160H206" stroke="#d8ab3c" strokeWidth="4" />
          <path d="M184 145Q204 148 210 154H184Z" fill="#35597a" />
          {[52, 74, 96, 118, 140, 162].map((x) => (
            <circle key={x} cx={x} cy="151" r="6" fill="#35597a" />
          ))}
          <path d="M84 162L52 194H76L134 162Z" fill="#cfd8e2" />
        </g>
        <rect x="96" y="142" width="42" height="22" rx="8" fill="#fff1c9" stroke="#2a1c1c" />
        <g transform="translate(117 186) scale(0.64)" clipPath="inset(0 0 45% 0)">
          <AvatarShapes />
        </g>
      </g>
    </>
  );
}

/** A moving picture for the category being viewed (or the month's biggest one). */
export function DashboardScene({ name }: { name: string }) {
  const building = BUILDINGS.find((b) => b.names.includes(name));
  if (!building) return null;
  const { motif, title } = building;

  return (
    <figure className="overflow-hidden rounded-xl border border-border bg-card">
      <div className="relative h-44 overflow-hidden sm:h-52">
        {motif === "mtr" || motif === "airport" ? (
          <svg viewBox="0 0 800 200" preserveAspectRatio="xMidYMid slice" className="size-full" aria-hidden="true">
            {motif === "mtr" ? <Transport /> : <Travel />}
          </svg>
        ) : (
          <>
            {/* Same picture, blurred, so the sides match the building's own colour. */}
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img src={`/city/${motif}.svg`} alt="" className="absolute inset-0 size-full scale-150 object-cover blur-2xl" />
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img src={`/city/${motif}.svg`} alt="" className="relative mx-auto h-full" />
            <svg viewBox="-22 -62 44 64" className="scene-stroll absolute bottom-1 h-20" aria-hidden="true">
              <AvatarShapes />
            </svg>
          </>
        )}
      </div>
      <figcaption className="px-4 py-2 text-[12.5px] text-muted-foreground">
        {title} · {name}
        {CAPTIONS[motif] ? ` · ${CAPTIONS[motif]}` : ""}
      </figcaption>
    </figure>
  );
}
