"use client";

import { useEffect, useRef, useState } from "react";
import Link from "next/link";
import {
  ArrowLeft,
  Maximize2,
  Minus,
  Plus,
  RotateCcw,
  Star,
  X,
} from "lucide-react";
import type {
  NodeIcon,
  RawNode,
  RawWorkflow,
  WorkflowFile,
} from "@/data/workflows";

/* ------------------------------------------------------------------ */
/* geometry constants (raw export units; the world layer is scaled)    */
/* ------------------------------------------------------------------ */
const NODE_W = 206;
const NODE_H = 60;
const PAD = 70;
const MINIMAP_W = 156;
const MINIMAP_H = 92;

type CNode = {
  id: string;
  rawName: string;
  label: string;
  sub: string;
  type: string;
  icon: NodeIcon;
  color: string;
  desc: string;
  params: [string, string][];
  input?: string;
  x: number;
  y: number;
  outs: number;
  hasIn: boolean;
  hasAiPort: boolean;
};

type CSticky = { id: string; x: number; y: number; w: number; h: number; text: string };

type CWire = {
  from: string;
  to: string;
  kind: "main" | "ai";
  outIndex: number;
};

type Graph = {
  nodes: CNode[];
  stickies: CSticky[];
  wires: CWire[];
  worldW: number;
  worldH: number;
};

type View = { tx: number; ty: number; scale: number };

/* ------------------------------------------------------------------ */
/* fallbacks by n8n node type                                          */
/* ------------------------------------------------------------------ */
function defaultStyle(type: string): { icon: NodeIcon; color: string } {
  const t = type.toLowerCase();
  if (t.includes("telegram")) return { icon: "plane", color: "#229ed9" };
  if (t.includes("switch") || t.includes("if")) return { icon: "funnel", color: "#697386" };
  if (t.includes("elevenlabs")) return { icon: "mic", color: "#1f1f1f" };
  if (t.includes("lmchat") || t.includes("openai")) return { icon: "cpu", color: "#10a37f" };
  if (t.includes("memory")) return { icon: "layers", color: "#7c5cd6" };
  if (t.includes("toolworkflow")) return { icon: "branch", color: "#4caf7d" };
  if (t.includes("agent") || t.includes("chain") || t.includes("classifier"))
    return { icon: "chat", color: "#e03d5a" };
  if (t.includes("httprequest")) return { icon: "globe", color: "#4caf7d" };
  if (t.includes("wait")) return { icon: "clock", color: "#697386" };
  if (t.includes("set")) return { icon: "sliders", color: "#ea8a3d" };
  if (t.includes("googlesheets") || t.includes("datatable")) return { icon: "table", color: "#0f9d58" };
  if (t.includes("gmail") || t.includes("emailsend")) return { icon: "mail", color: "#ea4335" };
  if (t.includes("googledrive")) return { icon: "drive", color: "#f9ab00" };
  if (t.includes("slack")) return { icon: "slack", color: "#4a154b" };
  if (t.includes("code")) return { icon: "code", color: "#697386" };
  if (t.includes("split") || t.includes("loop")) return { icon: "split", color: "#697386" };
  if (t.includes("bravesearch")) return { icon: "search", color: "#fb542b" };
  if (t.includes("parser")) return { icon: "braces", color: "#697386" };
  if (t.includes("webhook")) return { icon: "webhook", color: "#8b5cf6" };
  if (t.includes("respond")) return { icon: "reply", color: "#8b5cf6" };
  if (t.includes("trigger") || t.includes("executeworkflow")) return { icon: "bolt", color: "#ea4b71" };
  return { icon: "bolt", color: "#697386" };
}

function autoParams(raw: RawNode): [string, string][] {
  const p = raw.parameters ?? {};
  const out: [string, string][] = [];
  for (const [k, v] of Object.entries(p)) {
    if (v === undefined || v === null || v === "") continue;
    let s = typeof v === "string" ? v : JSON.stringify(v);
    if (s.length > 150) s = s.slice(0, 147) + "…";
    out.push([k, s]);
    if (out.length >= 6) break;
  }
  return out;
}

function rawSize(v: unknown, fallback: number): number {
  return typeof v === "number" && Number.isFinite(v) ? v : fallback;
}

/* ------------------------------------------------------------------ */
/* build a positioned graph from the exported workflow JSON            */
/* ------------------------------------------------------------------ */
function buildGraph(file: WorkflowFile): Graph {
  const raw: RawWorkflow = file.raw;

  // pass 1: raw bounds across normal nodes and sticky notes
  let minX = Infinity;
  let minY = Infinity;
  let maxX = -Infinity;
  let maxY = -Infinity;
  for (const n of raw.nodes) {
    const x = (n.position?.[0] ?? 0) + (file.meta[n.name]?.dx ?? 0);
    const y = (n.position?.[1] ?? 0) + (file.meta[n.name]?.dy ?? 0);
    if (n.type === "n8n-nodes-base.stickyNote") {
      const w = rawSize(n.parameters?.width, 400);
      const h = rawSize(n.parameters?.height, 200);
      minX = Math.min(minX, x);
      minY = Math.min(minY, y);
      maxX = Math.max(maxX, x + w);
      maxY = Math.max(maxY, y + h);
    } else {
      minX = Math.min(minX, x);
      minY = Math.min(minY, y);
      maxX = Math.max(maxX, x + NODE_W);
      maxY = Math.max(maxY, y + NODE_H);
    }
  }
  if (!Number.isFinite(minX)) {
    minX = 0;
    minY = 0;
    maxX = 0;
    maxY = 0;
  }

  const toX = (v: number) => v - minX + PAD;
  const toY = (v: number) => v - minY + PAD;

  // connections index
  const conns = raw.connections ?? {};
  const mainOuts = (name: string): number => conns[name]?.main?.length ?? 0;

  const nodes: CNode[] = [];
  const stickies: CSticky[] = [];
  const idByRawName = new Map<string, string>();
  let i = 0;

  for (const n of raw.nodes) {
    const id = `n${i++}`;
    idByRawName.set(n.name, id);
    const x = toX((n.position?.[0] ?? 0) + (file.meta[n.name]?.dx ?? 0));
    const y = toY((n.position?.[1] ?? 0) + (file.meta[n.name]?.dy ?? 0));
    if (n.type === "n8n-nodes-base.stickyNote") {
      stickies.push({
        id,
        x,
        y,
        w: rawSize(n.parameters?.width, 400),
        h: rawSize(n.parameters?.height, 200),
        text: typeof n.parameters?.content === "string" ? n.parameters.content : "",
      });
      continue;
    }
    const meta = file.meta[n.name] ?? {};
    const style = defaultStyle(n.type);
    nodes.push({
      id,
      rawName: n.name,
      label: meta.label ?? n.name,
      sub: meta.sub ?? n.type.split(".").pop() ?? "",
      type: n.type,
      icon: meta.icon ?? style.icon,
      color: meta.color ?? style.color,
      desc: meta.desc ?? `n8n node of type ${n.type}.`,
      params: meta.params ?? autoParams(n),
      input: meta.input,
      x,
      y,
      outs: mainOuts(n.name),
      hasIn: false,
      hasAiPort: false,
    });
  }

  // wires
  const wires: CWire[] = [];
  for (const [fromName, kinds] of Object.entries(conns)) {
    const fromId = idByRawName.get(fromName);
    if (!fromId) continue;
    for (const [kind, outputs] of Object.entries(kinds)) {
      if (!Array.isArray(outputs)) continue;
      outputs.forEach((targets, outIndex) => {
        if (!Array.isArray(targets)) return;
        for (const t of targets) {
          const toId = idByRawName.get(t.node);
          if (!toId) continue;
          wires.push({
            from: fromId,
            to: toId,
            kind: kind === "main" ? "main" : "ai",
            outIndex,
          });
        }
      });
    }
  }

  // port flags
  const byId = new Map(nodes.map((n) => [n.id, n]));
  for (const w of wires) {
    if (w.kind === "main") {
      const to = byId.get(w.to);
      if (to) to.hasIn = true;
    } else {
      const from = byId.get(w.from);
      const to = byId.get(w.to);
      if (from) from.hasAiPort = true;
      if (to) to.hasAiPort = true;
    }
  }

  const worldW = maxX - minX + PAD * 2;
  const worldH = maxY - minY + PAD * 2;
  return { nodes, stickies, wires, worldW, worldH };
}

/* ------------------------------------------------------------------ */
/* small inline icons for node cards                                   */
/* ------------------------------------------------------------------ */
function NodeGlyph({ icon }: { icon: NodeIcon }) {
  const common = {
    viewBox: "0 0 24 24",
    className: "h-[19px] w-[19px]",
    fill: "none",
    stroke: "currentColor",
    strokeWidth: 1.9,
    strokeLinecap: "round" as const,
    strokeLinejoin: "round" as const,
    "aria-hidden": true,
  };
  switch (icon) {
    case "plane":
      return (
        <svg {...common}>
          <path d="M22 2 11 13M22 2l-7 20-4-9-9-4 20-7z" />
        </svg>
      );
    case "funnel":
      return (
        <svg {...common}>
          <path d="M3 5h18l-7 8v5l-4 2v-7L3 5z" />
        </svg>
      );
    case "download":
      return (
        <svg {...common}>
          <path d="M12 3v11m0 0-4-4m4 4 4-4M4 17v2a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2v-2" />
        </svg>
      );
    case "mic":
      return (
        <svg {...common}>
          <rect x="9" y="3" width="6" height="11" rx="3" />
          <path d="M5 11a7 7 0 0 0 14 0M12 18v3" />
        </svg>
      );
    case "chat":
      return (
        <svg {...common}>
          <path d="M21 11.5a8.5 8.5 0 0 1-8.5 8.5c-1.5 0-3-.4-4.2-1.1L3 20l1.1-5.3A8.5 8.5 0 1 1 21 11.5z" />
        </svg>
      );
    case "cpu":
      return (
        <svg {...common}>
          <rect x="7" y="7" width="10" height="10" rx="2" />
          <rect x="10.5" y="10.5" width="3" height="3" />
          <path d="M9 2v3M15 2v3M9 19v3M15 19v3M2 9h3M2 15h3M19 9h3M19 15h3" />
        </svg>
      );
    case "layers":
      return (
        <svg {...common}>
          <path d="M12 3l9 5-9 5-9-5 9-5z" />
          <path d="M3 13l9 5 9-5" />
        </svg>
      );
    case "branch":
      return (
        <svg {...common}>
          <circle cx="6" cy="5" r="2.5" />
          <circle cx="6" cy="19" r="2.5" />
          <circle cx="18" cy="7" r="2.5" />
          <path d="M6 7.5v9M18 9.5c0 5-9 3.5-11 6.5" />
        </svg>
      );
    case "bolt":
      return (
        <svg viewBox="0 0 24 24" className="h-[19px] w-[19px]" fill="currentColor" aria-hidden="true">
          <path d="M13 2 4 14h6l-1 8 9-12h-6l1-8z" />
        </svg>
      );
    case "clock":
      return (
        <svg {...common}>
          <circle cx="12" cy="12" r="9" />
          <path d="M12 7v5l3.5 2" />
        </svg>
      );
    case "sliders":
      return (
        <svg {...common}>
          <path d="M4 6h10M18 6h2M4 12h4M12 12h8M4 18h13M20 18h0" />
          <circle cx="16" cy="6" r="2" />
          <circle cx="10" cy="12" r="2" />
          <circle cx="18" cy="18" r="2" />
        </svg>
      );
    case "globe":
      return (
        <svg {...common}>
          <circle cx="12" cy="12" r="9" />
          <path d="M3 12h18M12 3c2.8 3.6 2.8 14.4 0 18M12 3c-2.8 3.6-2.8 14.4 0 18" />
        </svg>
      );
    case "table":
      return (
        <svg {...common}>
          <rect x="3" y="4" width="18" height="16" rx="2" />
          <path d="M3 9h18M3 14h18M9 4v16" />
        </svg>
      );
    case "mail":
      return (
        <svg {...common}>
          <rect x="3" y="5" width="18" height="14" rx="2" />
          <path d="m3 7 9 6 9-6" />
        </svg>
      );
    case "drive":
      return (
        <svg {...common}>
          <path d="M3 7a2 2 0 0 1 2-2h4l2 2h8a2 2 0 0 1 2 2v8a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2z" />
        </svg>
      );
    case "slack":
      return (
        <svg {...common}>
          <path d="M9 4v16M15 4v16M4 9h16M4 15h16" />
        </svg>
      );
    case "code":
      return (
        <svg {...common}>
          <path d="m8 6-5 6 5 6M16 6l5 6-5 6" />
        </svg>
      );
    case "split":
      return (
        <svg {...common}>
          <path d="M4 12h6M14 5h6M14 19h6M10 12l4-7M10 12l4 7" />
        </svg>
      );
    case "loop":
      return (
        <svg {...common}>
          <path d="M4 12a8 8 0 0 1 14-5l2 2M20 4v5h-5M20 12a8 8 0 0 1-14 5l-2-2M4 20v-5h5" />
        </svg>
      );
    case "search":
      return (
        <svg {...common}>
          <circle cx="11" cy="11" r="7" />
          <path d="m21 21-4.3-4.3" />
        </svg>
      );
    case "braces":
      return (
        <svg {...common}>
          <path d="M8 4c-2 0-2 2-2 4s0 2-2 4c2 2 2 2 2 4s0 4 2 4M16 4c2 0 2 2 2 4s0 2 2 4c-2 2-2 2-2 4s0 4-2 4" />
        </svg>
      );
    case "reply":
      return (
        <svg {...common}>
          <path d="M9 14 4 9l5-5M4 9h10a6 6 0 0 1 6 6v4" />
        </svg>
      );
    case "webhook":
      return (
        <svg {...common}>
          <circle cx="12" cy="12" r="3" />
          <path d="M12 9c0-4 6-4 6-1M9.5 13.5c-3 2.5 1 7 3.5 5M14.5 13.5c3 2.5-1 7-3.5 5" />
        </svg>
      );
  }
}

/* ------------------------------------------------------------------ */
/* main component                                                      */
/* ------------------------------------------------------------------ */
export function WorkflowCanvas({ files }: { files: WorkflowFile[] }) {
  const [activeId, setActiveId] = useState(files[0].id);
  const [graph, setGraph] = useState<Graph>(() => buildGraph(files[0]));
  const [view, setView] = useState<View>({ tx: 0, ty: 0, scale: 1 });
  const [selectedId, setSelectedId] = useState<string | null>(null);
  const [panelTab, setPanelTab] = useState<"params" | "input">("params");
  const [stageSize, setStageSize] = useState({ w: 1, h: 1 });

  const stageRef = useRef<HTMLDivElement>(null);

  // track the stage size for the minimap viewport rectangle
  useEffect(() => {
    const el = stageRef.current;
    if (!el) return;
    const measure = () => setStageSize({ w: el.clientWidth || 1, h: el.clientHeight || 1 });
    measure();
    const ro = new ResizeObserver(measure);
    ro.observe(el);
    return () => ro.disconnect();
  }, []);

  const file = files.find((f) => f.id === activeId) ?? files[0];
  const nodeById = new Map(graph.nodes.map((n) => [n.id, n]));
  const selected = selectedId ? nodeById.get(selectedId) ?? null : null;

  /* ----- fit / zoom / pan ----- */
  function fitTo(worldW: number, worldH: number) {
    const stage = stageRef.current;
    if (!stage) return;
    const r = stage.getBoundingClientRect();
    if (!r.width || !r.height) return;
    let scale = Math.min((r.width - 56) / worldW, (r.height - 56) / worldH);
    scale = Math.max(0.16, Math.min(scale, 1.1));
    setView({
      scale,
      tx: (r.width - worldW * scale) / 2,
      ty: (r.height - worldH * scale) / 2,
    });
  }

  function zoomBy(factor: number) {
    const stage = stageRef.current;
    if (!stage) return;
    const r = stage.getBoundingClientRect();
    const px = r.width / 2;
    const py = r.height / 2;
    setView((v) => {
      const ns = Math.max(0.12, Math.min(2.2, v.scale * factor));
      const k = ns / v.scale;
      return { scale: ns, tx: px - (px - v.tx) * k, ty: py - (py - v.ty) * k };
    });
  }

  useEffect(() => {
    fitTo(graph.worldW, graph.worldH);
    const raf = requestAnimationFrame(() => fitTo(graph.worldW, graph.worldH));
    return () => cancelAnimationFrame(raf);
  }, [activeId, graph.worldW, graph.worldH]);

  // native wheel listener (needs passive:false to preventDefault)
  useEffect(() => {
    const stage = stageRef.current;
    if (!stage) return;
    const onWheel = (e: WheelEvent) => {
      e.preventDefault();
      const r = stage.getBoundingClientRect();
      const px = e.clientX - r.left;
      const py = e.clientY - r.top;
      const factor = e.deltaY < 0 ? 1.1 : 0.9;
      setView((v) => {
        const ns = Math.max(0.12, Math.min(2.2, v.scale * factor));
        const k = ns / v.scale;
        return { scale: ns, tx: px - (px - v.tx) * k, ty: py - (py - v.ty) * k };
      });
    };
    stage.addEventListener("wheel", onWheel, { passive: false });
    return () => stage.removeEventListener("wheel", onWheel);
  }, []);

  // rescale dot grid with the view
  const stageStyle = {
    backgroundSize: `${22 * view.scale}px ${22 * view.scale}px`,
    backgroundPosition: `${view.tx}px ${view.ty}px`,
  };

  /* ----- pan ----- */
  const panRef = useRef<{ x: number; y: number; tx: number; ty: number; moved: boolean } | null>(null);

  function onStagePointerDown(e: React.PointerEvent<HTMLDivElement>) {
    if (e.button !== 0) return;
    const target = e.target as HTMLElement;
    if (target.closest("[data-ui]")) return;
    panRef.current = { x: e.clientX, y: e.clientY, tx: view.tx, ty: view.ty, moved: false };
    e.currentTarget.setPointerCapture(e.pointerId);
  }
  function onStagePointerMove(e: React.PointerEvent<HTMLDivElement>) {
    const p = panRef.current;
    if (!p) return;
    const dx = e.clientX - p.x;
    const dy = e.clientY - p.y;
    if (Math.abs(dx) + Math.abs(dy) > 3) p.moved = true;
    setView((v) => ({ ...v, tx: p.tx + dx, ty: p.ty + dy }));
  }
  function onStagePointerUp(e: React.PointerEvent<HTMLDivElement>) {
    const p = panRef.current;
    panRef.current = null;
    if (p && !p.moved) {
      // clicking empty canvas closes the panel
      setSelectedId(null);
    }
    if (e.currentTarget.hasPointerCapture(e.pointerId)) e.currentTarget.releasePointerCapture(e.pointerId);
  }

  /* ----- node drag & select ----- */
  const dragRef = useRef<{
    id: string;
    px: number;
    py: number;
    ox: number;
    oy: number;
    moved: boolean;
    pointerId: number;
    scale: number;
  } | null>(null);

  function onNodePointerDown(e: React.PointerEvent<HTMLDivElement>, n: CNode) {
    if (e.button !== 0) return;
    e.stopPropagation();
    dragRef.current = {
      id: n.id,
      px: e.clientX,
      py: e.clientY,
      ox: n.x,
      oy: n.y,
      moved: false,
      pointerId: e.pointerId,
      scale: view.scale,
    };
    e.currentTarget.setPointerCapture(e.pointerId);
  }
  function onNodePointerMove(e: React.PointerEvent<HTMLDivElement>) {
    const d = dragRef.current;
    if (!d || e.pointerId !== d.pointerId) return;
    const dx = (e.clientX - d.px) / d.scale;
    const dy = (e.clientY - d.py) / d.scale;
    if (Math.abs(e.clientX - d.px) + Math.abs(e.clientY - d.py) > 3) d.moved = true;
    if (!d.moved) return;
    e.stopPropagation();
    setGraph((g) => ({
      ...g,
      nodes: g.nodes.map((n) =>
        n.id === d.id ? { ...n, x: Math.round(d.ox + dx), y: Math.round(d.oy + dy) } : n,
      ),
    }));
  }
  function onNodePointerUp(e: React.PointerEvent<HTMLDivElement>) {
    const d = dragRef.current;
    if (!d || e.pointerId !== d.pointerId) return;
    dragRef.current = null;
    if (e.currentTarget.hasPointerCapture(e.pointerId)) e.currentTarget.releasePointerCapture(e.pointerId);
    if (!d.moved) {
      setSelectedId(d.id);
      setPanelTab("params");
    }
  }

  /* ----- workflow switching & reset ----- */
  function switchFile(id: string) {
    if (id === activeId) return;
    const f = files.find((x) => x.id === id);
    if (!f) return;
    setSelectedId(null);
    setActiveId(id);
    setGraph(buildGraph(f));
  }
  function resetLayout() {
    setSelectedId(null);
    const g = buildGraph(file);
    setGraph(g);
    fitTo(g.worldW, g.worldH);
  }

  /* ----- minimap ----- */
  const mmScale = Math.min((MINIMAP_W - 12) / graph.worldW, (MINIMAP_H - 12) / graph.worldH);
  const mmOffX = (MINIMAP_W - graph.worldW * mmScale) / 2;
  const mmOffY = (MINIMAP_H - graph.worldH * mmScale) / 2;
  const stageW = stageSize.w;
  const stageH = stageSize.h;
  const visX = -view.tx / view.scale;
  const visY = -view.ty / view.scale;
  const visW = stageW / view.scale;
  const visH = stageH / view.scale;

  /* ----- wire path helpers ----- */
  function outPoint(n: CNode, outIndex: number) {
    const outs = Math.max(1, n.outs);
    return { x: n.x + NODE_W, y: n.y + (NODE_H * (outIndex + 1)) / (outs + 1) };
  }
  function wirePath(w: CWire): string | null {
    const a = nodeById.get(w.from);
    const b = nodeById.get(w.to);
    if (!a || !b) return null;
    if (w.kind === "main") {
      const p1 = outPoint(a, w.outIndex);
      const p2 = { x: b.x, y: b.y + NODE_H / 2 };
      const dx = p2.x - p1.x;
      const c = Math.max(70, Math.abs(dx) * 0.4);
      return `M ${p1.x} ${p1.y} C ${p1.x + c} ${p1.y}, ${p2.x - c} ${p2.y}, ${p2.x} ${p2.y}`;
    }
    const p1 = { x: a.x + NODE_W / 2, y: a.y + NODE_H };
    const p2 = { x: b.x + NODE_W / 2, y: b.y + NODE_H };
    const c = Math.max(42, Math.abs(p1.y - p2.y) * 0.5);
    return `M ${p1.x} ${p1.y} C ${p1.x} ${p1.y + c}, ${p2.x} ${p2.y + c}, ${p2.x} ${p2.y}`;
  }

  /* ----- panel input text ----- */
  const panelInput = (() => {
    if (!selected) return "";
    const incoming = graph.wires.filter((w) => w.to === selected.id);
    const outgoing = graph.wires.filter((w) => w.from === selected.id);
    const lines: string[] = [];
    if (selected.input) lines.push(selected.input);
    if (incoming.length) {
      lines.push(
        "Receives from:\n" +
          incoming
            .map((w) => {
              const from = nodeById.get(w.from);
              return `  ${from?.label ?? "?"} (${w.kind === "main" ? "main" : "AI connection"})`;
            })
            .join("\n"),
      );
    } else if (!selected.input) {
      lines.push("No incoming connection — this is a start node.");
    }
    if (outgoing.length) {
      lines.push(
        "Sends to:\n" +
          outgoing
            .map((w) => {
              const to = nodeById.get(w.to);
              return `  ${to?.label ?? "?"} (${w.kind === "main" ? "main" : "AI connection"})`;
            })
            .join("\n"),
      );
    }
    return lines.join("\n\n");
  })();

  return (
    <div>
      <div className="overflow-hidden rounded-2xl border border-line bg-white shadow-[0_18px_50px_-28px_rgba(0,0,0,0.25)]">
        {/* top bar */}
        <div className="flex h-12 items-center gap-2 border-b border-line bg-[#fbfaf8] px-2.5">
          <Link
            href="/#work"
            title="Back to all work"
            aria-label="Back to all work"
            className="grid h-8 w-8 shrink-0 place-items-center rounded-lg text-muted transition-colors hover:bg-line/60 hover:text-ink"
          >
            <ArrowLeft className="h-4 w-4" aria-hidden="true" />
          </Link>
          <div className="min-w-0 truncate rounded-lg border border-line bg-white px-3 py-1.5 text-[13px] font-semibold text-ink">
            {file.exportedName}
          </div>
          <span className="hidden items-center gap-1 rounded-full border border-line bg-white px-2.5 py-1 text-[11px] font-medium text-muted sm:inline-flex">
            <Star className="h-3 w-3" aria-hidden="true" /> Replica
          </span>
          <div className="ml-auto flex items-center gap-1.5">
            <button
              type="button"
              onClick={resetLayout}
              title="Reset node positions"
              aria-label="Reset node positions"
              className="grid h-8 w-8 place-items-center rounded-lg border border-line bg-white text-muted transition-colors hover:text-ink"
            >
              <RotateCcw className="h-3.5 w-3.5" aria-hidden="true" />
            </button>
            <button
              type="button"
              onClick={() => fitTo(graph.worldW, graph.worldH)}
              title="Fit view"
              aria-label="Fit view"
              className="grid h-8 w-8 place-items-center rounded-lg border border-line bg-white text-muted transition-colors hover:text-ink"
            >
              <Maximize2 className="h-3.5 w-3.5" aria-hidden="true" />
            </button>
          </div>
        </div>

        {/* stage */}
        <div
          ref={stageRef}
          className="canvas-dotgrid relative h-[480px] touch-none overflow-hidden sm:h-[600px]"
          style={stageStyle}
          onPointerDown={onStagePointerDown}
          onPointerMove={onStagePointerMove}
          onPointerUp={onStagePointerUp}
          onPointerCancel={onStagePointerUp}
        >
          {/* world */}
          <div
            className="absolute left-0 top-0 origin-top-left"
            style={{
              width: graph.worldW,
              height: graph.worldH,
              transform: `translate(${view.tx}px, ${view.ty}px) scale(${view.scale})`,
            }}
          >
            <svg
              className="pointer-events-none absolute left-0 top-0 overflow-visible"
              width={graph.worldW}
              height={graph.worldH}
              aria-hidden="true"
            >
              {graph.wires.map((w, idx) => {
                const d = wirePath(w);
                if (!d) return null;
                return <path key={idx} d={d} data-kind={w.kind} className="canvas-wire" />;
              })}
            </svg>

            {/* sticky notes (background) */}
            {graph.stickies.map((s) => (
              <div
                key={s.id}
                aria-hidden="true"
                className="pointer-events-none absolute z-0 rounded-lg border border-[#ecdc9f] bg-[#fff8dc]/80 p-3 text-[13px] leading-snug text-[#7a6520]"
                style={{ left: s.x, top: s.y, width: s.w, height: s.h }}
              >
                {s.text}
              </div>
            ))}

            {/* nodes */}
            {graph.nodes.map((n) => {
              const isSelected = n.id === selectedId;
              return (
                <div
                  key={n.id}
                  data-ui
                  role="button"
                  tabIndex={0}
                  aria-label={`${n.label} — ${n.type}`}
                  className={`canvas-node absolute z-[2] flex cursor-pointer select-none items-center gap-[9px] rounded-[10px] border bg-white px-[9px] py-[8px] shadow-[0_2px_8px_rgba(0,0,0,0.06)] ${
                    isSelected ? "selected" : ""
                  }`}
                  style={{
                    left: n.x,
                    top: n.y,
                    width: NODE_W,
                    height: NODE_H,
                    borderColor: "#dcd8d2",
                  }}
                  onPointerDown={(e) => onNodePointerDown(e, n)}
                  onPointerMove={onNodePointerMove}
                  onPointerUp={onNodePointerUp}
                  onKeyDown={(e) => {
                    if (e.key === "Enter" || e.key === " ") {
                      e.preventDefault();
                      setSelectedId(n.id);
                      setPanelTab("params");
                    }
                  }}
                >
                  {n.hasIn && <span className="canvas-port-in absolute -left-[7px] top-1/2 h-[11px] w-[11px] -translate-y-1/2 rounded-full border-2 border-[#9aa3b2] bg-white" />}
                  <div
                    className="flex h-[34px] w-[34px] shrink-0 items-center justify-center rounded-lg text-white"
                    style={{ backgroundColor: n.color }}
                  >
                    <NodeGlyph icon={n.icon} />
                  </div>
                  <div className="min-w-0">
                    <div className="truncate text-[13px] font-semibold leading-tight text-[#161616]">
                      {n.label}
                    </div>
                    {n.sub ? (
                      <div className="truncate text-[10.5px] leading-tight text-[#767676]">{n.sub}</div>
                    ) : null}
                  </div>
                  {Array.from({ length: n.outs }).map((_, i) => (
                    <span
                      key={i}
                      className="absolute -right-[7px] h-[11px] w-[11px] -translate-y-1/2 rounded-full border-2 border-[#9aa3b2] bg-white"
                      style={{ top: `${((i + 1) / (n.outs + 1)) * 100}%` }}
                    />
                  ))}
                  {n.hasAiPort && (
                    <span className="absolute -bottom-[7px] left-1/2 h-[11px] w-[11px] -translate-x-1/2 rounded-full border-2 border-[#b9a3d8] bg-white" />
                  )}
                </div>
              );
            })}
          </div>

          {/* zoom controls */}
          <div
            data-ui
            className="absolute bottom-3 left-3 z-20 flex items-center overflow-hidden rounded-lg border border-line bg-white text-ink shadow-sm"
          >
            <button
              type="button"
              onClick={() => zoomBy(1 / 1.2)}
              aria-label="Zoom out"
              title="Zoom out"
              className="grid h-8 w-8 place-items-center text-muted hover:bg-paper hover:text-ink"
            >
              <Minus className="h-3.5 w-3.5" aria-hidden="true" />
            </button>
            <span className="w-12 text-center text-xs tabular-nums text-muted">
              {Math.round(view.scale * 100)}%
            </span>
            <button
              type="button"
              onClick={() => zoomBy(1.2)}
              aria-label="Zoom in"
              title="Zoom in"
              className="grid h-8 w-8 place-items-center text-muted hover:bg-paper hover:text-ink"
            >
              <Plus className="h-3.5 w-3.5" aria-hidden="true" />
            </button>
          </div>

          {/* minimap */}
          <div
            aria-hidden="true"
            className="absolute bottom-3 right-3 z-20 hidden overflow-hidden rounded-lg border border-line bg-white/95 sm:block"
            style={{ width: MINIMAP_W, height: MINIMAP_H }}
          >
            {graph.nodes.map((n) => (
              <div
                key={n.id}
                className="absolute rounded-[2px] bg-[#c3c8d0]"
                style={{
                  left: mmOffX + n.x * mmScale,
                  top: mmOffY + n.y * mmScale,
                  width: Math.max(3, NODE_W * mmScale),
                  height: Math.max(2, NODE_H * mmScale),
                }}
              />
            ))}
            <div
              className="absolute rounded-[2px] border border-accent bg-accent/5"
              style={{
                left: mmOffX + visX * mmScale,
                top: mmOffY + visY * mmScale,
                width: Math.max(6, visW * mmScale),
                height: Math.max(6, visH * mmScale),
              }}
            />
          </div>

          {/* node settings panel */}
          <aside
            data-ui
            aria-label={`${selected ? selected.label : "Node"} settings`}
            className={`absolute right-0 top-0 z-30 flex h-full w-[350px] max-w-[90%] flex-col border-l border-line bg-white transition-transform duration-200 ease-out ${
              selected ? "translate-x-0" : "pointer-events-none translate-x-full"
            }`}
          >
            {selected && (
              <>
                <div className="relative border-b border-line px-4 pb-3 pt-4">
                  <div className="font-mono text-[10.5px] text-muted">{selected.type}</div>
                  <h3 className="mt-1 pr-6 font-display text-lg font-bold tracking-tight text-ink">
                    {selected.label}
                  </h3>
                  {selected.rawName !== selected.label && (
                    <div className="mt-0.5 text-[11px] text-muted">
                      Node name in export: {selected.rawName}
                    </div>
                  )}
                  <button
                    type="button"
                    onClick={() => setSelectedId(null)}
                    aria-label="Close node settings"
                    className="absolute right-3 top-3 grid h-7 w-7 place-items-center rounded-md text-muted hover:bg-paper hover:text-ink"
                  >
                    <X className="h-4 w-4" aria-hidden="true" />
                  </button>
                </div>
                <div className="flex gap-1 border-b border-line px-3 pt-2">
                  {(
                    [
                      ["params", "Parameters"],
                      ["input", "Input"],
                    ] as const
                  ).map(([key, label]) => (
                    <button
                      key={key}
                      type="button"
                      onClick={() => setPanelTab(key)}
                      className={`border-b-2 px-2.5 pb-2 pt-1 text-[13px] transition-colors ${
                        panelTab === key
                          ? "border-accent font-medium text-ink"
                          : "border-transparent text-muted hover:text-ink"
                      }`}
                    >
                      {label}
                    </button>
                  ))}
                </div>
                <div className="flex-1 overflow-y-auto px-4 py-4 text-[13px]">
                  {panelTab === "params" ? (
                    <>
                      <p className="mb-4 leading-relaxed text-[#4a4a4a]">{selected.desc}</p>
                      {selected.params.length ? (
                        <div className="space-y-3">
                          {selected.params.map(([k, v], i) => (
                            <div key={i}>
                              <div className="mb-1 text-[11px] font-medium text-muted">{k}</div>
                              <div className="whitespace-pre-wrap break-words rounded-md border border-line bg-paper px-2.5 py-1.5 font-mono text-[11.5px] leading-relaxed text-[#333]">
                                {v}
                              </div>
                            </div>
                          ))}
                        </div>
                      ) : (
                        <p className="text-muted">This node has no parameters set.</p>
                      )}
                    </>
                  ) : (
                    <pre className="whitespace-pre-wrap break-words rounded-lg border border-line bg-paper p-3 font-mono text-[11.5px] leading-relaxed text-[#333]">
                      {panelInput}
                    </pre>
                  )}
                </div>
                <div className="border-t border-line px-4 py-2.5 text-[11px] text-muted">
                  Read from the exported workflow JSON. The canvas is a read-only replica.
                </div>
              </>
            )}
          </aside>
        </div>

        {/* caption */}
        <div className="flex flex-wrap items-center justify-between gap-x-4 gap-y-1 border-t border-line bg-[#fbfaf8] px-3.5 py-3 text-xs text-muted">
          <span>
            <b className="text-ink">Presentation replica</b> — laid out from the export&apos;s
            coordinates; a few AI sub-nodes are nudged apart so cards don&apos;t collide. Drag
            to pan · scroll to zoom · drag a node · click a node for its settings. Not
            connected to a live n8n instance.
          </span>
          <span className="whitespace-nowrap">
            {file.exportedName} · {file.raw.nodes.length} nodes · n8n 2.46.4
          </span>
        </div>
      </div>

      {/* workflow tabs */}
      {files.length > 1 && (
        <div className="mt-4 flex flex-wrap gap-2" role="tablist" aria-label="Workflow files">
          {files.map((f) => {
            const on = f.id === activeId;
            return (
              <button
                key={f.id}
                type="button"
                role="tab"
                aria-selected={on}
                onClick={() => switchFile(f.id)}
                className={`rounded-full border px-4 py-2 text-[13px] font-medium transition-colors ${
                  on
                    ? "border-ink bg-ink text-white"
                    : "border-line bg-white text-muted hover:border-ink hover:text-ink"
                }`}
              >
                {f.tab} <span className={on ? "text-white/70" : "text-muted"}>({f.raw.nodes.length} nodes)</span>
              </button>
            );
          })}
        </div>
      )}
      <p className="mt-3 text-sm text-muted">
        Click any node for its parameters.
        {files.length > 1
          ? " Use the tabs below the canvas to switch between the exported workflow files."
          : ""}
      </p>
    </div>
  );
}
