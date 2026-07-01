export type AssistantLink = {
  type: string;
  id: string;
  title: string;
  slug?: string | null;
};

export type AssistantChatTurn = {
  role: "user" | "assistant";
  content: string;
};

export type AssistantChatResponse = {
  message?: string | null;
  messageKey: string;
  params?: Record<string, string> | null;
  links: AssistantLink[];
  suggestions: string[];
  aiPowered?: boolean;
};

export type ChatMessage = {
  id: string;
  role: "user" | "assistant";
  messageKey?: string;
  params?: Record<string, string>;
  text?: string;
  links?: AssistantLink[];
  suggestions?: string[];
  loading?: boolean;
  aiPowered?: boolean;
};
