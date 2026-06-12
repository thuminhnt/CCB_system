import { useRef, type PointerEvent as ReactPointerEvent } from "react";
import { Link } from "react-router-dom";
import { gsap, prefersReducedMotion, useGSAP } from "@/shared/motion/gsap";
import {
  USER_HOME_TIMELINE_YEARS,
  type UserHomeTimelineYear,
} from "@/features/user/home/userHomeContent";

type Translate = (key: string, params?: Record<string, string | number>) => string;

const SCROLL_PX_PER_TICK = 0.55;
const RESUME_AFTER_MS = 1800;

function TimelineRow({
  year,
  t,
  duplicate = false,
}: {
  year: UserHomeTimelineYear;
  t: Translate;
  duplicate?: boolean;
}) {
  return (
    <div className="uc-timeline__row" role="listitem" aria-hidden={duplicate || undefined}>
      <span className="uc-timeline__node" aria-hidden="true" />
      <Link
        to="/history"
        className="uc-timeline__item"
        tabIndex={duplicate ? -1 : undefined}
      >
        <p className="uc-timeline__period">{year}</p>
        <h3 className="uc-timeline__title">
          {t(`user_home.timeline.items.${year}.title`)}
        </h3>
        <p className="uc-timeline__desc">
          {t(`user_home.timeline.items.${year}.description`)}
        </p>
      </Link>
    </div>
  );
}

export function TimelineAutoScrollList({ t }: { t: Translate }) {
  const listRef = useRef<HTMLDivElement>(null);
  const pausedRef = useRef(false);
  const userActiveRef = useRef(false);
  const dragRef = useRef({ active: false, pointerId: -1, startY: 0, startScrollTop: 0 });
  const resumeTimerRef = useRef<ReturnType<typeof setTimeout> | undefined>(undefined);
  const loopEnabled = !prefersReducedMotion();

  const scheduleResume = () => {
    if (resumeTimerRef.current) {
      clearTimeout(resumeTimerRef.current);
    }
    resumeTimerRef.current = setTimeout(() => {
      userActiveRef.current = false;
      pausedRef.current = false;
    }, RESUME_AFTER_MS);
  };

  const wrapScroll = (el: HTMLDivElement, allowBackward = false) => {
    const half = el.scrollHeight / 2;
    if (half <= 0) return;
    if (el.scrollTop >= half) {
      el.scrollTop -= half;
    } else if (allowBackward && el.scrollTop < 1) {
      el.scrollTop += half;
    }
  };

  useGSAP(
    () => {
      const el = listRef.current;
      if (!el || prefersReducedMotion()) return;

      let ticking = false;

      const tick = () => {
        if (!ticking || pausedRef.current || userActiveRef.current) return;

        const half = el.scrollHeight / 2;
        const maxScroll = el.scrollHeight - el.clientHeight;
        if (maxScroll <= 1 || half <= 0) return;

        el.scrollTop += SCROLL_PX_PER_TICK;
        if (el.scrollTop >= half) {
          el.scrollTop -= half;
        }
      };

      const syncTicker = () => {
        const maxScroll = el.scrollHeight - el.clientHeight;
        const shouldRun = maxScroll > 1;
        if (shouldRun && !ticking) {
          gsap.ticker.add(tick);
          ticking = true;
        } else if (!shouldRun && ticking) {
          gsap.ticker.remove(tick);
          ticking = false;
        }
        wrapScroll(el);
      };

      syncTicker();
      const ro = new ResizeObserver(syncTicker);
      ro.observe(el);
      const track = el.querySelector(".uc-timeline__track");
      if (track) ro.observe(track);

      return () => {
        if (ticking) gsap.ticker.remove(tick);
        ro.disconnect();
        if (resumeTimerRef.current) {
          clearTimeout(resumeTimerRef.current);
        }
      };
    },
    { scope: listRef, dependencies: [loopEnabled] }
  );

  const onScroll = () => {
    const el = listRef.current;
    if (!el || !loopEnabled) return;
    wrapScroll(el, userActiveRef.current);
  };

  const onWheel = () => {
    userActiveRef.current = true;
    pausedRef.current = true;
    scheduleResume();
  };

  const onPointerDown = (event: ReactPointerEvent<HTMLDivElement>) => {
    if (event.button !== 0) return;
    const el = listRef.current;
    if (!el) return;

    dragRef.current = {
      active: true,
      pointerId: event.pointerId,
      startY: event.clientY,
      startScrollTop: el.scrollTop,
    };
    userActiveRef.current = true;
    pausedRef.current = true;
    el.classList.add("is-dragging");
    el.setPointerCapture(event.pointerId);
  };

  const onPointerMove = (event: ReactPointerEvent<HTMLDivElement>) => {
    const el = listRef.current;
    const drag = dragRef.current;
    if (!el || !drag.active || event.pointerId !== drag.pointerId) return;

    el.scrollTop = drag.startScrollTop - (event.clientY - drag.startY);
    wrapScroll(el, true);
  };

  const endDrag = (event: ReactPointerEvent<HTMLDivElement>) => {
    const el = listRef.current;
    const drag = dragRef.current;
    if (!el || !drag.active || event.pointerId !== drag.pointerId) return;

    dragRef.current.active = false;
    el.classList.remove("is-dragging");
    try {
      el.releasePointerCapture(event.pointerId);
    } catch {
      /* already released */
    }
    scheduleResume();
  };

  return (
    <div
      ref={listRef}
      className="uc-timeline__list"
      role="list"
      aria-label={t("user_home.timeline.list_aria")}
      data-lenis-prevent
      onScroll={onScroll}
      onWheel={onWheel}
      onPointerDown={onPointerDown}
      onPointerMove={onPointerMove}
      onPointerUp={endDrag}
      onPointerCancel={endDrag}
    >
      <div className="uc-timeline__track">
        <span className="uc-timeline__spine" aria-hidden="true" />
        {USER_HOME_TIMELINE_YEARS.map((year) => (
          <TimelineRow key={year} year={year} t={t} />
        ))}
        {loopEnabled
          ? USER_HOME_TIMELINE_YEARS.map((year) => (
              <TimelineRow key={`${year}-loop`} year={year} t={t} duplicate />
            ))
          : null}
      </div>
    </div>
  );
}
