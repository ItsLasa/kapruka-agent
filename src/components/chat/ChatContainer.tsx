"use client";

import { useEffect, useRef } from "react";
import { useAgent } from "@/lib/agent-provider";
import { ChatMessage } from "./ChatMessage";
import { ChatInput } from "./ChatInput";
import { TypingIndicator } from "./TypingIndicator";
import { Sparkles, ShoppingBag } from "lucide-react";

export function ChatContainer() {
  const { messages, isProcessing, sendMessage, clearMessages } = useAgent();
  const scrollRef = useRef<HTMLDivElement>(null);

  // Auto-scroll to bottom on new messages
  useEffect(() => {
    if (scrollRef.current) {
      const el = scrollRef.current;
      requestAnimationFrame(() => {
        el.scrollTo({
          top: el.scrollHeight,
          behavior: "smooth",
        });
      });
    }
  }, [messages, isProcessing]);

  return (
    <div className="flex flex-col h-full max-w-4xl mx-auto w-full">
      {/* Header */}
      <header className="flex items-center gap-3 px-4 py-3 border-b border-amber-200/50 bg-white/70 backdrop-blur-lg shrink-0 z-10">
        <div className="w-10 h-10 rounded-full bg-gradient-to-br from-amber-400 to-rose-500 flex items-center justify-center text-white shadow-lg shadow-amber-200/50">
          <Sparkles className="w-5 h-5" />
        </div>
        <div className="flex-1">
          <h1 className="font-semibold text-gray-900 text-lg leading-tight tracking-tight">
            Maya
          </h1>
          <p className="text-xs text-gray-500">Kapruka Shopping Assistant</p>
        </div>
        <div className="flex items-center gap-1.5 px-3 py-1.5 bg-emerald-50 border border-emerald-200 rounded-full">
          <span className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse" />
          <span className="text-xs font-medium text-emerald-700">Connected</span>
        </div>
        {messages.length > 0 && (
          <button
            onClick={clearMessages}
            className="text-xs text-gray-400 hover:text-gray-600 transition-colors px-2"
            aria-label="Start new conversation"
          >
            New
          </button>
        )}
      </header>

      {/* Messages */}
      <div
        ref={scrollRef}
        className="flex-1 overflow-y-auto px-4 py-6 space-y-4 scroll-smooth"
      >
        {messages.length === 0 && !isProcessing && (
          <WelcomeScreen onSuggestion={(s) => sendMessage(s)} />
        )}
        {messages.map((msg) => (
          <ChatMessage key={msg.id} message={msg} />
        ))}
        {isProcessing && messages.length > 0 && <TypingIndicator />}
      </div>

      {/* Input */}
      <div className="shrink-0 border-t border-amber-200/50 bg-white/80 backdrop-blur-lg">
        <ChatInput onSend={sendMessage} disabled={isProcessing} />
      </div>
    </div>
  );
}

function WelcomeScreen({
  onSuggestion,
}: {
  onSuggestion: (text: string) => void;
}) {
  const suggestions = [
    { emoji: "🎁", text: "I need a birthday gift under 5000 LKR" },
    { emoji: "🍰", text: "Looking for cakes in Colombo" },
    { emoji: "💐", text: "Send flowers to Kandy this weekend" },
    { emoji: "📱", text: "Show me what's popular in electronics" },
  ];

  return (
    <div className="flex flex-col items-center justify-center h-full text-center space-y-6 px-4">
      <div className="w-20 h-20 rounded-full bg-gradient-to-br from-amber-400 to-rose-500 flex items-center justify-center text-white shadow-xl shadow-amber-200/30">
        <ShoppingBag className="w-10 h-10" />
      </div>
      <div className="space-y-2">
        <h2 className="text-2xl font-bold text-gray-900 tracking-tight">
          Hi! I&apos;m Maya <span className="inline-block animate-bounce">🌸</span>
        </h2>
        <p className="text-gray-500 max-w-md mx-auto leading-relaxed">
          Your friendly shopping assistant for Kapruka. Tell me what you&apos;re
          looking for and I&apos;ll help you find the perfect item!
        </p>
      </div>
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 w-full max-w-lg">
        {suggestions.map((s) => (
          <button
            key={s.text}
            onClick={() => onSuggestion(s.text)}
            className="flex items-center gap-2.5 px-4 py-3 bg-white border border-amber-200/60 rounded-xl
                       hover:border-amber-400 hover:bg-amber-50/50 hover:shadow-md
                       active:scale-[0.98]
                       transition-all duration-200 text-left text-sm font-medium text-gray-700"
          >
            <span className="text-lg shrink-0">{s.emoji}</span>
            <span className="leading-snug">{s.text}</span>
          </button>
        ))}
      </div>
    </div>
  );
}
