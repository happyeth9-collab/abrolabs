/**
 * The AbroLabs "A" as separate pieces (viewBox 0 0 200 200).
 * Kept as data so the preloader, exploded view, dither and ASCII
 * effects can all take the mark apart and put it back together.
 */
export type MarkPiece =
  | { id: PieceId; kind: "node"; cx: number; cy: number; r: number }
  | { id: PieceId; kind: "bar"; pts: [number, number][] };

export type PieceId = "apex" | "l1" | "r1" | "l2" | "bar" | "inner" | "r2" | "nodeL" | "nodeR";

export const STROKE = 17;

export const MARK: MarkPiece[] = [
  { id: "apex", kind: "node", cx: 100, cy: 30, r: 13 },
  { id: "l1", kind: "bar", pts: [[94, 47], [70, 97]] },
  { id: "r1", kind: "bar", pts: [[113, 58], [137, 105]] },
  { id: "l2", kind: "bar", pts: [[62, 113], [47, 145]] },
  { id: "nodeL", kind: "node", cx: 40, cy: 162, r: 13 },
  { id: "bar", kind: "bar", pts: [[64, 166], [90, 166]] },
  { id: "inner", kind: "bar", pts: [[101, 166], [115, 137], [129, 166]] },
  { id: "r2", kind: "bar", pts: [[145, 119], [155, 142]] },
  { id: "nodeR", kind: "node", cx: 160, cy: 162, r: 13 },
];

export const MARK_CENTER: [number, number] = [100, 110];

export function pieceCenter(p: MarkPiece): [number, number] {
  if (p.kind === "node") return [p.cx, p.cy];
  const xs = p.pts.map((q) => q[0]);
  const ys = p.pts.map((q) => q[1]);
  return [(Math.min(...xs) + Math.max(...xs)) / 2, (Math.min(...ys) + Math.max(...ys)) / 2];
}

/** Unit vector pointing away from the mark centre. */
export function pieceDir(p: MarkPiece): [number, number] {
  const [x, y] = pieceCenter(p);
  const dx = x - MARK_CENTER[0];
  const dy = y - MARK_CENTER[1];
  const l = Math.hypot(dx, dy) || 1;
  return [dx / l, dy / l];
}

export function piecePath(p: MarkPiece) {
  if (p.kind === "node") return null;
  return "M" + p.pts.map((q) => q.join(" ")).join(" L");
}

/** Draw the mark into a 2D canvas, filling `size` px, centred at (x, y). */
export function drawMark(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  size: number,
  colors: [string, string] = ["#2563ff", "#7b3df0"],
) {
  const s = size / 200;
  ctx.save();
  ctx.translate(x - size / 2, y - size / 2);
  ctx.scale(s, s);
  const g = ctx.createLinearGradient(30, 20, 175, 175);
  g.addColorStop(0, colors[0]);
  g.addColorStop(1, colors[1]);
  ctx.fillStyle = g;
  ctx.strokeStyle = g;
  ctx.lineWidth = STROKE;
  ctx.lineCap = "round";
  ctx.lineJoin = "round";
  for (const p of MARK) {
    ctx.beginPath();
    if (p.kind === "node") {
      ctx.arc(p.cx, p.cy, p.r, 0, Math.PI * 2);
      ctx.fill();
    } else {
      p.pts.forEach(([px, py], i) => (i ? ctx.lineTo(px, py) : ctx.moveTo(px, py)));
      ctx.stroke();
    }
  }
  ctx.restore();
}
