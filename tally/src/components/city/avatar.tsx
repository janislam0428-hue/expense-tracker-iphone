import type { CSSProperties } from "react";

// "Me": beret, long wavy hair, trench coat, no facial features, as in my reference art.
export function AvatarShapes() {
  return (
    <g stroke="#3a2a22" strokeWidth="0.9" strokeLinejoin="round">
      {/* hair behind */}
      <path d="M0-55C-13-55-18-45-17-35C-16-30-21-26-17-22C-15-18-19-14-13-12C-9-11-7-14-6-17H6C7-14 9-11 13-12C19-14 15-18 17-22C21-26 16-30 17-35C18-45 13-55 0-55Z" fill="#3b2f2e" />
      {/* boots, dress, coat */}
      <path d="M-5-4v4h4v-4M1-4v4h4v-4" fill="#7a5238" />
      <path d="M-7-22H7L9-4H-9Z" fill="#4a332b" />
      <path d="M-7-23L-12-4H-4L-2-22ZM7-23L12-4H4L2-22Z" fill="#e3c9a0" />
      <path d="M-7-22Q-13-18-14-9L-11-8L-6-18M7-22Q13-18 14-9L11-8L6-18" fill="#e3c9a0" />
      <path d="M-5-23Q0-18 5-23L4-25H-4Z" fill="#5a3d31" />
      {/* bag */}
      <path d="M6-19L11-12" fill="none" />
      <path d="M8-13h8v7q-4 2-8 0Z" fill="#3f302c" />
      {/* face, fringe, beret */}
      <ellipse cx="0" cy="-35" rx="12" ry="11.5" fill="#f9dcc0" />
      <path d="M-12-35C-13-49 11-51 12-36C7-38 3-42 2-46C-1-40-6-37-12-35Z" fill="#3b2f2e" />
      <path d="M-15-47C-15-58 12-62 16-50C18-44 12-44 4-47C-4-49-14-42-15-47Z" fill="#33292b" />
      <path d="M5-57l2-3" fill="none" strokeWidth="1.6" />
    </g>
  );
}

export function Avatar({ className, style }: { className?: string; style?: CSSProperties }) {
  return (
    <svg viewBox="-22 -62 44 64" className={className} style={style} aria-hidden="true">
      <AvatarShapes />
    </svg>
  );
}

/** Me from behind: hair, beret and coat, no face. */
export function AvatarBack({ className, style }: { className?: string; style?: CSSProperties }) {
  return (
    <svg viewBox="-22 -62 44 64" className={className} style={style} aria-hidden="true">
      <g stroke="#3a2a22" strokeWidth="0.9" strokeLinejoin="round">
        <path d="M-5-6v6h4v-6M1-6v6h4v-6" fill="#7a5238" />
        <path d="M-9-28Q0-32 9-28L10-18L14-5Q0-2-14-5L-10-18Z" fill="#e3c9a0" />
        <path d="M-10-27Q-15-20-15-10L-11-9L-9-20M10-27Q15-20 15-10L11-9L9-20" fill="#e3c9a0" />
        <path d="M-10-18Q0-16 10-18L10.4-15Q0-13-10.4-15Z" fill="#b8935f" />
        <path d="M0-14V-4" fill="none" />
        <path d="M0-55C-13-55-18-45-17-35C-16-30-21-26-17-22C-15-18-19-16-12-14C-8-13-6-17-3-16C0-14 2-14 4-16C7-18 9-13 13-14C19-16 15-19 17-22C21-26 16-30 17-35C18-45 13-55 0-55Z" fill="#3b2f2e" />
        <path d="M-15-45C-16-58 12-62 16-49C18-42 8-42 0-44C-7-45-14-40-15-45Z" fill="#33292b" />
        <path d="M5-57l2-3" fill="none" strokeWidth="1.6" />
      </g>
    </svg>
  );
}
