"use client";

import { useEffect, useRef, useState } from "react";
import { drawMark } from "@/lib/mark";
import { dpr, isCoarse, reducedMotion, useInView, useLoop } from "@/lib/motion";
import { useLang } from "../Providers";

const RAMP = " .,:;-=+*xoX#%@";
const FPS = 20;

type Props = { src?: string; colors: [string, string] };

/**
 * The CCTV section: a "live feed" (an uploaded install clip, the built-in
 * animation, or the visitor's own webcam) redrawn as text characters,
 * with a recorder-style overlay.
 */
export default function AsciiVideo({ src, colors }: Props) {
  const { t } = useLang();
  const wrap = useRef<HTMLDivElement>(null);
  const cv = useRef<HTMLCanvasElement>(null);
  const hud = useRef<HTMLSpanElement>(null);
  const video = useRef<HTMLVideoElement | null>(null);
  const stream = useRef<MediaStream | null>(null);
  const inView = useInView(wrap, "0px");
  const [cam, setCam] = useState(false);
  const g = useRef({ cols: 0, rows: 0, cw: 7, lh: 12, r: 1, w: 0, h: 0, acc: 0, frame: 0, reveal: 0, sample: null as HTMLCanvasElement | null });

  // Layout
  useEffect(() => {
    const el = wrap.current!;
    const resize = () => {
      const s = g.current;
      const r = dpr();
      const w = el.clientWidth;
      const h = el.clientHeight;
      if (w === s.w && h === s.h && r === s.r && s.sample) return;
      s.r = r;
      s.w = w;
      s.h = h;
      const fs = isCoarse() || s.w < 700 ? 9 : 13;
      s.cw = fs * 0.6;
      s.lh = fs * 1.05;
      s.cols = Math.floor(s.w / s.cw);
      s.rows = Math.floor(s.h / s.lh);
      const c = cv.current!;
      c.width = Math.round(s.w * r);
      c.height = Math.round(s.h * r);
      const ctx = c.getContext("2d")!;
      ctx.setTransform(r, 0, 0, r, 0, 0);
      const mono = getComputedStyle(document.documentElement).getPropertyValue("--font-mono").trim() || "monospace";
      ctx.font = `${fs}px ${mono}, monospace`;
      ctx.textBaseline = "top";
      // plain white glyphs; the section's CSS overlay tints them with the brand gradient
      ctx.fillStyle = "#fff";
      s.sample = s.sample ?? document.createElement("canvas");
      s.sample.width = s.cols;
      s.sample.height = s.rows;
    };
    resize();
    let tm: ReturnType<typeof setTimeout>;
    const ro = new ResizeObserver(() => {
      clearTimeout(tm);
      tm = setTimeout(resize, 150);
    });
    ro.observe(el);
    return () => {
      clearTimeout(tm);
      ro.disconnect();
    };
  }, [colors]);

  // Optional uploaded video
  useEffect(() => {
    if (!src || cam) return;
    const v = document.createElement("video");
    v.src = src;
    v.crossOrigin = "anonymous";
    v.muted = true;
    v.loop = true;
    v.playsInline = true;
    v.preload = "auto";
    video.current = v;
    return () => {
      v.pause();
      v.removeAttribute("src");
      v.load();
      video.current = null;
    };
  }, [src, cam]);

  useEffect(() => {
    const v = video.current;
    if (!v) return;
    if (inView) v.play().catch(() => {});
    else v.pause();
  }, [inView, cam, src]);

  const toggleCam = async () => {
    if (cam) {
      stream.current?.getTracks().forEach((tr) => tr.stop());
      stream.current = null;
      video.current = null;
      setCam(false);
      return;
    }
    try {
      const ms = await navigator.mediaDevices.getUserMedia({ video: { facingMode: "user", width: 640, height: 480 }, audio: false });
      const v = document.createElement("video");
      v.srcObject = ms;
      v.muted = true;
      v.playsInline = true;
      await v.play();
      stream.current = ms;
      video.current = v;
      setCam(true);
    } catch {
      /* permission denied: keep the current source */
    }
  };
  useEffect(() => () => stream.current?.getTracks().forEach((tr) => tr.stop()), []);

  useLoop(inView, (time, dt) => {
    const s = g.current;
    const ctx = cv.current?.getContext("2d");
    const sm = s.sample;
    if (!ctx || !sm || !s.cols) return;
    s.acc += dt;
    if (s.acc < 1 / (isCoarse() ? 12 : FPS)) return;
    s.acc = 0;
    s.frame++;
    s.reveal = Math.min(1, s.reveal + 0.035);

    const sctx = sm.getContext("2d", { willReadFrequently: true })!;
    const W = s.cols * s.cw; // sample space in CSS px
    const H = s.rows * s.lh;
    sctx.setTransform(1 / s.cw, 0, 0, 1 / s.lh, 0, 0);
    sctx.fillStyle = "#000";
    sctx.fillRect(0, 0, W, H);

    const v = video.current;
    if (v && v.readyState >= 2 && v.videoWidth) {
      const k = Math.max(W / v.videoWidth, H / v.videoHeight);
      const dw = v.videoWidth * k;
      const dh = v.videoHeight * k;
      if (cam) {
        sctx.translate(W, 0);
        sctx.scale(-1, 1);
      }
      sctx.filter = "contrast(1.25)";
      sctx.drawImage(v, (W - dw) / 2, (H - dh) / 2, dw, dh);
      sctx.filter = "none";
    } else {
      generative(sctx, W, H, reducedMotion() ? 0.6 : time);
    }

    const data = sctx.getImageData(0, 0, s.cols, s.rows).data;
    ctx.clearRect(0, 0, s.w, s.h);
    const showRows = Math.floor(s.rows * s.reveal);
    const L = RAMP.length - 1;
    for (let y = 0; y < showRows; y++) {
      let line = "";
      for (let x = 0; x < s.cols; x++) {
        const i = (y * s.cols + x) * 4;
        const lum = (data[i] * 0.299 + data[i + 1] * 0.587 + data[i + 2] * 0.114) / 255;
        line += RAMP[Math.min(L, Math.floor(lum * L * 1.05))];
      }
      ctx.fillText(line, 0, y * s.lh);
    }
    if (hud.current)
      hud.current.textContent = `${cam ? "YOUR CAM" : "CAM 01"} · ● REC · ${new Date().toLocaleString("sv-SE").slice(0, 19)}`;
  }, "pause");

  return (
    <div ref={wrap} className="ascii">
      <canvas ref={cv} className="ascii__canvas" aria-hidden />
      <div className="ascii__ui">
        <span ref={hud} className="mono ascii__hud" />
        <button className="chip" onClick={toggleCam}>
          <span className={`dot ${cam ? "is-live" : ""}`} />
          {cam ? t.ascii.stop : t.ascii.camera}
        </button>
      </div>
    </div>
  );
}

/** Built-in clip: the mark turning in 3D inside pulsing rings. */
function generative(c: CanvasRenderingContext2D, W: number, H: number, t: number) {
  const cx = W / 2;
  const cy = H / 2;
  const R = Math.min(W, H);
  // rings
  for (let i = 0; i < 6; i++) {
    const rr = ((t * 0.12 + i / 6) % 1) * R * 0.9;
    c.strokeStyle = `rgba(255,255,255,${0.5 * (1 - rr / (R * 0.9))})`;
    c.lineWidth = R * 0.02;
    c.beginPath();
    c.arc(cx, cy, rr, 0, Math.PI * 2);
    c.stroke();
  }
  // light sweep
  const sweep = c.createLinearGradient(0, 0, W, 0);
  const p = (t * 0.25) % 1.4 - 0.2;
  const c01 = (v: number) => Math.min(1, Math.max(0, v));
  sweep.addColorStop(c01(p - 0.1), "rgba(255,255,255,0)");
  sweep.addColorStop(c01(p), "rgba(255,255,255,0.25)");
  sweep.addColorStop(c01(p + 0.1), "rgba(255,255,255,0)");
  c.fillStyle = sweep;
  c.fillRect(0, 0, W, H);
  // turning mark
  const turn = Math.cos(t * 0.9);
  c.save();
  c.translate(cx, cy);
  c.scale(Math.max(0.04, Math.abs(turn)), 1);
  const shade = 0.55 + 0.45 * Math.abs(turn);
  const tone = Math.round(255 * shade);
  drawMark(c, 0, 0, R * 0.78, [`rgb(${tone},${tone},${tone})`, `rgb(${tone * 0.7},${tone * 0.7},${tone * 0.7})`]);
  c.restore();
}
