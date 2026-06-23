"use client";

import { motion } from "framer-motion";
import ReactMarkdown from "react-markdown";
import { User, Sparkles } from "lucide-react";
import type { ExtendedMessage } from "@/lib/agent-provider";

interface ChatMessageProps {
  message: ExtendedMessage;
}

export function ChatMessage({ message }: ChatMessageProps) {
  const isUser = message.role === "user";

  return (
    <motion.div
      initial={{ opacity: 0, y: 12, scale: 0.98 }}
      animate={{ opacity: 1, y: 0, scale: 1 }}
      transition={{ duration: 0.25, ease: "easeOut" }}
      className={`flex gap-3 ${isUser ? "flex-row-reverse" : "flex-row"}`}
    >
      {/* Avatar */}
      <div
        className={`w-8 h-8 rounded-full shrink-0 flex items-center justify-center shadow-sm ${
          isUser
            ? "bg-gray-200 text-gray-600"
            : "bg-gradient-to-br from-amber-400 to-rose-500 text-white"
        }`}
      >
        {isUser ? <User className="w-4 h-4" /> : <Sparkles className="w-4 h-4" />}
      </div>

      {/* Bubble */}
      <div
        className={`max-w-[85%] rounded-2xl px-4 py-2.5 ${
          isUser
            ? "bg-amber-500 text-white rounded-tr-md"
            : "bg-white border border-amber-100 shadow-sm rounded-tl-md"
        }`}
      >
        {isUser ? (
          <p className="text-sm leading-relaxed whitespace-pre-wrap break-words">
            {message.content}
          </p>
        ) : (
          <div className="prose prose-sm max-w-none prose-headings:text-gray-900 prose-p:text-gray-700 prose-a:text-amber-600 prose-a:font-medium prose-strong:text-gray-900 prose-ul:my-1 prose-li:my-0.5">
            <ReactMarkdown>{message.content || "..."}</ReactMarkdown>
          </div>
        )}

        {/* Tool invocation indicator */}
        {message.toolInvocations && message.toolInvocations.length > 0 && (
          <div className="mt-2 pt-2 border-t border-amber-100/50 flex flex-wrap gap-1.5">
            {message.toolInvocations.map((inv, i) => (
              <span
                key={i}
                className={`inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[10px] font-medium ${
                  inv.state === "completed"
                    ? "bg-emerald-50 text-emerald-600"
                    : inv.state === "error"
                    ? "bg-red-50 text-red-600"
                    : "bg-amber-50 text-amber-600"
                }`}
              >
                <span
                  className={`w-1.5 h-1.5 rounded-full ${
                    inv.state === "completed"
                      ? "bg-emerald-500"
                      : inv.state === "error"
                      ? "bg-red-500"
                      : "bg-amber-500 animate-pulse"
                  }`}
                />
                {inv.toolName.replace("kapruka_", "").replace(/_/g, " ")}
              </span>
            ))}
          </div>
        )}
      </div>
    </motion.div>
  );
}
