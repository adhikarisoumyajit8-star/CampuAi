import { useState } from "react";
import { v4 as uuid } from "uuid";

import { ChatMessage } from "./types";
import {
  apiUrl,
  getAccessToken,
} from "@/integrations/mongodb/api";

export function useChat() {
  const [messages, setMessages] = useState<ChatMessage[]>([]);
  const [isTyping, setIsTyping] = useState(false);
  const requestTimeoutMs = 60_000;

  const sendMessage = async (text: string) => {
    if (!text.trim()) return;

    const userMessage: ChatMessage = {
      id: uuid(),
      role: "user",
      content: text,
      timestamp: new Date().toISOString(),
    };

    setMessages((prev) => [...prev, userMessage]);
    setIsTyping(true);

    const controller = new AbortController();
    const timeoutId = setTimeout(
      () => controller.abort(),
      requestTimeoutMs
    );

    try {
      const token = getAccessToken();
      const headers = new Headers({
        "Content-Type": "application/json",
      });

      if (token) {
        headers.set("Authorization", `Bearer ${token}`);
      }

      const response = await fetch(apiUrl("/ai"), {
        method: "POST",
        headers,
        body: JSON.stringify({ message: text }),
        signal: controller.signal,
      });

      const data = await response.json().catch(() => null);

      if (!response.ok) {
        const message =
          data && typeof data.error === "string"
            ? data.error
            : `AI request failed with status ${response.status}.`;

        throw new Error(message);
      }

      if (!data || typeof data.reply !== "string" || !data.reply.trim()) {
        throw new Error("CampusIQ AI returned an empty response.");
      }

      const aiMessage: ChatMessage = {
        id: uuid(),
        role: "assistant",
        content: data.reply,
        timestamp: new Date().toISOString(),
      };

      setMessages((prev) => [...prev, aiMessage]);
    } catch (error: unknown) {
      console.error("CampusIQ AI error:", error);

      const errorMessage = controller.signal.aborted
        ? "CampusIQ AI took too long to respond. Please try again."
        : error instanceof Error
          ? error.message
          : "Unable to connect to CampusIQ AI.";

      setMessages((prev) => [
        ...prev,
        {
          id: uuid(),
          role: "assistant",
          content: errorMessage,
          timestamp: new Date().toISOString(),
        },
      ]);
    } finally {
      clearTimeout(timeoutId);
      setIsTyping(false);
    }
  };

  return {
    messages,
    isTyping,
    sendMessage,
  };
}