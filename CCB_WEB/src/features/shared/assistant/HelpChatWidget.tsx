import { useCallback, useEffect, useRef, useState } from "react";
import { Link } from "react-router-dom";
import { MessageCircle, Send, X } from "lucide-react";
import { useI18n } from "@/i18n/I18nProvider";
import { assistantLinkHref } from "@/features/shared/assistant/assistantLinkHref";
import type { AssistantLink, ChatMessage } from "@/features/shared/assistant/assistant.types";
import { useAssistantChat } from "@/features/shared/assistant/useAssistantChat";
import { Button } from "@/ui/button";
import { Spinner } from "@/ui/spinner";
import "@/features/shared/assistant/helpChat.css";

const POSITION_STORAGE_KEY = "ccb.help-chat.position";
const DRAG_THRESHOLD_PX = 6;
const VIEWPORT_MARGIN_PX = 12;

type Point = { x: number; y: number };

function readStoredPosition(): Point | null {
  try {
    const raw = localStorage.getItem(POSITION_STORAGE_KEY);
    if (!raw) return null;
    const parsed: unknown = JSON.parse(raw);
    if (
      typeof parsed === "object" &&
      parsed !== null &&
      typeof (parsed as Point).x === "number" &&
      typeof (parsed as Point).y === "number"
    ) {
      return parsed as Point;
    }
  } catch {
    // ignore invalid storage
  }
  return null;
}

function clampPosition(point: Point, size: { width: number; height: number }): Point {
  const maxX = Math.max(VIEWPORT_MARGIN_PX, window.innerWidth - size.width - VIEWPORT_MARGIN_PX);
  const maxY = Math.max(VIEWPORT_MARGIN_PX, window.innerHeight - size.height - VIEWPORT_MARGIN_PX);
  return {
    x: Math.min(Math.max(VIEWPORT_MARGIN_PX, point.x), maxX),
    y: Math.min(Math.max(VIEWPORT_MARGIN_PX, point.y), maxY),
  };
}

function defaultBottomRight(size: { width: number; height: number }): Point {
  return clampPosition(
    {
      x: window.innerWidth - size.width - 20,
      y: window.innerHeight - size.height - 20,
    },
    size
  );
}

function resolveMessage(t: (key: string, params?: Record<string, string>) => string, msg: ChatMessage) {
  if (msg.text) return msg.text;
  if (msg.messageKey) return t(msg.messageKey, msg.params);
  return "";
}

function AssistantLinks({ links, t }: { links: AssistantLink[]; t: (key: string) => string }) {
  if (links.length === 0) return null;

  return (
    <ul className="help-chat__links">
      {links.map((link) => {
        const href = assistantLinkHref(link);
        const label = link.title.startsWith("assistant.") ? t(link.title) : link.title;
        return (
          <li key={`${link.type}-${link.id}`}>
            <Link to={href} className="help-chat__link">
              {label}
            </Link>
          </li>
        );
      })}
    </ul>
  );
}

function formatAssistantText(text: string) {
  return text.split(/\*\*([^*\n]+)\*\*/g).map((part, index) =>
    index % 2 ? <strong key={index}>{part}</strong> : part
  );
}

function ChatBubble({
  message,
  onSuggestion,
}: {
  message: ChatMessage;
  onSuggestion: (text: string) => void;
}) {
  const { t } = useI18n();
  const isUser = message.role === "user";

  if (message.loading) {
    return (
      <div className="help-chat__bubble help-chat__bubble--assistant" aria-live="polite">
        <Spinner className="size-4" />
        <span className="sr-only">{t("assistant.thinking")}</span>
      </div>
    );
  }

  return (
    <div
      className={
        isUser
          ? "help-chat__bubble help-chat__bubble--user"
          : "help-chat__bubble help-chat__bubble--assistant"
      }
    >
      <p className="help-chat__bubble-text">
        {isUser ? resolveMessage(t, message) : formatAssistantText(resolveMessage(t, message))}
      </p>
      {!isUser && message.aiPowered ? (
        <span className="help-chat__ai-badge">{t("assistant.ai_badge")}</span>
      ) : null}
      {!isUser && message.links ? <AssistantLinks links={message.links} t={t} /> : null}
      {!isUser && message.suggestions && message.suggestions.length > 0 ? (
        <div className="help-chat__suggestions">
          {message.suggestions.map((key) => (
            <button
              key={key}
              type="button"
              className="help-chat__chip"
              onClick={() => onSuggestion(t(key))}
            >
              {t(key)}
            </button>
          ))}
        </div>
      ) : null}
    </div>
  );
}

export function HelpChatWidget() {
  const { t } = useI18n();
  const [open, setOpen] = useState(false);
  const [draft, setDraft] = useState("");
  const [position, setPosition] = useState<Point | null>(null);
  const [dragging, setDragging] = useState(false);
  const { messages, sending, ensureWelcome, sendMessage } = useAssistantChat();
  const listRef = useRef<HTMLDivElement>(null);
  const inputRef = useRef<HTMLInputElement>(null);
  const rootRef = useRef<HTMLDivElement>(null);
  const positionRef = useRef<Point | null>(null);
  const scrollDragRef = useRef({ active: false, startY: 0, startScrollTop: 0 });
  const moveDragRef = useRef({
    active: false,
    moved: false,
    pointerId: -1,
    startX: 0,
    startY: 0,
    originX: 0,
    originY: 0,
  });

  const syncPosition = useCallback((next?: Point) => {
    const el = rootRef.current;
    if (!el) return;
    const rect = el.getBoundingClientRect();
    const size = { width: rect.width, height: rect.height };
    setPosition((prev) => clampPosition(next ?? prev ?? defaultBottomRight(size), size));
  }, []);

  useEffect(() => {
    const stored = readStoredPosition();
    const el = rootRef.current;
    if (!el) return;
    const rect = el.getBoundingClientRect();
    const size = { width: rect.width, height: rect.height };
    setPosition(clampPosition(stored ?? defaultBottomRight(size), size));
  }, []);

  useEffect(() => {
    syncPosition();
  }, [open, syncPosition]);

  useEffect(() => {
    const onResize = () => syncPosition();
    window.addEventListener("resize", onResize);
    return () => window.removeEventListener("resize", onResize);
  }, [syncPosition]);

  useEffect(() => {
    if (!position) return;
    positionRef.current = position;
    localStorage.setItem(POSITION_STORAGE_KEY, JSON.stringify(position));
  }, [position]);

  useEffect(() => {
    const root = rootRef.current;
    if (!root) return;

    const drag = moveDragRef.current;

    const isInteractiveTarget = (target: EventTarget | null) =>
      target instanceof Element &&
      Boolean(
        target.closest(
          ".help-chat__close, .help-chat__input, .help-chat__send, .help-chat__chip, .help-chat__link, .help-chat__messages"
        )
      );

    const onPointerDown = (event: PointerEvent) => {
      if (event.button !== 0 || isInteractiveTarget(event.target)) return;
      if (
        !(event.target instanceof Element) ||
        !event.target.closest(".help-chat__launcher, .help-chat__header")
      ) {
        return;
      }

      drag.active = true;
      drag.moved = false;
      drag.pointerId = event.pointerId;
      drag.startX = event.clientX;
      drag.startY = event.clientY;
      drag.originX = positionRef.current?.x ?? 0;
      drag.originY = positionRef.current?.y ?? 0;
      // Capture only once a real drag starts (see onPointerMove); capturing on
      // pointerdown retargets the native click to root, so a plain tap never
      // reaches the launcher button and the panel would not open.
    };

    const onPointerMove = (event: PointerEvent) => {
      if (!drag.active || event.pointerId !== drag.pointerId) return;

      const deltaX = event.clientX - drag.startX;
      const deltaY = event.clientY - drag.startY;
      if (!drag.moved && Math.hypot(deltaX, deltaY) < DRAG_THRESHOLD_PX) return;

      if (!drag.moved) {
        drag.moved = true;
        root.setPointerCapture(event.pointerId);
        setDragging(true);
      }
      const el = rootRef.current;
      if (!el) return;
      const rect = el.getBoundingClientRect();
      const size = { width: rect.width, height: rect.height };
      setPosition(
        clampPosition(
          { x: drag.originX + deltaX, y: drag.originY + deltaY },
          size
        )
      );
    };

    const endDrag = (event: PointerEvent) => {
      if (!drag.active || event.pointerId !== drag.pointerId) return;
      drag.active = false;
      if (root.hasPointerCapture(event.pointerId)) {
        root.releasePointerCapture(event.pointerId);
      }
      setDragging(false);
    };

    root.addEventListener("pointerdown", onPointerDown);
    root.addEventListener("pointermove", onPointerMove);
    root.addEventListener("pointerup", endDrag);
    root.addEventListener("pointercancel", endDrag);

    return () => {
      drag.active = false;
      setDragging(false);
      root.removeEventListener("pointerdown", onPointerDown);
      root.removeEventListener("pointermove", onPointerMove);
      root.removeEventListener("pointerup", endDrag);
      root.removeEventListener("pointercancel", endDrag);
    };
  }, []);

  useEffect(() => {
    if (open) {
      ensureWelcome();
      window.requestAnimationFrame(() => inputRef.current?.focus());
    }
  }, [open, ensureWelcome]);

  useEffect(() => {
    const el = listRef.current;
    if (!el || !open) return;

    const drag = scrollDragRef.current;

    const isInteractiveTarget = (target: EventTarget | null) =>
      target instanceof Element && Boolean(target.closest("a, button, input, textarea"));

    const onPointerDown = (event: PointerEvent) => {
      if (event.button !== 0 || isInteractiveTarget(event.target)) return;
      drag.active = true;
      drag.startY = event.clientY;
      drag.startScrollTop = el.scrollTop;
      el.setPointerCapture(event.pointerId);
      el.classList.add("help-chat__messages--dragging");
    };

    const onPointerMove = (event: PointerEvent) => {
      if (!drag.active) return;
      el.scrollTop = drag.startScrollTop - (event.clientY - drag.startY);
    };

    const endDrag = (event: PointerEvent) => {
      if (!drag.active) return;
      drag.active = false;
      if (el.hasPointerCapture(event.pointerId)) {
        el.releasePointerCapture(event.pointerId);
      }
      el.classList.remove("help-chat__messages--dragging");
    };

    const onWheel = (event: WheelEvent) => {
      event.preventDefault();
    };

    el.addEventListener("pointerdown", onPointerDown);
    el.addEventListener("pointermove", onPointerMove);
    el.addEventListener("pointerup", endDrag);
    el.addEventListener("pointercancel", endDrag);
    el.addEventListener("wheel", onWheel, { passive: false });

    return () => {
      drag.active = false;
      el.classList.remove("help-chat__messages--dragging");
      el.removeEventListener("pointerdown", onPointerDown);
      el.removeEventListener("pointermove", onPointerMove);
      el.removeEventListener("pointerup", endDrag);
      el.removeEventListener("pointercancel", endDrag);
      el.removeEventListener("wheel", onWheel);
    };
  }, [open]);

  useEffect(() => {
    const el = listRef.current;
    if (!el) return;
    el.scrollTop = el.scrollHeight;
  }, [messages, open]);

  function handleLauncherClick() {
    if (moveDragRef.current.moved) {
      moveDragRef.current.moved = false;
      return;
    }
    setOpen((value) => !value);
  }

  function handleSubmit(event: React.FormEvent) {
    event.preventDefault();
    const value = draft.trim();
    if (!value) return;
    setDraft("");
    void sendMessage(value);
  }

  return (
    <div
      ref={rootRef}
      className={dragging ? "help-chat help-chat--dragging" : "help-chat"}
      data-open={open ? "true" : "false"}
      style={
        position
          ? { left: `${position.x}px`, top: `${position.y}px` }
          : undefined
      }
    >
      {open ? (
        <section
          className="help-chat__panel"
          role="dialog"
          aria-label={t("assistant.title")}
          aria-modal="false"
        >
          <header className="help-chat__header">
            <div>
              <p className="help-chat__eyebrow">{t("assistant.eyebrow")}</p>
              <h2 className="help-chat__title">{t("assistant.title")}</h2>
            </div>
            <Button
              type="button"
              variant="ghost"
              size="icon-sm"
              className="help-chat__close"
              onClick={() => setOpen(false)}
              aria-label={t("assistant.close")}
            >
              <X />
            </Button>
          </header>

          <div ref={listRef} className="help-chat__messages" aria-live="polite">
            {messages.map((message) => (
              <ChatBubble
                key={message.id}
                message={message}
                onSuggestion={(text) => void sendMessage(text)}
              />
            ))}
          </div>

          <form className="help-chat__composer" onSubmit={handleSubmit}>
            <input
              ref={inputRef}
              type="text"
              className="help-chat__input"
              value={draft}
              onChange={(event) => setDraft(event.target.value)}
              placeholder={t("assistant.placeholder")}
              disabled={sending}
              autoComplete="off"
              maxLength={500}
            />
            <button
              type="submit"
              className="help-chat__send"
              disabled={sending || !draft.trim()}
              aria-label={t("assistant.send")}
            >
              <Send className="size-4" aria-hidden />
            </button>
          </form>
        </section>
      ) : null}

      <Button
        type="button"
        variant="ghost"
        className="help-chat__launcher"
        onClick={handleLauncherClick}
        aria-expanded={open}
        aria-controls="help-chat-panel"
        aria-label={open ? t("assistant.close") : t("assistant.open")}
      >
        {open ? <X /> : <MessageCircle />}
        <span className="help-chat__launcher-label">{t("assistant.launcher")}</span>
      </Button>
    </div>
  );
}
