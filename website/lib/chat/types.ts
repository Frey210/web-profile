export type ChatRole = "user" | "assistant" | "system";

export type ChatMessage = {
  id: string;
  role: ChatRole;
  content: string;
};

export type MatchContext = {
  id?: number;
  source?: string;
  title?: string;
  content: string;
  similarity?: number;
};
