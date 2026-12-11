"use client";

import { useId, type ReactNode } from "react";

/*
 * Original "sticker" illustrations (no background) that float around the
 * sections: cameras, recorder, router, laptop, phone, plane, shield, chart,
 * tools, cable. Hand-drawn SVG: crisp at any size, a few KB, no photos.
 * Small parts carry classes (.pr-led, .pr-wave, .pr-head …) that the CSS
 * animates.
 */

export type PropKind = "bullet" | "dome" | "nvr" | "router" | "laptop" | "phone" | "plane" | "shield" | "chart" | "tools" | "cable";

const useSid = () => "p" + useId().replace(/[^a-zA-Z0-9]/g, "");

function Svg({ vb, children, label }: { vb: string; children: ReactNode; label?: string }) {
  return (
    <svg viewBox={vb} className="prop__svg" role={label ? "img" : undefined} aria-label={label} aria-hidden={label ? undefined : true}>
      {children}
    </svg>
  );
}

/** Bullet camera on a wall bracket. The head (.pr-head) can turn to follow the cursor. */
function Bullet() {
  const id = useSid();
  return (
    <Svg vb="0 0 260 180">
      <defs>
        <linearGradient id={`${id}b`} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#ffffff" />
          <stop offset="0.55" stopColor="#eef1f7" />
          <stop offset="1" stopColor="#b9c2d4" />
        </linearGradient>
        <linearGradient id={`${id}s`} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#ffffff" />
          <stop offset="1" stopColor="#d5dbe7" />
        </linearGradient>
        <radialGradient id={`${id}l`} cx="0.4" cy="0.35" r="0.7">
          <stop offset="0" stopColor="#6d7dff" />
          <stop offset="0.35" stopColor="#2a2f8f" />
          <stop offset="1" stopColor="#04050b" />
        </radialGradient>
      </defs>
      <ellipse cx="112" cy="170" rx="70" ry="6" fill="#000" opacity="0.12" />
      {/* wall plate + arm */}
      <rect x="78" y="146" width="68" height="16" rx="5" fill={`url(#${id}s)`} stroke="#aab3c6" />
      <path d="M104 148 L104 120 Q104 110 114 110 L120 110 L120 148 Z" fill={`url(#${id}b)`} stroke="#aab3c6" />
      <g className="pr-head" style={{ transformOrigin: "112px 112px" }}>
        {/* body */}
        <rect x="36" y="60" width="170" height="56" rx="18" fill={`url(#${id}b)`} stroke="#a9b2c5" />
        {/* sun shield */}
        <path d="M26 58 Q26 44 40 44 L214 44 Q226 44 228 56 L230 66 L30 66 Z" fill={`url(#${id}s)`} stroke="#a9b2c5" />
        {/* front ring */}
        <rect x="196" y="62" width="30" height="52" rx="12" fill="#1a1d2b" />
        <circle cx="212" cy="88" r="18" fill={`url(#${id}l)`} />
        <circle cx="212" cy="88" r="18" fill="none" stroke="#3b4157" strokeWidth="3" />
        <circle cx="206" cy="82" r="5" fill="#fff" opacity="0.7" />
        {/* IR LEDs */}
        <g className="pr-ir" fill="#ff4d6d">
          <circle cx="200" cy="70" r="1.8" />
          <circle cx="224" cy="70" r="1.8" />
          <circle cx="200" cy="106" r="1.8" />
          <circle cx="224" cy="106" r="1.8" />
        </g>
        {/* brand stripe + REC */}
        <rect x="56" y="98" width="60" height="4" rx="2" fill="var(--accent)" />
        <circle className="pr-led" cx="62" cy="80" r="4.5" fill="#ff3b3b" />
        <rect x="74" y="77" width="44" height="6" rx="3" fill="#cdd3df" />
      </g>
    </Svg>
  );
}

/** Ceiling dome camera, seen from slightly below. */
function Dome() {
  const id = useSid();
  return (
    <Svg vb="0 0 200 190">
      <defs>
        <linearGradient id={`${id}h`} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#ffffff" />
          <stop offset="1" stopColor="#c9d0de" />
        </linearGradient>
        <radialGradient id={`${id}d`} cx="0.35" cy="0.25" r="0.9">
          <stop offset="0" stopColor="#5a6488" />
          <stop offset="0.5" stopColor="#1a1e30" />
          <stop offset="1" stopColor="#07080f" />
        </radialGradient>
        <radialGradient id={`${id}l`} cx="0.4" cy="0.35" r="0.7">
          <stop offset="0" stopColor="#8b5cff" />
          <stop offset="0.4" stopColor="#2b2380" />
          <stop offset="1" stopColor="#030308" />
        </radialGradient>
      </defs>
      <ellipse cx="100" cy="182" rx="56" ry="5" fill="#000" opacity="0.1" />
      <ellipse cx="100" cy="46" rx="84" ry="20" fill={`url(#${id}h)`} stroke="#a9b2c5" />
      <path d="M22 50 L22 74 Q100 100 178 74 L178 50 Q100 76 22 50 Z" fill={`url(#${id}h)`} stroke="#a9b2c5" />
      <path d="M32 78 A68 68 0 0 0 168 78 Q100 98 32 78 Z" fill={`url(#${id}d)`} />
      <circle cx="100" cy="116" r="22" fill={`url(#${id}l)`} stroke="#2e3350" strokeWidth="3" />
      <circle cx="93" cy="109" r="6" fill="#fff" opacity="0.65" />
      <g className="pr-ir" fill="#ff4d6d">
        <circle cx="72" cy="112" r="2" />
        <circle cx="128" cy="112" r="2" />
        <circle cx="100" cy="146" r="2" />
      </g>
      <path d="M48 92 Q70 132 104 140" fill="none" stroke="#fff" strokeOpacity="0.28" strokeWidth="6" strokeLinecap="round" />
      <circle className="pr-led" cx="150" cy="62" r="4" fill="#ff3b3b" />
    </Svg>
  );
}

/** Network video recorder with blinking drive lights. */
function Nvr() {
  const id = useSid();
  return (
    <Svg vb="0 0 240 150">
      <defs>
        <linearGradient id={`${id}t`} x1="0" y1="0" x2="1" y2="1">
          <stop offset="0" stopColor="#3a4060" />
          <stop offset="1" stopColor="#1a1d2c" />
        </linearGradient>
        <linearGradient id={`${id}f`} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#23273a" />
          <stop offset="1" stopColor="#0e1019" />
        </linearGradient>
      </defs>
      <ellipse cx="118" cy="140" rx="96" ry="6" fill="#000" opacity="0.12" />
      <path d="M20 62 L60 30 L224 30 L190 62 Z" fill={`url(#${id}t)`} />
      <path d="M190 62 L224 30 L224 92 L190 126 Z" fill="#11131d" />
      <rect x="20" y="62" width="170" height="64" rx="4" fill={`url(#${id}f)`} />
      <rect x="32" y="76" width="70" height="10" rx="3" fill="#2f3550" />
      <rect x="32" y="92" width="70" height="10" rx="3" fill="#2f3550" />
      <text x="34" y="118" fontFamily="monospace" fontSize="9" fill="#7f88a8">NVR · 8CH · 4K</text>
      <g>
        <circle className="pr-led" cx="128" cy="82" r="3.5" fill="#35e08a" />
        <circle className="pr-led pr-led--2" cx="142" cy="82" r="3.5" fill="#35e08a" />
        <circle className="pr-led pr-led--3" cx="156" cy="82" r="3.5" fill="#f5b83d" />
        <circle cx="170" cy="82" r="3.5" fill="#3b82ff" />
      </g>
      <rect x="122" y="96" width="56" height="18" rx="4" fill="none" stroke="#3a4060" />
      <path d="M128 105 h44" stroke="var(--accent)" strokeWidth="3" strokeLinecap="round" className="pr-bar" />
    </Svg>
  );
}

/** Wi-Fi router with pulsing signal arcs. */
function Router() {
  const id = useSid();
  return (
    <Svg vb="0 0 220 190">
      <defs>
        <linearGradient id={`${id}r`} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#ffffff" />
          <stop offset="1" stopColor="#cfd6e4" />
        </linearGradient>
      </defs>
      <ellipse cx="110" cy="180" rx="80" ry="6" fill="#000" opacity="0.1" />
      <g className="pr-wave" fill="none" stroke="var(--accent)" strokeLinecap="round" strokeWidth="7">
        <path d="M76 52 Q110 26 144 52" />
        <path className="pr-wave--2" d="M58 34 Q110 -4 162 34" opacity="0.7" />
      </g>
      <rect x="44" y="78" width="10" height="70" rx="5" fill="#2a2e40" transform="rotate(-12 49 148)" />
      <rect x="105" y="70" width="10" height="76" rx="5" fill="#2a2e40" />
      <rect x="166" y="78" width="10" height="70" rx="5" fill="#2a2e40" transform="rotate(12 171 148)" />
      <path d="M26 140 Q26 126 40 126 L180 126 Q194 126 194 140 L194 158 Q194 170 180 170 L40 170 Q26 170 26 158 Z" fill={`url(#${id}r)`} stroke="#a9b2c5" />
      <g>
        <circle className="pr-led" cx="58" cy="150" r="4" fill="#35e08a" />
        <circle className="pr-led pr-led--2" cx="76" cy="150" r="4" fill="#35e08a" />
        <circle className="pr-led pr-led--3" cx="94" cy="150" r="4" fill="#3b82ff" />
        <circle cx="112" cy="150" r="4" fill="#f5b83d" />
      </g>
      <rect x="140" y="146" width="36" height="8" rx="4" fill="var(--accent2)" opacity="0.8" />
    </Svg>
  );
}

/** Laptop with colourful code. */
function Laptop() {
  const id = useSid();
  return (
    <Svg vb="0 0 260 190">
      <defs>
        <linearGradient id={`${id}s`} x1="0" y1="0" x2="1" y2="1">
          <stop offset="0" stopColor="#151a33" />
          <stop offset="1" stopColor="#0a0c18" />
        </linearGradient>
        <linearGradient id={`${id}b`} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#e9edf5" />
          <stop offset="1" stopColor="#aeb7c9" />
        </linearGradient>
      </defs>
      <ellipse cx="130" cy="182" rx="112" ry="6" fill="#000" opacity="0.1" />
      <rect x="40" y="16" width="180" height="128" rx="10" fill="#2a2e40" />
      <rect x="48" y="24" width="164" height="112" rx="4" fill={`url(#${id}s)`} />
      <g strokeLinecap="round" strokeWidth="6">
        <path d="M62 44 h40" stroke="#ff6b9a" />
        <path d="M110 44 h50" stroke="#7aa2ff" />
        <path d="M74 62 h70" stroke="#35e08a" />
        <path d="M74 80 h36" stroke="#f5b83d" />
        <path d="M118 80 h54" stroke="#b18cff" />
        <path d="M62 98 h56" stroke="#7aa2ff" />
        <path className="pr-caret" d="M126 98 h4" stroke="#fff" />
        <path d="M74 116 h80" stroke="#3a4060" />
      </g>
      <path d="M16 148 L244 148 L232 170 Q230 174 224 174 L36 174 Q30 174 28 170 Z" fill={`url(#${id}b)`} stroke="#9aa4b8" />
      <rect x="108" y="150" width="44" height="6" rx="3" fill="#9aa4b8" />
    </Svg>
  );
}

/** Phone showing an app with a notification popping in. */
function Phone() {
  const id = useSid();
  return (
    <Svg vb="0 0 160 240">
      <defs>
        <linearGradient id={`${id}s`} x1="0" y1="0" x2="1" y2="1">
          <stop offset="0" stopColor="var(--accent)" />
          <stop offset="1" stopColor="var(--accent2)" />
        </linearGradient>
      </defs>
      <ellipse cx="80" cy="232" rx="50" ry="5" fill="#000" opacity="0.1" />
      <rect x="28" y="10" width="104" height="212" rx="20" fill="#14172a" />
      <rect x="34" y="16" width="92" height="200" rx="15" fill={`url(#${id}s)`} />
      <rect x="64" y="22" width="32" height="7" rx="3.5" fill="#14172a" />
      <rect x="44" y="44" width="72" height="44" rx="10" fill="#fff" opacity="0.95" />
      <rect x="52" y="54" width="40" height="6" rx="3" fill="#c9cfe0" />
      <rect x="52" y="66" width="56" height="6" rx="3" fill="#e3e7f0" />
      <g fill="#fff" opacity="0.85">
        <rect x="44" y="98" width="34" height="34" rx="9" />
        <rect x="82" y="98" width="34" height="34" rx="9" />
        <rect x="44" y="138" width="34" height="34" rx="9" />
        <rect x="82" y="138" width="34" height="34" rx="9" />
      </g>
      <circle cx="61" cy="115" r="8" fill="#35e08a" />
      <circle cx="99" cy="115" r="8" fill="#f5b83d" />
      <circle cx="61" cy="155" r="8" fill="#ff6b9a" />
      <circle cx="99" cy="155" r="8" fill="#7aa2ff" />
      <g className="pr-notif">
        <rect x="70" y="0" width="86" height="34" rx="12" fill="#fff" stroke="#e3e7f0" />
        <circle cx="86" cy="17" r="8" fill="#35e08a" />
        <rect x="100" y="11" width="44" height="5" rx="2.5" fill="#14172a" />
        <rect x="100" y="20" width="30" height="5" rx="2.5" fill="#c9cfe0" />
      </g>
    </Svg>
  );
}

/** Paper plane (messages, bots) with a dashed trail. */
function Plane() {
  const id = useSid();
  return (
    <Svg vb="0 0 220 160">
      <defs>
        <linearGradient id={`${id}a`} x1="0" y1="0" x2="1" y2="1">
          <stop offset="0" stopColor="#5ab8ff" />
          <stop offset="1" stopColor="#2563ff" />
        </linearGradient>
        <linearGradient id={`${id}b`} x1="0" y1="0" x2="1" y2="1">
          <stop offset="0" stopColor="#2a7bff" />
          <stop offset="1" stopColor="#1740b8" />
        </linearGradient>
      </defs>
      <path className="pr-trail" d="M14 140 Q50 120 70 128 T118 104" fill="none" stroke="var(--accent2)" strokeWidth="3" strokeDasharray="6 8" strokeLinecap="round" />
      <path d="M96 84 L206 22 L150 132 Z" fill={`url(#${id}a)`} />
      <path d="M96 84 L206 22 L128 100 Z" fill="#cfe6ff" />
      <path d="M128 100 L206 22 L136 130 Z" fill={`url(#${id}b)`} />
    </Svg>
  );
}

/** Security shield with a padlock. */
function Shield() {
  const id = useSid();
  return (
    <Svg vb="0 0 180 210">
      <defs>
        <linearGradient id={`${id}g`} x1="0" y1="0" x2="1" y2="1">
          <stop offset="0" stopColor="#35e08a" />
          <stop offset="1" stopColor="#0e9f6e" />
        </linearGradient>
      </defs>
      <ellipse cx="90" cy="202" rx="52" ry="5" fill="#000" opacity="0.1" />
      <path d="M90 8 L160 34 L160 96 Q160 156 90 192 Q20 156 20 96 L20 34 Z" fill={`url(#${id}g)`} />
      <path d="M90 8 L160 34 L160 96 Q160 156 90 192 Z" fill="#000" opacity="0.08" />
      <path d="M68 96 L68 82 Q68 62 90 62 Q112 62 112 82 L112 96" fill="none" stroke="#fff" strokeWidth="9" strokeLinecap="round" />
      <rect x="58" y="94" width="64" height="50" rx="10" fill="#fff" />
      <circle cx="90" cy="114" r="7" fill="#0e9f6e" />
      <rect x="87" y="116" width="6" height="16" rx="3" fill="#0e9f6e" />
      <path className="pr-shine" d="M34 44 L60 34" stroke="#fff" strokeOpacity="0.55" strokeWidth="6" strokeLinecap="round" />
    </Svg>
  );
}

/** ERP-style card: bars that grow and a donut. */
function Chart() {
  return (
    <Svg vb="0 0 240 170">
      <ellipse cx="120" cy="162" rx="96" ry="5" fill="#000" opacity="0.1" />
      <rect x="14" y="10" width="212" height="142" rx="16" fill="#fff" stroke="#e3e7f0" />
      <rect x="30" y="26" width="70" height="8" rx="4" fill="#14172a" />
      <rect x="30" y="40" width="44" height="6" rx="3" fill="#c9cfe0" />
      <g className="pr-bars">
        <rect x="30" y="96" width="16" height="40" rx="4" fill="#7aa2ff" />
        <rect x="52" y="80" width="16" height="56" rx="4" fill="var(--accent)" />
        <rect x="74" y="104" width="16" height="32" rx="4" fill="#b18cff" />
        <rect x="96" y="66" width="16" height="70" rx="4" fill="var(--accent2)" />
        <rect x="118" y="86" width="16" height="50" rx="4" fill="#35e08a" />
      </g>
      <circle cx="184" cy="86" r="26" fill="none" stroke="#e9edf5" strokeWidth="12" />
      <circle className="pr-donut" cx="184" cy="86" r="26" fill="none" stroke="#f5b83d" strokeWidth="12" strokeDasharray="120 164" strokeLinecap="round" transform="rotate(-90 184 86)" />
      <text x="184" y="91" textAnchor="middle" fontFamily="sans-serif" fontWeight="700" fontSize="13" fill="#14172a">
        92%
      </text>
    </Svg>
  );
}

/** Gear + wrench (repair and support). */
function Tools() {
  const id = useSid();
  return (
    <Svg vb="0 0 200 200">
      <defs>
        <linearGradient id={`${id}g`} x1="0" y1="0" x2="1" y2="1">
          <stop offset="0" stopColor="#b18cff" />
          <stop offset="1" stopColor="var(--accent2)" />
        </linearGradient>
        <linearGradient id={`${id}w`} x1="0" y1="0" x2="1" y2="1">
          <stop offset="0" stopColor="#f2f4f9" />
          <stop offset="1" stopColor="#9aa4b8" />
        </linearGradient>
      </defs>
      <ellipse cx="100" cy="192" rx="60" ry="5" fill="#000" opacity="0.1" />
      <g className="pr-spin" style={{ transformOrigin: "86px 92px" }}>
        <path
          d="M78 30 h16 l3 16 a48 48 0 0 1 12 5 l13 -10 l11 11 l-10 13 a48 48 0 0 1 5 12 l16 3 v16 l-16 3 a48 48 0 0 1 -5 12 l10 13 l-11 11 l-13 -10 a48 48 0 0 1 -12 5 l-3 16 h-16 l-3 -16 a48 48 0 0 1 -12 -5 l-13 10 l-11 -11 l10 -13 a48 48 0 0 1 -5 -12 l-16 -3 v-16 l16 -3 a48 48 0 0 1 5 -12 l-10 -13 l11 -11 l13 10 a48 48 0 0 1 12 -5 Z"
          fill={`url(#${id}g)`}
        />
        <circle cx="86" cy="92" r="18" fill="#fff" />
      </g>
      <path d="M122 120 L170 168 Q176 174 170 180 Q164 186 158 180 L110 132 Q92 138 80 126 Q70 114 74 100 L88 114 L102 110 L106 96 L92 82 Q106 78 118 88 Q128 100 122 120 Z" fill={`url(#${id}w)`} stroke="#8892a8" />
    </Svg>
  );
}

/** Network cable with an RJ45 plug. */
function Cable() {
  return (
    <Svg vb="0 0 220 160">
      <path d="M8 150 C60 150 60 70 120 76" fill="none" stroke="var(--accent)" strokeWidth="12" strokeLinecap="round" />
      <rect x="116" y="58" width="36" height="36" rx="6" fill="#2a63ff" />
      <path d="M150 54 L206 54 Q212 54 212 60 L212 92 Q212 98 206 98 L150 98 Z" fill="#dfe8ff" fillOpacity="0.9" stroke="#9fb3e6" />
      <g fill="#f5b83d">
        {[0, 1, 2, 3, 4, 5, 6, 7].map((i) => (
          <rect key={i} x={160 + i * 6} y="58" width="3" height="12" rx="1" />
        ))}
      </g>
      <path d="M176 98 L196 98 L192 110 L180 110 Z" fill="#c8d4f2" />
    </Svg>
  );
}

const MAP: Record<PropKind, () => ReactNode> = {
  bullet: Bullet,
  dome: Dome,
  nvr: Nvr,
  router: Router,
  laptop: Laptop,
  phone: Phone,
  plane: Plane,
  shield: Shield,
  chart: Chart,
  tools: Tools,
  cable: Cable,
};

export function PropArt({ kind }: { kind: PropKind }) {
  const C = MAP[kind];
  return <C />;
}
