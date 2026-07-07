import { useCallback, useEffect, useLayoutEffect, useRef, useState } from "react";

const STORAGE_KEY = "ccb.history.timeline_launcher_pos.v2";
const HERO_ANCHOR_SELECTOR = ".uc-history-hero";
const HERO_ANCHOR_MARGIN_RIGHT = 20;

type Point = {
  x: number;
  y: number;
};

type UseHistoryTimelineLauncherDragOptions = {
  estimatedSize: Point;
};

function readStoredPosition(): Point | null {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return null;
    const parsed: unknown = JSON.parse(raw);
    if (
      typeof parsed === "object" &&
      parsed != null &&
      "x" in parsed &&
      "y" in parsed &&
      typeof parsed.x === "number" &&
      typeof parsed.y === "number"
    ) {
      return { x: parsed.x, y: parsed.y };
    }
  } catch {
    return null;
  }
  return null;
}

function writeStoredPosition(point: Point) {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(point));
  } catch {
    // ignore quota / private mode
  }
}

function clampPosition(point: Point, size: Point): Point {
  const maxX = Math.max(8, window.innerWidth - size.x - 8);
  const maxY = Math.max(8, window.innerHeight - size.y - 8);
  return {
    x: Math.min(Math.max(8, point.x), maxX),
    y: Math.min(Math.max(8, point.y), maxY),
  };
}

function getHeroAnchoredPosition(size: Point): Point | null {
  const hero = document.querySelector(HERO_ANCHOR_SELECTOR);
  if (!hero) return null;
  const rect = hero.getBoundingClientRect();
  if (rect.height < 48) return null;
  return clampPosition(
    {
      x: rect.right - size.x - HERO_ANCHOR_MARGIN_RIGHT,
      y: rect.top + rect.height / 2 - size.y / 2,
    },
    size
  );
}

export function useHistoryTimelineLauncherDrag({
  estimatedSize,
}: UseHistoryTimelineLauncherDragOptions) {
  const nodeRef = useRef<HTMLButtonElement>(null);
  const dragOffsetRef = useRef<Point>({ x: 0, y: 0 });
  const draggingRef = useRef(false);
  const movedRef = useRef(false);
  const anchoredRef = useRef(false);
  const [position, setPosition] = useState<Point>(() => {
    const stored = readStoredPosition();
    if (stored) return clampPosition(stored, estimatedSize);
    const anchored = getHeroAnchoredPosition(estimatedSize);
    if (anchored) return anchored;
    return clampPosition(
      {
        x: window.innerWidth - estimatedSize.x - HERO_ANCHOR_MARGIN_RIGHT,
        y: 140,
      },
      estimatedSize
    );
  });
  const [dragging, setDragging] = useState(false);

  const measureSize = useCallback((): Point => {
    const node = nodeRef.current;
    if (!node) return estimatedSize;
    return { x: node.offsetWidth, y: node.offsetHeight };
  }, [estimatedSize]);

  const clampCurrent = useCallback(
    (point: Point) => clampPosition(point, measureSize()),
    [measureSize]
  );

  const applyHeroAnchor = useCallback(() => {
    if (readStoredPosition() || anchoredRef.current) return false;
    const anchored = getHeroAnchoredPosition(measureSize());
    if (!anchored) return false;
    anchoredRef.current = true;
    setPosition(anchored);
    return true;
  }, [measureSize]);

  useLayoutEffect(() => {
    const stored = readStoredPosition();
    if (stored) {
      setPosition(clampPosition(stored, measureSize()));
      return;
    }
    if (applyHeroAnchor()) return;

    const id = window.setInterval(() => {
      if (applyHeroAnchor()) {
        window.clearInterval(id);
      }
    }, 120);

    return () => window.clearInterval(id);
  }, [applyHeroAnchor, measureSize]);

  useEffect(() => {
    const onResize = () => {
      setPosition((current) => clampCurrent(current));
    };
    window.addEventListener("resize", onResize);
    return () => window.removeEventListener("resize", onResize);
  }, [clampCurrent]);

  const onPointerDown = useCallback((event: React.PointerEvent<HTMLButtonElement>) => {
    if (event.button !== 0) return;
    const node = event.currentTarget;
    const rect = node.getBoundingClientRect();
    dragOffsetRef.current = {
      x: event.clientX - rect.left,
      y: event.clientY - rect.top,
    };
    movedRef.current = false;
    draggingRef.current = true;
    setDragging(true);
    node.setPointerCapture(event.pointerId);
  }, []);

  const onPointerMove = useCallback(
    (event: React.PointerEvent<HTMLButtonElement>) => {
      if (!draggingRef.current) return;
      const next = clampCurrent({
        x: event.clientX - dragOffsetRef.current.x,
        y: event.clientY - dragOffsetRef.current.y,
      });
      if (Math.abs(next.x - position.x) > 3 || Math.abs(next.y - position.y) > 3) {
        movedRef.current = true;
      }
      setPosition(next);
    },
    [clampCurrent, position.x, position.y]
  );

  const finishDrag = useCallback(
    (event: React.PointerEvent<HTMLButtonElement>) => {
      if (!draggingRef.current) return;
      draggingRef.current = false;
      setDragging(false);
      if (event.currentTarget.hasPointerCapture(event.pointerId)) {
        event.currentTarget.releasePointerCapture(event.pointerId);
      }
      setPosition((current) => {
        const clamped = clampCurrent(current);
        writeStoredPosition(clamped);
        return clamped;
      });
    },
    [clampCurrent]
  );

  const consumeMovedFlag = useCallback(() => {
    const moved = movedRef.current;
    movedRef.current = false;
    return moved;
  }, []);

  return {
    nodeRef,
    position,
    dragging,
    onPointerDown,
    onPointerMove,
    onPointerUp: finishDrag,
    onPointerCancel: finishDrag,
    consumeMovedFlag,
  };
}
