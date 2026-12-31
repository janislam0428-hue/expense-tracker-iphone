// "Me": petite, big eyes, long wavy hair. Drawn around (0,0) = the feet.
export function Avatar({ x, y, scale = 1 }: { x: number; y: number; scale?: number }) {
  return (
    <g transform={`translate(${x} ${y}) scale(${scale})`}>
      <path
        d="M0-50C-13-50-16-39-15-31C-14-27-18-24-15-20C-13-17-17-13-12-10C-9-8-6-11-5-14L5-14C6-11 9-8 12-10C17-13 13-17 15-20C18-24 14-27 15-31C16-39 13-50 0-50Z"
        fill="#3b2318"
      />
      <path d="M-4-16L4-16L9-4L-9-4Z" fill="#e4637c" />
      <path d="M-4-4V0M4-4V0" stroke="#f3c7a6" strokeWidth="3" strokeLinecap="round" />
      <circle cx="0" cy="-31" r="12" fill="#f8d3b5" />
      <path d="M-12-32C-11-46 11-46 12-32C6-33 1-37-1-41C-3-36-7-33-12-32Z" fill="#3b2318" />
      <ellipse cx="-4.6" cy="-29" rx="2.9" ry="3.5" fill="#2a1a12" />
      <ellipse cx="4.6" cy="-29" rx="2.9" ry="3.5" fill="#2a1a12" />
      <circle cx="-3.6" cy="-30.4" r="1.2" fill="#fff" />
      <circle cx="5.6" cy="-30.4" r="1.2" fill="#fff" />
      <path d="M-2.5-23.5Q0-21.5 2.5-23.5" stroke="#b4475a" strokeWidth="1.2" fill="none" strokeLinecap="round" />
    </g>
  );
}
