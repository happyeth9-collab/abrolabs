import { MARK, STROKE, piecePath } from "@/lib/mark";

type Props = { size?: number | string; className?: string; title?: string; id?: string };

/** The AbroLabs mark as inline SVG (each piece has data-piece for animation). */
export default function LogoMark({ size = 40, className, title = "AbroLabs", id = "mk" }: Props) {
  return (
    <svg viewBox="0 0 200 200" width={size} height={size} className={className} role="img" aria-label={title}>
      <defs>
        <linearGradient id={`${id}-g`} x1="30" y1="20" x2="175" y2="175" gradientUnits="userSpaceOnUse">
          <stop offset="0" stopColor="var(--accent)" />
          <stop offset="1" stopColor="var(--accent2)" />
        </linearGradient>
      </defs>
      {MARK.map((p, i) =>
        p.kind === "node" ? (
          <circle key={p.id} data-piece={p.id} style={{ ["--i" as string]: i }} cx={p.cx} cy={p.cy} r={p.r} fill={`url(#${id}-g)`} />
        ) : (
          <path
            key={p.id}
            data-piece={p.id}
            style={{ ["--i" as string]: i }}
            d={piecePath(p)!}
            fill="none"
            stroke={`url(#${id}-g)`}
            strokeWidth={STROKE}
            strokeLinecap="round"
            strokeLinejoin="round"
          />
        ),
      )}
    </svg>
  );
}

export function Wordmark({ className }: { className?: string }) {
  return (
    <span className={`wordmark ${className ?? ""}`}>
      ABRO<span>LABS</span>
    </span>
  );
}
