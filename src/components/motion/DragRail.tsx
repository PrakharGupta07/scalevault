"use client";

import { useRef, type PointerEvent, type ReactNode } from "react";

/**
 * Horizontal scroll container that can also be dragged with a mouse/pen,
 * like a native touch scroll. Clicks still fire normally — a drag is only
 * recognized once the pointer has moved a few pixels.
 */
export function DragRail({
  children,
  className = "",
}: {
  children: ReactNode;
  className?: string;
}) {
  const railRef = useRef<HTMLDivElement>(null);

  function onPointerDown(e: PointerEvent<HTMLDivElement>) {
    const el = railRef.current;
    if (!el) return;
    const startX = e.clientX;
    const startLeft = el.scrollLeft;
    let moved = false;
    el.style.cursor = "grabbing";

    function move(ev: PointerEvent | globalThis.PointerEvent) {
      const dx = (ev as globalThis.PointerEvent).clientX - startX;
      if (Math.abs(dx) > 4) moved = true;
      if (el) el.scrollLeft = startLeft - dx;
    }
    function up(ev: globalThis.PointerEvent) {
      if (el) el.style.cursor = "grab";
      window.removeEventListener("pointermove", move as EventListener);
      window.removeEventListener("pointerup", up);
      if (moved) {
        ev.preventDefault();
        ev.stopPropagation();
      }
    }
    window.addEventListener("pointermove", move as EventListener);
    window.addEventListener("pointerup", up, true);
  }

  return (
    <div
      ref={railRef}
      onPointerDown={onPointerDown}
      className={`rail cursor-grab overflow-x-auto ${className}`}
      style={{ scrollSnapType: "x proximity" }}
    >
      {children}
    </div>
  );
}
