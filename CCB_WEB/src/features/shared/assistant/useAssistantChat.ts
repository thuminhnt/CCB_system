import { useCallback, useRef, useState } from "react";
import { useLocation } from "react-router-dom";
import { sendAssistantMessage } from "@/features/shared/assistant/assistantService";
import type { AssistantChatTurn, ChatMessage } from "@/features/shared/assistant/assistant.types";
import { formatApiError } from "@/lib/apiError";
import { useI18n } from "@/i18n/I18nProvider";

function createId() {
  return `${Date.now()}-${Math.random().toString(36).slice(2, 8)}`;
}

function resolveMessageText(
  msg: ChatMessage,
  t: (key: string, params?: Record<string, string>) => string
) {
  if (msg.text) return msg.text;
  if (msg.messageKey) return t(msg.messageKey, msg.params);
  return "";
}

function toHistory(
  messages: ChatMessage[],
  t: (key: string, params?: Record<string, string>) => string
): AssistantChatTurn[] {
  return messages
    .filter((msg) => !msg.loading)
    .map((msg) => ({
      role: msg.role,
      content: resolveMessageText(msg, t).trim(),
    }))
    .filter((turn) => turn.content.length > 0)
    .slice(-10);
}

export function useAssistantChat() {
  const { t, locale } = useI18n();
  const { pathname, search } = useLocation();
  const pagePath = `${pathname}${search}`;
  const [messages, setMessages] = useState<ChatMessage[]>([]);
  const [sending, setSending] = useState(false);
  const initialized = useRef(false);

  const ensureWelcome = useCallback(() => {
    if (initialized.current) return;
    initialized.current = true;
    setMessages([
      {
        id: createId(),
        role: "assistant",
        messageKey: "assistant.welcome",
        suggestions: [
          "assistant.suggestions.history",
          "assistant.suggestions.veterans",
          "assistant.suggestions.events",
          "assistant.suggestions.search",
        ],
      },
    ]);
  }, []);

  const sendMessage = useCallback(
    async (raw: string) => {
      const text = raw.trim();
      if (!text || sending) return;

      const userMessage: ChatMessage = {
        id: createId(),
        role: "user",
        text,
      };
      const pendingId = createId();
      let historyForApi: AssistantChatTurn[] = [];

      setMessages((prev) => {
        historyForApi = toHistory([...prev, userMessage], t);
        return [
          ...prev,
          userMessage,
          { id: pendingId, role: "assistant", loading: true },
        ];
      });
      setSending(true);

      try {
        const response = await sendAssistantMessage(text, {
          history: historyForApi,
          locale,
          pagePath,
        });
        setMessages((prev) =>
          prev.map((msg) =>
            msg.id === pendingId
              ? {
                  id: pendingId,
                  role: "assistant",
                  text: response.message ?? undefined,
                  messageKey: response.message ? undefined : response.messageKey,
                  params: response.params ?? undefined,
                  links: response.links,
                  suggestions: response.suggestions,
                  aiPowered: response.aiPowered,
                }
              : msg
          )
        );
      } catch (error: unknown) {
        setMessages((prev) =>
          prev.map((msg) =>
            msg.id === pendingId
              ? {
                  id: pendingId,
                  role: "assistant",
                  messageKey: "assistant.error",
                  text: formatApiError(error, t, "assistant.error"),
                }
              : msg
          )
        );
      } finally {
        setSending(false);
      }
    },
    [sending, t, locale, pagePath]
  );

  return {
    messages,
    sending,
    ensureWelcome,
    sendMessage,
  };
}
