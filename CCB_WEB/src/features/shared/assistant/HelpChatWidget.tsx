import { useEffect, useRef, useState } from "react";
import { Link } from "react-router-dom";
import { MessageCircle, Send, X } from "lucide-react";
import { useI18n } from "@/i18n/I18nProvider";
import { assistantLinkHref } from "@/features/shared/assistant/assistantLinkHref";
import type { AssistantLink, ChatMessage } from "@/features/shared/assistant/assistant.types";
import { useAssistantChat } from "@/features/shared/assistant/useAssistantChat";
import { Button } from "@/ui/button";
import { Spinner } from "@/ui/spinner";
import "@/features/shared/assistant/helpChat.css";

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
      <p className="help-chat__bubble-text">{resolveMessage(t, message)}</p>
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
  const { messages, sending, ensureWelcome, sendMessage } = useAssistantChat();
  const listRef = useRef<HTMLDivElement>(null);
  const inputRef = useRef<HTMLInputElement>(null);
  const dragRef = useRef({ active: false, startY: 0, startScrollTop: 0 });

  useEffect(() => {
    if (open) {
      ensureWelcome();
      window.requestAnimationFrame(() => inputRef.current?.focus());
    }
  }, [open, ensureWelcome]);

  useEffect(() => {
    const el = listRef.current;
    if (!el || !open) return;

    const drag = dragRef.current;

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

  function handleSubmit(event: React.FormEvent) {
    event.preventDefault();
    const value = draft.trim();
    if (!value) return;
    setDraft("");
    void sendMessage(value);
  }

  return (
    <div className="help-chat" data-open={open ? "true" : "false"}>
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
        onClick={() => setOpen((value) => !value)}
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
