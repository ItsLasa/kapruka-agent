"use client";

import React, {
  createContext,
  useContext,
  useState,
  useCallback,
  useRef,
  type ReactNode,
} from "react";
import type { CartItem, CreateOrderResult, Language } from "@/types";
import { createAgentStream } from "./agent";

// ─── Types ─────────────────────────────────────────────────────

export interface ExtendedMessage {
  id: string;
  role: "user" | "assistant";
  content: string;
  toolInvocations?: { toolName: string; state: "running" | "completed" | "error" }[];
}

interface AgentContextType {
  messages: ExtendedMessage[];
  isProcessing: boolean;
  language: Language;
  cart: CartItem[];
  currentOrder: CreateOrderResult | null;
  sendMessage: (content: string) => Promise<void>;
  clearMessages: () => void;
  setLanguage: (lang: Language) => void;
  addToCart: (item: CartItem) => void;
  removeFromCart: (productId: string) => void;
  updateCartQuantity: (productId: string, delta: number) => void;
  clearCart: () => void;
  setCurrentOrder: (order: CreateOrderResult | null) => void;
}

const AgentContext = createContext<AgentContextType | null>(null);

// ─── Provider ──────────────────────────────────────────────────

export function AgentProvider({ children }: { children: ReactNode }) {
  const [messages, setMessages] = useState<ExtendedMessage[]>([]);
  const [isProcessing, setIsProcessing] = useState(false);
  const [language, setLanguage] = useState<Language>("en");
  const [cart, setCart] = useState<CartItem[]>([]);
  const [currentOrder, setCurrentOrder] = useState<CreateOrderResult | null>(null);
  const abortRef = useRef<AbortController | null>(null);

  const addToCart = useCallback((item: CartItem) => {
    setCart((prev) => {
      const existing = prev.find((i) => i.product_id === item.product_id);
      if (existing) {
        return prev.map((i) =>
          i.product_id === item.product_id
            ? { ...i, quantity: i.quantity + item.quantity }
            : i
        );
      }
      return [...prev, item];
    });
  }, []);

  const removeFromCart = useCallback((productId: string) => {
    setCart((prev) => prev.filter((i) => i.product_id !== productId));
  }, []);

  const updateCartQuantity = useCallback((productId: string, delta: number) => {
    setCart((prev) =>
      prev
        .map((i) =>
          i.product_id === productId ? { ...i, quantity: i.quantity + delta } : i
        )
        .filter((i) => i.quantity > 0)
    );
  }, []);

  const clearCart = useCallback(() => {
    setCart([]);
  }, []);

  // Use a ref to track messages to avoid stale closure issues
  const messagesRef = useRef(messages);
  messagesRef.current = messages;

  const sendMessage = useCallback(
    async (content: string) => {
      if (!content.trim() || isProcessing) return;

      setIsProcessing(true);

      const userMessage: ExtendedMessage = {
        id: crypto.randomUUID(),
        role: "user",
        content,
      };

      const currentMessages = messagesRef.current;
      const aiMessages = [...currentMessages, userMessage];
      setMessages(aiMessages);

      // Add a placeholder for the assistant response
      const assistantId = crypto.randomUUID();
      const assistantMessage: ExtendedMessage = {
        id: assistantId,
        role: "assistant",
        content: "",
      };
      setMessages((prev) => [...prev, assistantMessage]);

      try {
        // Create the streaming agent with static import
        const stream = createAgentStream(
          aiMessages.map((m) => ({ role: m.role, content: m.content })),
          language
        );

        // Stream the text response
        let fullContent = "";
        for await (const chunk of stream.textStream) {
          fullContent += chunk;
          setMessages((prev) => {
            const updated = [...prev];
            const last = { ...updated[updated.length - 1] };
            last.content = fullContent;
            updated[updated.length - 1] = last;
            return updated;
          });
        }
      } catch (error) {
        console.error("Agent error:", error);
        setMessages((prev) => {
          const updated = [...prev];
          updated[updated.length - 1] = {
            id: crypto.randomUUID(),
            role: "assistant",
            content:
              "Sorry, I hit a bit of a snag there! 😅 Could you try again? I'm here to help!",
          };
          return updated;
        });
      } finally {
        setIsProcessing(false);
      }
    },
    [isProcessing, language] // removed messages from deps since we use ref
  );

  const clearMessages = useCallback(() => {
    setMessages([]);
    setCart([]);
    setCurrentOrder(null);
  }, []);

  return (
    <AgentContext.Provider
      value={{
        messages,
        isProcessing,
        language,
        cart,
        currentOrder,
        sendMessage,
        clearMessages,
        setLanguage,
        addToCart,
        removeFromCart,
        updateCartQuantity,
        clearCart,
        setCurrentOrder,
      }}
    >
      {children}
    </AgentContext.Provider>
  );
}

// ─── Hook ──────────────────────────────────────────────────────

export function useAgent() {
  const ctx = useContext(AgentContext);
  if (!ctx) {
    throw new Error("useAgent must be used within an AgentProvider");
  }
  return ctx;
}
