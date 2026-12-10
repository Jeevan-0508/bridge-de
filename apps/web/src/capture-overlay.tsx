import { useEffect, useRef, useState, type PointerEvent } from "react";
import { invoke } from "@tauri-apps/api/core";
import { listen } from "@tauri-apps/api/event";
import type { CaptureBounds } from "./nativeCapture";
import "./capture-overlay.css";

type Point = { x: number; y: number };

export function CaptureOverlay() {
  const [bounds, setBounds] = useState<CaptureBounds | null>(null);
  const [start, setStart] = useState<Point | null>(null);
  const [current, setCurrent] = useState<Point | null>(null);
  const dragging = useRef(false);

  useEffect(() => {
    void invoke<CaptureBounds>("capture_bounds").then(setBounds).catch(() => undefined);
    let unlisten: (() => void) | undefined;
    void listen("capture-reset", () => {
      dragging.current = false;
      setStart(null);
      setCurrent(null);
    }).then((dispose) => { unlisten = dispose; });
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") void invoke("cancel_capture");
    };
    window.addEventListener("keydown", onKeyDown);
    return () => { window.removeEventListener("keydown", onKeyDown); unlisten?.(); };
  }, []);

  const point = (event: PointerEvent): Point => ({ x: event.clientX, y: event.clientY });
  const onPointerDown = (event: PointerEvent) => {
    event.currentTarget.setPointerCapture(event.pointerId);
    dragging.current = true;
    const next = point(event);
    setStart(next);
    setCurrent(next);
  };
  const onPointerMove = (event: PointerEvent) => {
    if (dragging.current) setCurrent(point(event));
  };
  const onPointerUp = (event: PointerEvent) => {
    if (!dragging.current || !start || !bounds) return;
    dragging.current = false;
    const end = point(event);
    const scale = window.devicePixelRatio || bounds.scaleFactor || 1;
    const left = Math.min(start.x, end.x);
    const top = Math.min(start.y, end.y);
    const width = Math.abs(end.x - start.x);
    const height = Math.abs(end.y - start.y);
    if (width < 4 || height < 4) {
      setStart(null);
      setCurrent(null);
      return;
    }
    void invoke("complete_capture", {
      selection: {
        x: bounds.x + Math.round(left * scale),
        y: bounds.y + Math.round(top * scale),
        width: Math.round(width * scale),
        height: Math.round(height * scale)
      }
    }).catch(() => undefined);
  };

  const selection = start && current ? {
    left: Math.min(start.x, current.x),
    top: Math.min(start.y, current.y),
    width: Math.abs(current.x - start.x),
    height: Math.abs(current.y - start.y)
  } : null;

  return <main className="capture-overlay" onPointerDown={onPointerDown} onPointerMove={onPointerMove} onPointerUp={onPointerUp}>
    <div className="capture-instructions">Drag to select · Esc to cancel</div>
    {selection && <div className="capture-selection" style={{ left: selection.left, top: selection.top, width: selection.width, height: selection.height }} />}
  </main>;
}
