// Original 2.5D illustrations, one per building. No brand logos or artwork.
import type { Motif } from "@/lib/city";
import { Avatar } from "./avatar";

type Palette = { sky: string; roof: string; left: string; right: string };

const PALETTES: Record<Motif, Palette> = {
  coffee: { sky: "#f6e9da", roof: "#a9714b", left: "#e8c9a6", right: "#cda57d" },
  bar: { sky: "#2f2a4a", roof: "#7a4f8f", left: "#5b4a78", right: "#46385f" },
  skincare: { sky: "#fdeef2", roof: "#f0a3b8", left: "#fbdbe3", right: "#efc0cd" },
  cosmetics: { sky: "#fbe9ef", roof: "#c9446b", left: "#f3b8c8", right: "#e092a8" },
  clothing: { sky: "#e8f3ec", roof: "#4f9274", left: "#bfe0cf", right: "#98c6b0" },
  mall: { sky: "#e8f1fb", roof: "#5b86c4", left: "#cfe0f5", right: "#a9c2e4" },
  food: { sky: "#fff1de", roof: "#e8833a", left: "#ffd8a8", right: "#f2b877" },
  mtr: { sky: "#e3f4f6", roof: "#2f8f9d", left: "#bfe3e8", right: "#93cbd3" },
  airport: { sky: "#cfe8fb", roof: "#8aa0b8", left: "#dbe4ee", right: "#b8c6d6" },
  groceries: { sky: "#eef6e2", roof: "#6f9f3c", left: "#d3e8b5", right: "#b2d189" },
  gathering: { sky: "#efeafb", roof: "#7c6bc4", left: "#d6cdf2", right: "#b9ace4" },
  gift: { sky: "#fdecea", roof: "#d8574c", left: "#f7c3bd", right: "#e99f97" },
  bills: { sky: "#fbf5da", roof: "#c79a2b", left: "#f2e2a4", right: "#dfc774" },
  subscription: { sky: "#eceff2", roof: "#69778a", left: "#cdd5df", right: "#aab5c3" },
  vault: { sky: "#2b2417", roof: "#e6b93c", left: "#c99a24", right: "#a67c16" },
};

/** A simple isometric block. (x, y) is the bottom front corner. */
function Block({ x, y, w, h, p }: { x: number; y: number; w: number; h: number; p: Palette }) {
  const d = w / 2;
  return (
    <g>
      <path d={`M${x} ${y}l${-w}${-d}v${-h}l${w} ${d}Z`} fill={p.left} />
      <path d={`M${x} ${y}l${w}${-d}v${-h}l${-w} ${d}Z`} fill={p.right} />
      <path d={`M${x} ${y - h}l${-w}${-d}l${w}${-d}l${w} ${d}Z`} fill={p.roof} />
    </g>
  );
}

function Windows({ x, y, rows }: { x: number; y: number; rows: number }) {
  return (
    <g fill="#fff" opacity="0.75">
      {Array.from({ length: rows }, (_, r) =>
        [0, 1, 2].map((c) => (
          <path key={`${r}-${c}`} d={`M${x - 44 + c * 14} ${y - 40 + c * 7 - r * 18}l8 4v9l-8-4Z`} />
        )),
      )}
    </g>
  );
}

function Door({ x, y }: { x: number; y: number }) {
  return <path d={`M${x + 16} ${y - 8}l16-8v-24l-16 8Z`} fill="#4a372c" />;
}

function motifArt(motif: Motif) {
  switch (motif) {
    case "coffee":
      return (
        <g>
          <path d="M84 30h30v16a15 15 0 0 1-30 0Z" fill="#fff" />
          <path d="M114 34a8 8 0 0 1 0 15" stroke="#fff" strokeWidth="4" fill="none" />
          <path d="M93 25q-5-6 0-12M104 25q-5-6 0-12" stroke="#a9714b" strokeWidth="2.5" fill="none" strokeLinecap="round" />
          {[[28, 128, -30], [44, 138, 20], [166, 130, 35], [180, 120, -15]].map(([cx, cy, r]) => (
            <g key={cx} transform={`rotate(${r} ${cx} ${cy})`}>
              <ellipse cx={cx} cy={cy} rx="7" ry="10" fill="#6b3f24" />
              <path d={`M${cx} ${cy - 9}q5 9 0 18`} stroke="#d8b08c" strokeWidth="1.6" fill="none" />
            </g>
          ))}
        </g>
      );
    case "bar":
      return (
        <g>
          <path d="M80 20h40L100 40Z" fill="#8fe3d4" />
          <path d="M100 40v12M90 52h20" stroke="#8fe3d4" strokeWidth="3" />
          <circle cx="112" cy="22" r="5" fill="#ff8f6b" />
          <path d="M22 118l52 26v-16L22 102Z" fill="#8a5a3c" />
          {[30, 44, 58].map((bx, i) => (
            <rect key={bx} x={bx} y={90 + i * 7} width="6" height="18" rx="2" fill={["#7ccf8a", "#f2c14e", "#e4637c"][i]} />
          ))}
        </g>
      );
    case "skincare":
      return (
        <g>
          <rect x="86" y="22" width="28" height="34" rx="8" fill="#fff" />
          <rect x="94" y="12" width="12" height="10" rx="2" fill="#c96f88" />
          <circle cx="100" cy="40" r="6" fill="#f0a3b8" />
          <rect x="166" y="112" width="14" height="24" rx="5" fill="#fff" />
          <rect x="22" y="118" width="18" height="14" rx="5" fill="#fff" />
        </g>
      );
    case "cosmetics":
      return (
        <g>
          <rect x="90" y="36" width="20" height="22" rx="2" fill="#2f2a2a" />
          <rect x="93" y="28" width="14" height="10" fill="#e6b93c" />
          <path d="M93 28V14l14 6v8Z" fill="#c9234f" />
          <circle cx="32" cy="126" r="11" fill="#2f2a2a" />
          <circle cx="32" cy="126" r="7" fill="#f3b8c8" />
        </g>
      );
    case "clothing":
      return (
        <g>
          <path d="M88 22l8-5q4 6 8 0l8 5 9 10-9 7v20H88V39l-9-7Z" fill="#fff" />
          <path d="M20 98h34M24 98v34M50 98v34" stroke="#4a5a52" strokeWidth="2.5" />
          <path d="M30 100l-4 22h12l-4-22Z" fill="#e4637c" />
          <path d="M44 100l-4 18h10l-2-18Z" fill="#5b86c4" />
        </g>
      );
    case "mall":
      return (
        <g>
          <path d="M82 34h36l-3 26H85Z" fill="#fff" />
          <path d="M91 36v-6a9 9 0 0 1 18 0v6" stroke="#5b86c4" strokeWidth="3" fill="none" />
          <path d="M162 118h18l-2 20h-14Z" fill="#e4637c" />
          <path d="M22 122h16l-2 18H24Z" fill="#f2c14e" />
        </g>
      );
    case "food":
      return (
        <g>
          <path d="M76 38h48a24 20 0 0 1-48 0Z" fill="#fff" />
          <path d="M88 36q4-10 12 0q8-12 14 0" fill="#f2c14e" />
          <path d="M104 34l20-22M112 36l20-20" stroke="#8a5a3c" strokeWidth="3" strokeLinecap="round" />
          {[30, 170].map((cx) => (
            <g key={cx}>
              <ellipse cx={cx} cy="126" rx="18" ry="9" fill="#fff" />
              <ellipse cx={cx} cy="124" rx="9" ry="4" fill="#e8833a" />
              <path d={`M${cx} 135v9`} stroke="#8a5a3c" strokeWidth="3" />
            </g>
          ))}
        </g>
      );
    case "mtr":
      return (
        <g>
          <path d="M8 140L192 140" stroke="#5d6b70" strokeWidth="4" />
          <rect x="18" y="94" width="164" height="42" rx="14" fill="#d9434b" />
          {[30, 62, 126, 158].map((wx) => (
            <rect key={wx} x={wx} y="102" width="18" height="16" rx="3" fill="#dff3fb" />
          ))}
          <rect x="84" y="98" width="34" height="36" rx="3" fill="#fff" />
          <Avatar x={101} y={134} scale={0.68} />
        </g>
      );
    case "airport":
      return (
        <g>
          <path d="M0 150L130 108h60L90 150Z" fill="#59626d" />
          <path d="M42 146l24-8M82 133l24-8M122 120l24-8" stroke="#fff" strokeWidth="3" />
          <path d="M22 62q10-20 46-20h84q26 2 30 14q-8 14-34 14H62q-30 0-40-8Z" fill="#fff" stroke="#8aa0b8" strokeWidth="1.5" />
          <path d="M22 62L10 30l22 2 20 14Z" fill="#c9a227" />
          <path d="M84 62l-28 34 20 2 44-34Z" fill="#dbe4ee" stroke="#8aa0b8" strokeWidth="1.5" />
          <circle cx="146" cy="56" r="13" fill="#bfe3f5" />
          <Avatar x={146} y={76} scale={0.55} />
          {[72, 90, 108].map((wx) => (
            <circle key={wx} cx={wx} cy="54" r="4" fill="#5b86c4" />
          ))}
        </g>
      );
    case "groceries":
      return (
        <g>
          <path d="M80 36h40l-5 22H85Z" fill="#c98b4b" />
          <circle cx="90" cy="33" r="7" fill="#e4572e" />
          <circle cx="102" cy="30" r="8" fill="#f2c14e" />
          <path d="M112 36q-2-16 10-20q2 14-10 20" fill="#4f9274" />
        </g>
      );
    case "gathering":
      return (
        <g>
          {[[80, "#e4637c"], [100, "#f2c14e"], [120, "#4f9274"]].map(([cx, c]) => (
            <g key={String(cx)} fill={String(c)}>
              <circle cx={Number(cx)} cy="30" r="8" />
              <path d={`M${Number(cx) - 10} 56a10 16 0 0 1 20 0Z`} />
            </g>
          ))}
        </g>
      );
    case "gift":
      return (
        <g>
          <rect x="82" y="32" width="36" height="28" fill="#fff" />
          <path d="M100 32v28M82 42h36" stroke="#d8574c" strokeWidth="5" />
          <path d="M100 32q-18-18-20-6q4 8 20 6q18-18 20-6q-4 8-20 6" fill="#d8574c" />
        </g>
      );
    case "bills":
      return (
        <g>
          <path d="M84 14h32v46l-6-4-5 4-5-4-5 4-5-4-6 4Z" fill="#fff" />
          <path d="M90 24h20M90 32h20M90 40h12" stroke="#c79a2b" strokeWidth="3" />
        </g>
      );
    case "subscription":
      return (
        <g>
          <rect x="80" y="22" width="40" height="30" rx="5" fill="#fff" />
          <path d="M94 29l16 8-16 8Z" fill="#69778a" />
          <path d="M92 60h16" stroke="#69778a" strokeWidth="4" />
        </g>
      );
    case "vault":
      return (
        <g>
          <circle cx="100" cy="42" r="24" fill="#f4d36b" stroke="#8a6410" strokeWidth="4" />
          <circle cx="100" cy="42" r="8" fill="#8a6410" />
          <path d="M100 22v40M80 42h40M86 28l28 28M114 28L86 56" stroke="#8a6410" strokeWidth="2.5" />
          {[[24, 128], [40, 128], [32, 119], [160, 128]].map(([bx, by]) => (
            <path key={`${bx}-${by}`} d={`M${bx} ${by + 8}l3-8h10l3 8Z`} fill="#f4d36b" />
          ))}
        </g>
      );
  }
}

export function BuildingArt({ motif, here = false }: { motif: Motif; here?: boolean }) {
  const p = PALETTES[motif];
  const scenic = motif === "airport";
  return (
    <svg viewBox="0 0 200 150" className="block h-auto w-full" aria-hidden="true">
      <rect width="200" height="150" fill={p.sky} />
      <path d="M100 82L196 126L100 170L4 126Z" fill="#000" opacity="0.07" />
      {scenic ? null : (
        <>
          <Block x={100} y={136} w={52} h={52} p={p} />
          {motif === "mtr" ? null : <Windows x={100} y={136} rows={2} />}
          {motif === "mtr" ? null : <Door x={100} y={136} />}
        </>
      )}
      {motifArt(motif)}
      {here ? <Avatar x={178} y={146} scale={0.95} /> : null}
    </svg>
  );
}
