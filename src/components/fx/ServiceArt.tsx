/**
 * Illustrated, lightly animated scene for each service. Shown until a
 * real photo or video is uploaded for the service in the dashboard.
 * Animations are plain CSS and pause when the panel is closed.
 */

const A = "var(--accent)";
const B = "var(--accent2)";
const S = "var(--signal)";
const INK = "#eceae4";
const DIM = "rgba(236,234,228,.14)";
const PANEL = "#10131f";

function Grid() {
  return (
    <>
      <defs>
        <pattern id="sa-grid" width="20" height="20" patternUnits="userSpaceOnUse">
          <path d="M20 0H0V20" fill="none" stroke="rgba(236,234,228,.06)" strokeWidth="1" />
        </pattern>
        <radialGradient id="sa-glow" cx="50%" cy="45%" r="60%">
          <stop offset="0" stopColor={A} stopOpacity=".35" />
          <stop offset="1" stopColor={A} stopOpacity="0" />
        </radialGradient>
        <linearGradient id="sa-ab" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0" stopColor={A} />
          <stop offset="1" stopColor={B} />
        </linearGradient>
      </defs>
      <rect width="400" height="500" fill="#080a12" />
      <rect width="400" height="500" fill="url(#sa-grid)" />
      <rect width="400" height="500" fill="url(#sa-glow)" />
    </>
  );
}

function Cctv() {
  return (
    <g>
      {/* monitor wall with four feeds */}
      <g opacity=".55">
        {[0, 1, 2, 3].map((i) => (
          <g key={i} transform={`translate(${40 + (i % 2) * 165} ${300 + Math.floor(i / 2) * 95})`}>
            <rect width="150" height="82" rx="6" fill={PANEL} stroke={DIM} />
            <path d={`M10 ${62 - i * 4} L40 ${40 + i * 3} L70 ${55 - i * 2} L100 ${30 + i * 5} L140 ${48}`} stroke={A} strokeWidth="1.5" fill="none" opacity=".6" />
            <rect className="sa-scan" width="150" height="6" fill="rgba(255,255,255,.08)" />
            <text x="8" y="14" fontSize="8" fill={INK} fontFamily="monospace" opacity=".7">
              CAM 0{i + 1}
            </text>
            <circle className="sa-blink" cx="138" cy="11" r="3" fill="#ff4d4d" style={{ animationDelay: `${i * 0.3}s` }} />
          </g>
        ))}
      </g>
      {/* wall mount + bullet camera, panning */}
      <rect x="40" y="60" width="16" height="90" rx="3" fill="#1a1f33" />
      <g className="sa-pan" style={{ transformOrigin: "60px 105px" }}>
        <path d="M60 105 L300 20 L330 210 Z" fill="url(#sa-ab)" opacity=".12" />
        <rect x="56" y="100" width="40" height="10" rx="3" fill="#2a3150" />
        <g transform="translate(92 78)">
          <rect width="130" height="54" rx="14" fill="#e9ebf3" />
          <rect x="0" y="0" width="130" height="14" rx="7" fill="#cfd3e2" />
          <rect x="112" y="6" width="26" height="42" rx="8" fill="#1a1f33" />
          <circle cx="126" cy="27" r="13" fill="#05060b" />
          <circle cx="126" cy="27" r="8" fill={A} />
          <circle cx="123" cy="24" r="3" fill="#fff" opacity=".8" />
          <circle className="sa-blink" cx="18" cy="38" r="3.5" fill="#ff4d4d" />
        </g>
      </g>
      <text x="40" y="40" fontSize="11" fill={S} fontFamily="monospace" letterSpacing="2">
        ● REC 24/7 · HD · MOBILE VIEW
      </text>
    </g>
  );
}

function Network() {
  const ports = Array.from({ length: 12 });
  const paths = ["M100 300 C 100 380, 60 380, 60 440", "M160 300 C 160 380, 200 400, 200 450", "M240 300 C 240 360, 330 380, 340 440", "M300 300 C 320 340, 380 330, 380 300"];
  return (
    <g>
      <g transform="translate(40 200)">
        <rect width="320" height="100" rx="10" fill={PANEL} stroke={DIM} />
        <text x="16" y="24" fontSize="10" fill={INK} fontFamily="monospace" opacity=".6">
          SWITCH · 24 PORT GIGABIT
        </text>
        {ports.map((_, i) => (
          <g key={i} transform={`translate(${16 + i * 25} 44)`}>
            <rect width="20" height="18" rx="2" fill="#05060b" stroke={DIM} />
            <circle className="sa-blink" cx="5" cy="-6" r="2.4" fill={i % 3 ? "#3ddc84" : S} style={{ animationDelay: `${(i * 0.17) % 1.3}s` }} />
          </g>
        ))}
      </g>
      {paths.map((d, i) => (
        <g key={i}>
          <path d={d} stroke={i % 2 ? B : A} strokeWidth="4" fill="none" opacity=".5" />
          <path className="sa-packet" d={d} stroke="#fff" strokeWidth="4" fill="none" strokeDasharray="6 120" style={{ animationDelay: `${i * 0.4}s` }} />
        </g>
      ))}
      {[
        [60, 440],
        [200, 450],
        [340, 440],
        [380, 300],
      ].map(([x, y], i) => (
        <g key={i} transform={`translate(${x} ${y})`}>
          <rect x="-22" y="-2" width="44" height="30" rx="4" fill="#1a1f33" stroke={DIM} />
          <rect x="-16" y="3" width="32" height="18" rx="2" fill={i % 2 ? B : A} opacity=".5" />
        </g>
      ))}
      {/* wifi */}
      <g transform="translate(200 110)" fill="none" stroke={INK} strokeWidth="6" strokeLinecap="round">
        {[60, 40, 20].map((r, i) => (
          <path key={r} className="sa-wave" d={`M${-r} ${-r * 0.2} A ${r} ${r} 0 0 1 ${r} ${-r * 0.2}`} style={{ animationDelay: `${0.3 * (2 - i)}s` }} />
        ))}
        <circle cx="0" cy="6" r="5" fill={INK} stroke="none" />
      </g>
    </g>
  );
}

function Repair() {
  return (
    <g>
      {/* monitor */}
      <g transform="translate(60 90)">
        <rect width="230" height="150" rx="10" fill="#1a1f33" />
        <rect x="10" y="10" width="210" height="130" rx="4" fill="#05060b" />
        <text x="22" y="34" fontSize="10" fill={INK} fontFamily="monospace" opacity=".7">
          C:\&gt; system check
        </text>
        <text x="22" y="52" fontSize="10" fill="#3ddc84" fontFamily="monospace">
          ✓ drivers updated
        </text>
        <text x="22" y="68" fontSize="10" fill="#3ddc84" fontFamily="monospace">
          ✓ 0 threats found
        </text>
        <text x="22" y="84" fontSize="10" fill={S} fontFamily="monospace">
          ⟳ installing updates…
        </text>
        <rect x="22" y="100" width="180" height="10" rx="5" fill={DIM} />
        <rect className="sa-progress" x="22" y="100" width="180" height="10" rx="5" fill="url(#sa-ab)" />
        <rect x="95" y="150" width="40" height="30" fill="#1a1f33" />
        <rect x="70" y="178" width="90" height="10" rx="4" fill="#1a1f33" />
      </g>
      {/* tower with fan */}
      <g transform="translate(300 120)">
        <rect width="70" height="170" rx="8" fill={PANEL} stroke={DIM} />
        <circle cx="35" cy="110" r="24" fill="#05060b" stroke={DIM} />
        <g className="sa-spin" style={{ transformOrigin: "35px 110px" }}>
          {[0, 72, 144, 216, 288].map((r) => (
            <path key={r} d="M35 110 q 14 -6 18 -20 q -14 2 -18 20" fill={A} transform={`rotate(${r} 35 110)`} />
          ))}
        </g>
        <circle className="sa-blink" cx="35" cy="24" r="4" fill="#3ddc84" />
        <rect x="14" y="40" width="42" height="6" rx="3" fill={DIM} />
      </g>
      {/* crossed tools */}
      <g transform="translate(120 330) rotate(-35)" opacity=".9">
        <rect x="-6" y="0" width="12" height="120" rx="5" fill="#cfd3e2" />
        <path d="M-22 -10 a 22 22 0 1 0 44 0 l -10 0 l 0 14 l -24 0 l 0 -14 z" fill="#cfd3e2" />
      </g>
      <g transform="translate(150 330) rotate(35)">
        <rect x="-4" y="0" width="8" height="80" rx="2" fill="#cfd3e2" />
        <rect x="-10" y="70" width="20" height="60" rx="8" fill={S} />
      </g>
      <text x="230" y="420" fontSize="11" fill={S} fontFamily="monospace" letterSpacing="2">
        ON-SITE · OFFICE TO OFFICE
      </text>
    </g>
  );
}

function Telegram() {
  const msgs: [boolean, number, string][] = [
    [false, 150, "Hi! I'd like to book an appointment"],
    [true, 196, "Sure — which day works for you?"],
    [false, 242, "Tomorrow morning"],
    [true, 288, "Booked ✓ 09:30. See you!"],
  ];
  return (
    <g>
      <g transform="translate(95 40)">
        <rect width="210" height="420" rx="30" fill="#05060b" stroke={DIM} strokeWidth="2" />
        <rect x="10" y="12" width="190" height="396" rx="22" fill={PANEL} />
        <rect x="10" y="12" width="190" height="62" rx="22" fill="#151a2c" />
        <circle cx="42" cy="46" r="16" fill="url(#sa-ab)" />
        <text x="64" y="44" fontSize="11" fill={INK} fontWeight="600">
          AbroLabs Bot
        </text>
        <text x="64" y="58" fontSize="9" fill="#3ddc84">
          online
        </text>
        {msgs.map(([bot, y, t], i) => (
          <g key={i} className="sa-pop" style={{ animationDelay: `${i * 0.7}s` }}>
            <rect x={bot ? 22 : 64} y={y - 50} width="124" height="34" rx="12" fill={bot ? "#243055" : A} />
            <text x={bot ? 32 : 74} y={y - 37} fontSize="7.4" fill="#fff">
              {t.slice(0, 26)}
            </text>
            <text x={bot ? 32 : 74} y={y - 25} fontSize="7.4" fill="#fff">
              {t.slice(26)}
            </text>
          </g>
        ))}
        <rect x="22" y="364" width="140" height="30" rx="15" fill="#151a2c" />
        <circle cx="180" cy="379" r="15" fill={A} />
        <path d="M173 380 l 15 -7 l -4 15 l -3 -6 z" fill="#fff" />
      </g>
      <path className="sa-fly" d="M40 120 l 46 -20 l -12 46 l -10 -16 z" fill={INK} opacity=".85" />
    </g>
  );
}

function Erp() {
  const bars = [60, 90, 70, 120, 100, 140, 115];
  return (
    <g transform="translate(30 70)">
      <rect width="340" height="360" rx="14" fill={PANEL} stroke={DIM} />
      <rect width="70" height="360" rx="14" fill="#151a2c" />
      {[0, 1, 2, 3, 4].map((i) => (
        <rect key={i} x="16" y={30 + i * 34} width="38" height="8" rx="4" fill={i === 1 ? A : DIM} />
      ))}
      {[
        ["STUDENTS", "1,248"],
        ["PAID", "92%"],
        ["STAFF", "64"],
      ].map(([k, v], i) => (
        <g key={k} transform={`translate(${86 + i * 84} 20)`}>
          <rect width="76" height="56" rx="8" fill="#151a2c" />
          <text x="10" y="20" fontSize="7" fill={INK} opacity=".5" fontFamily="monospace">
            {k}
          </text>
          <text x="10" y="42" fontSize="16" fill={INK} fontWeight="600">
            {v}
          </text>
        </g>
      ))}
      <g transform="translate(90 250)">
        {bars.map((h, i) => (
          <rect key={i} className="sa-bar" x={i * 34} y={-h} width="22" height={h} rx="4" fill="url(#sa-ab)" style={{ animationDelay: `${i * 0.12}s` }} />
        ))}
      </g>
      {[0, 1, 2].map((i) => (
        <g key={i} transform={`translate(86 ${272 + i * 26})`}>
          <rect width="236" height="18" rx="4" fill="#151a2c" />
          <rect x="8" y="6" width={60 + i * 20} height="6" rx="3" fill={DIM} />
          <rect x="190" y="5" width="36" height="8" rx="4" fill={i === 1 ? S : "#3ddc84"} opacity=".8" />
        </g>
      ))}
    </g>
  );
}

function Web() {
  const lines: [number, number, string][] = [
    [0, 90, A],
    [16, 140, INK],
    [16, 110, B],
    [32, 160, INK],
    [32, 80, S],
    [16, 120, INK],
    [0, 60, A],
  ];
  return (
    <g transform="translate(30 70)">
      <rect width="340" height="360" rx="14" fill={PANEL} stroke={DIM} />
      <circle cx="22" cy="20" r="5" fill="#ff5f57" />
      <circle cx="40" cy="20" r="5" fill="#febc2e" />
      <circle cx="58" cy="20" r="5" fill="#28c840" />
      <rect x="80" y="12" width="230" height="16" rx="8" fill="#151a2c" />
      <g transform="translate(20 60)">
        {lines.map(([x, w, c], i) => (
          <rect key={i} className="sa-type" x={x} y={i * 20} width={w} height="8" rx="4" fill={c} opacity=".75" style={{ animationDelay: `${i * 0.25}s` }} />
        ))}
        <rect className="sa-blink" x="70" y="140" width="3" height="12" fill={INK} />
      </g>
      {/* phone preview */}
      <g transform="translate(210 150)">
        <rect width="110" height="190" rx="16" fill="#05060b" stroke={DIM} />
        <rect x="8" y="10" width="94" height="60" rx="8" fill="url(#sa-ab)" />
        <rect x="8" y="80" width="70" height="8" rx="4" fill={INK} opacity=".8" />
        <rect x="8" y="96" width="90" height="6" rx="3" fill={DIM} />
        <rect x="8" y="108" width="80" height="6" rx="3" fill={DIM} />
        <rect x="8" y="150" width="94" height="24" rx="12" fill={INK} />
      </g>
    </g>
  );
}

function Brand() {
  return (
    <g transform="translate(100 120)">
      <circle cx="100" cy="110" r="130" fill="none" stroke={DIM} strokeDasharray="3 6" />
      <circle cx="100" cy="110" r="80" fill="none" stroke={DIM} />
      <line x1="-60" y1="166" x2="260" y2="166" stroke={DIM} />
      <line x1="100" y1="-40" x2="100" y2="260" stroke={DIM} />
      <g fill="none" stroke="url(#sa-ab)" strokeWidth="17" strokeLinecap="round" strokeLinejoin="round" className="sa-draw">
        <path d="M94 47L70 97" />
        <path d="M113 58L137 105" />
        <path d="M62 113L47 145" />
        <path d="M64 166L90 166" />
        <path d="M101 166L115 137L129 166" />
        <path d="M145 119L155 142" />
      </g>
      <g fill="url(#sa-ab)">
        <circle cx="100" cy="30" r="13" />
        <circle cx="40" cy="162" r="13" />
        <circle cx="160" cy="162" r="13" />
      </g>
      {[A, B, S, INK].map((c, i) => (
        <rect key={i} x={10 + i * 48} y="290" width="40" height="40" rx="8" fill={c} />
      ))}
    </g>
  );
}

const SCENES: Record<string, () => React.JSX.Element> = {
  cctv: Cctv,
  network: Network,
  "it-support": Repair,
  telegram: Telegram,
  erp: Erp,
  web: Web,
  brand: Brand,
};

export default function ServiceArt({ kind }: { kind: string }) {
  const Scene = SCENES[kind] ?? Web;
  return (
    <svg className="sart" viewBox="0 0 400 500" preserveAspectRatio="xMidYMid slice" aria-hidden>
      <Grid />
      <Scene />
    </svg>
  );
}
