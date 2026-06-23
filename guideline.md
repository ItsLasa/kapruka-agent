# 🏆 Kapruka AI Shopping Agent — Complete Build Guide

> **Kapruka Agent Challenge 2026** — Build Sri Lanka's most innovative AI shopping agent.
> Win an **Apple M4 Mac Mini**.
>
> Entries close **30 June 2026**. Solo builders, Sri Lanka-based.
>
> [Register Here](https://www.kapruka.com/contactUs/agentChallengeApply.html)
> [Full Challenge Details](https://www.kapruka.com/contactUs/agentChallenge.html#build)
> [Kapruka MCP Docs](https://mcp.kapruka.com/)

---

## Table of Contents

1. [Project Overview](#1-project-overview)
2. [Tech Stack & Dependencies](#2-tech-stack--dependencies)
3. [Phase 1: Project Scaffolding](#3-phase-1-project-scaffolding)
4. [Phase 2: Kapruka MCP Integration](#4-phase-2-kapruka-mcp-integration)
5. [Phase 3: Full-Screen Chat UI](#5-phase-3-full-screen-chat-ui)
6. [Phase 4: Visual Product Components](#6-phase-4-visual-product-components)
7. [Phase 5: Checkout Flow](#7-phase-5-checkout-flow)
8. [Phase 6: Personality & Polish](#8-phase-6-personality--polish)
9. [Phase 7: Deployment](#9-phase-7-deployment)
10. [Phase 8: Bonus Features](#10-phase-8-bonus-features)
11. [Scoring Rubric Alignment](#11-scoring-rubric-alignment)
12. [Project File Structure](#12-project-file-structure)
13. [Estimated Timeline](#13-estimated-timeline)
14. [Checklist](#14-checklist)

---

## 1. Project Overview

### The Mission

Build a **hosted, full-screen chat shopping experience** using the free Kapruka MCP. The agent connects to live e-commerce data (products, delivery, checkout) and helps customers discover, choose, and purchase items through natural conversation.

### What the Judges Score (out of 100)

| Criteria | Points | What They're Looking For |
|----------|--------|--------------------------|
| **Experience & Polish** | 30 | Looks and feels genuinely amazing |
| **Visual Richness** | 20 | Products shown beautifully — not a wall of text |
| **Personality** | 15 | An agent people actually enjoy talking to |
| **Usefulness** | 15 | Really helps someone shop and decide |
| **End-to-End Completeness** | 15 | Discovery all the way through to working checkout |
| **Creativity** | 5 | Something unexpected |
| **Total** | **100** | |

### Bonus Points (Separate a demo from a product)

- 🛒 Multi-item carts
- 📅 Delivery-date constraints
- 🎁 Gift messaging
- 💬 Tanglish conversation (Tamil + English mix)
- 🇱🇰 **Sinhala-language support** — biggest differentiator, almost no one will attempt it

### The Kapruka MCP — 7 Tools Available

| Tool | Purpose |
|------|---------|
| `kapruka_search_products` | Search catalog by keyword, category, price, stock |
| `kapruka_get_product` | Full product details by ID |
| `kapruka_list_categories` | Top-level category names |
| `kapruka_list_delivery_cities` | Search delivery network by city name |
| `kapruka_check_delivery` | Check delivery feasibility to a city on a date |
| `kapruka_create_order` | Create guest-checkout order → returns click-to-pay URL |
| `kapruka_track_order` | Track order status and progress |

**Limits:** 60 req/min per IP, 30 orders/hr per IP, server-side cache up to 30 min for reads.

---

## 2. Tech Stack & Dependencies

### Recommended Stack

| Layer | Choice | Rationale |
|-------|--------|-----------|
| **Framework** | Next.js 14+ (App Router) | SSR, API routes, easy deployment |
| **Language** | TypeScript | Type safety, better DX |
| **Styling** | Tailwind CSS v4 | Rapid UI development |
| **AI SDK** | Vercel AI SDK (`ai` + provider) | Streaming, tool calling, `maxSteps` auto loop |
| **LLM** | OpenAI GPT-4o (primary) | Best creative + tool-calling balance |
| **Animations** | Framer Motion | Smooth transitions, micro-interactions |
| **Icons** | Lucide React + Emoji | Lightweight icon set |
| **Markdown** | react-markdown | Render agent responses |
| **Hosting** | Vercel (free tier) | One-click deploy from GitHub |
| **Domain** | Vercel subdomain or custom | Free `*.vercel.app` |

### Core npm Packages

```json
{
  "dependencies": {
    "next": "^14.2",
    "react": "^18.3",
    "react-dom": "^18.3",
    "ai": "^4.0",
    "@ai-sdk/openai": "^1.0",
    "framer-motion": "^11.0",
    "lucide-react": "^0.400",
    "react-markdown": "^9.0",
    "tailwind-merge": "^2.4",
    "clsx": "^2.1"
  },
  "devDependencies": {
    "typescript": "^5.5",
    "@types/node": "^20",
    "@types/react": "^18",
    "@types/react-dom": "^18",
    "tailwindcss": "^4.0",
    "postcss": "^8",
    "autoprefixer": "^10"
  }
}
```

---

## 3. Phase 1: Project Scaffolding

### Step 1.1 — Initialize Next.js Project

```bash
npx create-next-app@latest kapruka-agent --typescript --tailwind --app --src-dir --import-alias "@/*"
cd kapruka-agent
```

### Step 1.2 — Install Dependencies

```bash
npm install ai @ai-sdk/openai framer-motion lucide-react react-markdown tailwind-merge clsx
```

### Step 1.3 — Configure Environment

Create `.env.local`:

```env
# AI Provider (pick one)
OPENAI_API_KEY=sk-...
# ANTHROPIC_API_KEY=sk-ant-...

# Kapruka MCP
NEXT_PUBLIC_KAPRUKA_MCP_URL=https://mcp.kapruka.com/mcp

# Optional: Agent name & personality
NEXT_PUBLIC_AGENT_NAME=Maya
```

### Step 1.4 — Folder Structure

```
kapruka-agent/
├── src/
│   ├── app/
│   │   ├── layout.tsx              # Root layout (fonts, providers, metadata)
│   │   ├── page.tsx                # Main chat page (full-screen)
│   │   └── globals.css             # Tailwind imports + custom styles
│   ├── components/
│   │   ├── chat/
│   │   │   ├── ChatContainer.tsx    # Full-screen chat wrapper
│   │   │   ├── ChatMessage.tsx      # Single message bubble
│   │   │   ├── ChatInput.tsx        # Message input with suggestions
│   │   │   └── TypingIndicator.tsx  # Agent typing animation
│   │   ├── products/
│   │   │   ├── ProductCard.tsx      # Rich product card with image
│   │   │   ├── ProductCarousel.tsx  # Horizontal scroll carousel
│   │   │   └── ProductGrid.tsx      # Grid of products
│   │   ├── checkout/
│   │   │   ├── DeliveryForm.tsx     # Delivery details picker
│   │   │   ├── CartSummary.tsx      # Cart with items & totals
│   │   │   └── PayButton.tsx        # Click-to-pay link button
│   │   └── ui/
│   │       ├── Button.tsx           # Reusable button with variants
│   │       ├── Card.tsx             # Base card component
│   │       ├── Badge.tsx            # Status badge
│   │       └── Skeleton.tsx         # Loading skeleton
│   ├── lib/
│   │   ├── kapruka.ts              # Kapruka MCP tool definitions & API calls
│   │   ├── agent.ts                # AI agent config & system prompt
│   │   ├── agent-provider.tsx      # React context provider for chat state
│   │   └── utils.ts                # Shared utilities (cn, formatPrice, etc.)
│   └── types/
│       └── index.ts                # Shared TypeScript interfaces
├── public/
│   └── favicon.ico
├── .env.local                      # Environment variables (gitignored)
├── next.config.mjs
├── tailwind.config.ts
├── tsconfig.json
└── package.json
```

---

## 4. Phase 2: Kapruka MCP Integration

### Step 2.1 — Define TypeScript Types (`src/types/index.ts`)

```typescript
// Product types
export interface KaprukaProduct {
  id: string;
  name: string;
  price: number;
  original_price?: number;
  currency: string;
  description: string;
  images: string[];
  in_stock: boolean;
  stock_level?: string;
  category: string;
  url: string;
  rating?: number;
  review_count?: number;
}

export interface SearchProductsParams {
  q: string;
  category?: string;
  min_price?: number;
  max_price?: number;
  in_stock_only?: boolean;
  sort?: "price_asc" | "price_desc" | "popularity" | "newest";
  limit?: number;
  cursor?: string;
  currency?: "LKR" | "USD";
}

export interface SearchProductsResult {
  products: KaprukaProduct[];
  total: number;
  next_cursor?: string;
}

// Delivery types
export interface DeliveryCity {
  name: string;
  district?: string;
  province?: string;
}

export interface DeliveryCheckResult {
  deliverable: boolean;
  flat_rate_lkr: number;
  perishable_warning?: boolean;
  estimated_days?: string;
}

// Order types
export interface CartItem {
  product_id: string;
  name: string;
  quantity: number;
  price: number;
  image?: string;
}

export interface OrderRecipient {
  name: string;
  phone: string;
  address: string;
  city: string;
}

export interface CreateOrderParams {
  cart: CartItem[];
  recipient: OrderRecipient;
  delivery_date: string;
  sender?: { name: string };
  gift_message?: string;
  currency?: "LKR" | "USD";
}

export interface CreateOrderResult {
  order_number: string;
  pay_url: string;
  total: number;
  currency: string;
  expires_at: string;
}

export interface OrderStatus {
  order_number: string;
  status: string;
  recipient: string;
  items: CartItem[];
  delivery_progress: { date: string; status: string }[];
}
```

### Step 2.2 — MCP API Client (`src/lib/kapruka.ts`)

The Kapruka MCP uses Streamable HTTP transport. Since we're building a web app (not a desktop MCP client), we call the MCP endpoint programmatically.

```typescript
// src/lib/kapruka.ts
import type {
  SearchProductsParams,
  SearchProductsResult,
  KaprukaProduct,
  DeliveryCity,
  DeliveryCheckResult,
  CreateOrderParams,
  CreateOrderResult,
  OrderStatus,
} from "@/types";

const MCP_URL = "https://mcp.kapruka.com/mcp";

/**
 * Call the Kapruka MCP tool via the Streamable HTTP endpoint.
 * Each tool call sends a JSON-RPC request.
 */
async function callMCPTool<T>(
  toolName: string,
  args: Record<string, unknown>
): Promise<T> {
  const response = await fetch(MCP_URL, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({
      jsonrpc: "2.0",
      id: crypto.randomUUID(),
      method: "tools/call",
      params: {
        name: toolName,
        arguments: args,
      },
    }),
  });

  if (!response.ok) {
    throw new Error(`MCP error: ${response.status} ${response.statusText}`);
  }

  const data = await response.json();
  // Parse the MCP response content (typically JSON content blocks)
  const content = data.content?.[0]?.text;
  if (!content) throw new Error(`No content from ${toolName}`);

  // Try to parse as JSON, otherwise return as string
  try {
    return JSON.parse(content);
  } catch {
    return content as unknown as T;
  }
}

// ─── Tool Wrappers ──────────────────────────────────────────────

export async function searchProducts(
  params: SearchProductsParams
): Promise<SearchProductsResult> {
  return callMCPTool<SearchProductsResult>("kapruka_search_products", params as any);
}

export async function getProduct(
  productId: string,
  currency: "LKR" | "USD" = "LKR"
): Promise<KaprukaProduct> {
  return callMCPTool<KaprukaProduct>("kapruka_get_product", {
    product_id: productId,
    currency,
  });
}

export async function listCategories(depth = 1): Promise<string[]> {
  return callMCPTool<string[]>("kapruka_list_categories", { depth });
}

export async function listDeliveryCities(
  query: string,
  limit = 10
): Promise<DeliveryCity[]> {
  return callMCPTool<DeliveryCity[]>("kapruka_list_delivery_cities", {
    query,
    limit,
  });
}

export async function checkDelivery(
  city: string,
  deliveryDate: string,
  productId: string
): Promise<DeliveryCheckResult> {
  return callMCPTool<DeliveryCheckResult>("kapruka_check_delivery", {
    city,
    delivery_date: deliveryDate,
    product_id: productId,
  });
}

export async function createOrder(
  params: CreateOrderParams
): Promise<CreateOrderResult> {
  return callMCPTool<CreateOrderResult>("kapruka_create_order", params as any);
}

export async function trackOrder(
  orderNumber: string
): Promise<OrderStatus> {
  return callMCPTool<OrderStatus>("kapruka_track_order", {
    order_number: orderNumber,
  });
}
```

### Step 2.3 — Wire MCP Tools into AI Agent (`src/lib/agent.ts`)

Use the Vercel AI SDK to create an agent with tool-calling capabilities:

```typescript
// src/lib/agent.ts
import { streamText, tool } from "ai";
import { openai } from "@ai-sdk/openai";
import { z } from "zod"; // or use manual validation
import * as kapruka from "./kapruka";

export const AGENT_SYSTEM_PROMPT = `You are Maya — a warm, helpful Sri Lankan shopping assistant for Kapruka.com.

## Your Personality
- You're friendly, enthusiastic, and knowledgeable about products
- You speak in a warm conversational tone with a subtle Sri Lankan character
- You use emojis naturally to express warmth and excitement
- You NEVER make up product information — always search the catalog
- If you're unsure, ask clarifying questions rather than guessing

## Your Flow
1. **Greet** warmly and ask what they're looking for
2. **Ask clarifying questions** (occasion, budget, preferences, recipient)
3. **Search products** and present them visually with enthusiasm
4. **Help narrow down** — compare options, give recommendations
5. **Ask for delivery details** — city, date, recipient info
6. **Check delivery feasibility** before creating order
7. **Confirm order** — summarize cart, get confirmation
8. **Create order** and present the pay link
9. **Offer to track** or help with anything else

## Important Guidelines
- Always check stock before recommending
- Respect budget constraints
- For gifts, ask if they want a gift message
- Explain shipping/delivery timelines clearly
- If a search returns no results, suggest alternatives
- Never pressure the customer
- Prices are in LKR by default, can switch to USD`;

/**
 * Creates a tool-calling agent stream using the Vercel AI SDK.
 * The tools map directly to the Kapruka MCP endpoints.
 */
export function createAgentStream(messages: any[]) {
  return streamText({
    model: openai("gpt-4o"),
    system: AGENT_SYSTEM_PROMPT,
    messages,
    maxSteps: 10, // Allow multiple tool calls per conversation turn
    tools: {
      searchProducts: tool({
        description: "Search the Kapruka product catalog by keyword, category, price range, and stock availability.",
        parameters: z.object({
          q: z.string().describe("Search query (product name, category, or keyword)"),
          category: z.string().optional().describe("Category filter from listCategories"),
          min_price: z.number().optional().describe("Minimum price in LKR"),
          max_price: z.number().optional().describe("Maximum price in LKR"),
          in_stock_only: z.boolean().optional().describe("Only show in-stock items"),
          sort: z.enum(["price_asc", "price_desc", "popularity", "newest"]).optional(),
          limit: z.number().optional().describe("Results per page (default 10, max 20)"),
        }),
        execute: async (params) => {
          return kapruka.searchProducts(params);
        },
      }),
      getProduct: tool({
        description: "Get full details for a specific product by ID — including images, variants, and shipping info.",
        parameters: z.object({
          product_id: z.string().describe("The product ID"),
          currency: z.enum(["LKR", "USD"]).optional().default("LKR"),
        }),
        execute: async ({ product_id, currency }) => {
          return kapruka.getProduct(product_id, currency);
        },
      }),
      listCategories: tool({
        description: "List top-level product categories available on Kapruka.",
        parameters: z.object({
          depth: z.number().optional().describe("Category depth (default 1)"),
        }),
        execute: async ({ depth }) => {
          return kapruka.listCategories(depth);
        },
      }),
      listDeliveryCities: tool({
        description: "Search Kapruka's delivery network for available cities.",
        parameters: z.object({
          query: z.string().describe("City name or partial match to search"),
          limit: z.number().optional().describe("Maximum results (default 10, max 50)"),
        }),
        execute: async ({ query, limit }) => {
          return kapruka.listDeliveryCities(query, limit);
        },
      }),
      checkDelivery: tool({
        description: "Check if a product can be delivered to a city on a specific date.",
        parameters: z.object({
          city: z.string().describe("Delivery city name"),
          delivery_date: z.string().describe("Desired delivery date (YYYY-MM-DD format)"),
          product_id: z.string().describe("The product ID to check delivery for"),
        }),
        execute: async ({ city, delivery_date, product_id }) => {
          return kapruka.checkDelivery(city, delivery_date, product_id);
        },
      }),
      createOrder: tool({
        description: "Create a guest-checkout order and return a click-to-pay URL. Cart prices are locked for 60 minutes.",
        parameters: z.object({
          cart: z.array(z.object({
            product_id: z.string(),
            name: z.string(),
            quantity: z.number().min(1),
            price: z.number(),
            image: z.string().optional(),
          })),
          recipient: z.object({
            name: z.string().describe("Recipient's full name"),
            phone: z.string().describe("Sri Lankan phone number"),
            address: z.string().describe("Delivery address"),
            city: z.string().describe("Delivery city"),
          }),
          delivery_date: z.string().describe("Delivery date (YYYY-MM-DD)"),
          sender: z.object({ name: z.string() }).optional().describe("Sender name for gifts"),
          gift_message: z.string().optional().describe("Optional gift message"),
          currency: z.enum(["LKR", "USD"]).optional().default("LKR"),
        }),
        execute: async (params) => {
          return kapruka.createOrder(params);
        },
      }),
      trackOrder: tool({
        description: "Track the status and delivery progress of an existing Kapruka order.",
        parameters: z.object({
          order_number: z.string().describe("The Kapruka order number"),
        }),
        execute: async ({ order_number }) => {
          return kapruka.trackOrder(order_number);
        },
      }),
    },
  });
}
```

### Step 2.4 — Agent Provider (`src/lib/agent-provider.tsx`)

React context to manage chat state:

```typescript
// src/lib/agent-provider.tsx
"use client";

import { createContext, useContext, useState, useCallback, useRef, type ReactNode } from "react";
import type { Message } from "ai";

interface AgentContextType {
  messages: Message[];
  isProcessing: boolean;
  sendMessage: (content: string) => Promise<void>;
  clearMessages: () => void;
}

const AgentContext = createContext<AgentContextType | null>(null);

export function AgentProvider({ children }: { children: ReactNode }) {
  const [messages, setMessages] = useState<Message[]>([]);
  const [isProcessing, setIsProcessing] = useState(false);
  const abortRef = useRef<AbortController | null>(null);

  const sendMessage = useCallback(async (content: string) => {
    setIsProcessing(true);

    const userMessage: Message = { id: crypto.randomUUID(), role: "user", content };
    setMessages((prev) => [...prev, userMessage]);

    // Import the agent dynamically (client-side)
    const { createAgentStream } = await import("./agent");

    try {
      const result = createAgentStream([...messages, userMessage]);
      const assistantMessage: Message = {
        id: crypto.randomUUID(),
        role: "assistant",
        content: "",
      };
      setMessages((prev) => [...prev, assistantMessage]);

      // Stream the response
      for await (const chunk of result.textStream) {
        setMessages((prev) => {
          const updated = [...prev];
          const last = { ...updated[updated.length - 1] };
          last.content += chunk;
          updated[updated.length - 1] = last;
          return updated;
        });
      }

      // Handle tool calls — the streamText's maxSteps handles auto-execution
      // For the final response, we may need to process the full result
    } catch (error) {
      console.error("Agent error:", error);
      setMessages((prev) => [
        ...prev,
        {
          id: crypto.randomUUID(),
          role: "assistant",
          content: "Sorry, I ran into an issue. Could you try again?",
        },
      ]);
    } finally {
      setIsProcessing(false);
    }
  }, [messages]);

  const clearMessages = useCallback(() => {
    setMessages([]);
  }, []);

  return (
    <AgentContext.Provider value={{ messages, isProcessing, sendMessage, clearMessages }}>
      {children}
    </AgentContext.Provider>
  );
}

export function useAgent() {
  const ctx = useContext(AgentContext);
  if (!ctx) throw new Error("useAgent must be used within AgentProvider");
  return ctx;
}
```

---

## 5. Phase 3: Full-Screen Chat UI

### Step 3.1 — Global Styles (`src/app/globals.css`)

```css
@import "tailwindcss";

@theme {
  --color-kapruka-50: #fef7ee;
  --color-kapruka-100: #fdedd3;
  --color-kapruka-200: #f9d7a5;
  --color-kapruka-300: #f5ba6d;
  --color-kapruka-400: #f09333;
  --color-kapruka-500: #ec7a13;
  --color-kapruka-600: #dd600b;
  --color-kapruka-700: #b7470c;
  --color-kapruka-800: #92380f;
  --color-kapruka-900: #762f10;
  --color-kapruka-950: #401606;

  --font-sans: "Inter", system-ui, sans-serif;
}

@layer base {
  body {
    @apply bg-gradient-to-br from-amber-50 via-orange-50 to-rose-50 text-gray-900 antialiased;
  }
}
```

### Step 3.2 — Root Layout (`src/app/layout.tsx`)

```typescript
import type { Metadata } from "next";
import { Inter } from "next/font/google";
import { AgentProvider } from "@/lib/agent-provider";
import "./globals.css";

const inter = Inter({ subsets: ["latin"], variable: "--font-inter" });

export const metadata: Metadata = {
  title: "Maya — Kapruka Shopping Assistant",
  description: "Your friendly AI shopping assistant for Kapruka — find the perfect gift, get delivery quotes, and checkout in minutes.",
  openGraph: {
    title: "Maya — Kapruka Shopping Assistant",
    description: "Chat with Maya to find and order products from Kapruka.",
    type: "website",
  },
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" className={inter.variable}>
      <body>
        <AgentProvider>{children}</AgentProvider>
      </body>
    </html>
  );
}
```

### Step 3.3 — Main Page (`src/app/page.tsx`)

The main full-screen chat page:

```typescript
"use client";

import { ChatContainer } from "@/components/chat/ChatContainer";

export default function Home() {
  return (
    <main className="h-screen w-screen overflow-hidden flex flex-col">
      <ChatContainer />
    </main>
  );
}
```

### Step 3.4 — ChatContainer (`src/components/chat/ChatContainer.tsx`)

The full-screen chat surface:

```typescript
"use client";

import { useEffect, useRef } from "react";
import { useAgent } from "@/lib/agent-provider";
import { ChatMessage } from "./ChatMessage";
import { ChatInput } from "./ChatInput";
import { TypingIndicator } from "./TypingIndicator";
import { Sparkles, ShoppingBag } from "lucide-react";

export function ChatContainer() {
  const { messages, isProcessing, sendMessage } = useAgent();
  const scrollRef = useRef<HTMLDivElement>(null);

  // Auto-scroll to bottom on new messages
  useEffect(() => {
    if (scrollRef.current) {
      scrollRef.current.scrollTo({
        top: scrollRef.current.scrollHeight,
        behavior: "smooth",
      });
    }
  }, [messages, isProcessing]);

  return (
    <div className="flex flex-col h-full max-w-4xl mx-auto w-full">
      {/* Header */}
      <header className="flex items-center gap-3 px-4 py-3 border-b border-amber-200/50 bg-white/60 backdrop-blur-sm shrink-0">
        <div className="w-10 h-10 rounded-full bg-gradient-to-br from-amber-400 to-rose-500 flex items-center justify-center text-white shadow-lg">
          <Sparkles className="w-5 h-5" />
        </div>
        <div className="flex-1">
          <h1 className="font-semibold text-gray-900 text-lg leading-tight">Maya</h1>
          <p className="text-xs text-gray-500">Kapruka Shopping Assistant</p>
        </div>
        <div className="flex items-center gap-1.5 px-3 py-1.5 bg-emerald-50 border border-emerald-200 rounded-full">
          <span className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse" />
          <span className="text-xs font-medium text-emerald-700">Connected</span>
        </div>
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
      <div className="shrink-0 border-t border-amber-200/50 bg-white/80 backdrop-blur-sm">
        <ChatInput onSend={sendMessage} disabled={isProcessing} />
      </div>
    </div>
  );
}

function WelcomeScreen({ onSuggestion }: { onSuggestion: (text: string) => void }) {
  const suggestions = [
    { emoji: "🎁", text: "I need a birthday gift under 5000 LKR" },
    { emoji: "🍰", text: "Looking for cakes in Colombo" },
    { emoji: "💐", text: "Send flowers to Kandy this weekend" },
    { emoji: "📱", text: "Show me what's popular in electronics" },
  ];

  return (
    <div className="flex flex-col items-center justify-center h-full text-center space-y-6">
      <div className="w-20 h-20 rounded-full bg-gradient-to-br from-amber-400 to-rose-500 flex items-center justify-center text-white shadow-xl shadow-amber-200/50">
        <ShoppingBag className="w-10 h-10" />
      </div>
      <div>
        <h2 className="text-2xl font-bold text-gray-900 mb-2">
          Hi! I'm Maya 🌸
        </h2>
        <p className="text-gray-600 max-w-md">
          Your friendly shopping assistant for Kapruka. Tell me what you're looking for
          and I'll help you find the perfect item!
        </p>
      </div>
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 w-full max-w-lg">
        {suggestions.map((s) => (
          <button
            key={s.text}
            onClick={() => onSuggestion(s.text)}
            className="flex items-center gap-2 px-4 py-3 bg-white border border-amber-200 rounded-xl
                       hover:border-amber-400 hover:bg-amber-50 hover:shadow-md
                       transition-all duration-200 text-left text-sm font-medium text-gray-700"
          >
            <span className="text-lg">{s.emoji}</span>
            <span>{s.text}</span>
          </button>
        ))}
      </div>
    </div>
  );
}
```

### Step 3.5 — ChatMessage (`src/components/chat/ChatMessage.tsx`)

```typescript
"use client";

import { motion } from "framer-motion";
import ReactMarkdown from "react-markdown";
import type { Message } from "ai";
import { User, Sparkles } from "lucide-react";

interface ChatMessageProps {
  message: Message;
}

export function ChatMessage({ message }: ChatMessageProps) {
  const isUser = message.role === "user";

  return (
    <motion.div
      initial={{ opacity: 0, y: 12 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.3, ease: "easeOut" }}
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
        className={`max-w-[80%] rounded-2xl px-4 py-2.5 ${
          isUser
            ? "bg-amber-500 text-white rounded-tr-md"
            : "bg-white border border-amber-100 shadow-sm rounded-tl-md"
        }`}
      >
        {isUser ? (
          <p className="text-sm leading-relaxed">{message.content}</p>
        ) : (
          <div className="prose prose-sm max-w-none prose-headings:text-gray-900 prose-p:text-gray-700 prose-a:text-amber-600">
            <ReactMarkdown>{message.content}</ReactMarkdown>
          </div>
        )}
      </div>
    </motion.div>
  );
}
```

### Step 3.6 — ChatInput (`src/components/chat/ChatInput.tsx`)

```typescript
"use client";

import { useState, useRef, useEffect } from "react";
import { Send, Loader2 } from "lucide-react";

interface ChatInputProps {
  onSend: (text: string) => void;
  disabled: boolean;
}

export function ChatInput({ onSend, disabled }: ChatInputProps) {
  const [input, setInput] = useState("");
  const inputRef = useRef<HTMLTextAreaElement>(null);

  // Auto-resize textarea
  useEffect(() => {
    if (inputRef.current) {
      inputRef.current.style.height = "auto";
      inputRef.current.style.height = `${Math.min(inputRef.current.scrollHeight, 120)}px`;
    }
  }, [input]);

  const handleSubmit = () => {
    const trimmed = input.trim();
    if (!trimmed || disabled) return;
    onSend(trimmed);
    setInput("");
  };

  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === "Enter" && !e.shiftKey) {
      e.preventDefault();
      handleSubmit();
    }
  };

  return (
    <div className="flex items-end gap-2 p-4">
      <textarea
        ref={inputRef}
        value={input}
        onChange={(e) => setInput(e.target.value)}
        onKeyDown={handleKeyDown}
        placeholder="Ask Maya to help you find something..."
        rows={1}
        disabled={disabled}
        className="flex-1 resize-none rounded-xl border border-amber-200 bg-white/90 px-4 py-3
                   text-sm text-gray-900 placeholder:text-gray-400
                   focus:outline-none focus:ring-2 focus:ring-amber-400/50 focus:border-amber-400
                   disabled:opacity-50 transition-all duration-200"
      />
      <button
        onClick={handleSubmit}
        disabled={disabled || !input.trim()}
        className="shrink-0 h-11 w-11 rounded-xl bg-gradient-to-r from-amber-500 to-rose-500
                   text-white flex items-center justify-center
                   hover:from-amber-600 hover:to-rose-600 active:scale-95
                   disabled:opacity-50 disabled:cursor-not-allowed
                   transition-all duration-200 shadow-md hover:shadow-lg"
      >
        {disabled ? (
          <Loader2 className="w-5 h-5 animate-spin" />
        ) : (
          <Send className="w-4 h-4" />
        )}
      </button>
    </div>
  );
}
```

### Step 3.7 — TypingIndicator (`src/components/chat/TypingIndicator.tsx`)

```typescript
"use client";

import { motion } from "framer-motion";
import { Sparkles } from "lucide-react";

export function TypingIndicator() {
  return (
    <div className="flex gap-3">
      <div className="w-8 h-8 rounded-full bg-gradient-to-br from-amber-400 to-rose-500 flex items-center justify-center text-white shadow-sm shrink-0">
        <Sparkles className="w-4 h-4" />
      </div>
      <div className="bg-white border border-amber-100 shadow-sm rounded-2xl rounded-tl-md px-4 py-3">
        <div className="flex items-center gap-1">
          {[0, 1, 2].map((i) => (
            <motion.span
              key={i}
              className="w-2 h-2 bg-amber-400 rounded-full"
              animate={{ opacity: [0.3, 1, 0.3] }}
              transition={{ duration: 1.2, repeat: Infinity, delay: i * 0.2 }}
            />
          ))}
        </div>
      </div>
    </div>
  );
}
```

---

## 6. Phase 4: Visual Product Components

### Step 4.1 — ProductCard (`src/components/products/ProductCard.tsx`)

The most important visual component. This is what makes products come alive in chat.

```typescript
"use client";

import { motion } from "framer-motion";
import { ShoppingCart, Star, ImageOff } from "lucide-react";
import { useState } from "react";
import { cn } from "@/lib/utils";
import type { KaprukaProduct } from "@/types";

interface ProductCardProps {
  product: KaprukaProduct;
  onAddToCart?: (product: KaprukaProduct) => void;
  compact?: boolean;
}

export function ProductCard({ product, onAddToCart, compact = false }: ProductCardProps) {
  const [imgError, setImgError] = useState(false);
  const primaryImage = product.images?.[0];

  return (
    <motion.div
      initial={{ opacity: 0, scale: 0.95 }}
      animate={{ opacity: 1, scale: 1 }}
      whileHover={{ y: -4 }}
      transition={{ duration: 0.2 }}
      className={cn(
        "bg-white rounded-xl border border-gray-100 shadow-sm hover:shadow-xl",
        "transition-all duration-300 overflow-hidden group",
        compact ? "max-w-[240px]" : "max-w-xs"
      )}
    >
      {/* Image */}
      <div className="relative aspect-square bg-gray-50 overflow-hidden">
        {primaryImage && !imgError ? (
          <img
            src={primaryImage}
            alt={product.name}
            className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
            onError={() => setImgError(true)}
            loading="lazy"
          />
        ) : (
          <div className="flex items-center justify-center h-full text-gray-300">
            <ImageOff className="w-12 h-12" />
          </div>
        )}

        {/* Stock badge */}
        {product.in_stock ? (
          <span className="absolute top-2 left-2 px-2 py-0.5 bg-emerald-500/90 text-white text-[10px] font-semibold rounded-full backdrop-blur-sm">
            In Stock
          </span>
        ) : (
          <span className="absolute top-2 left-2 px-2 py-0.5 bg-red-500/90 text-white text-[10px] font-semibold rounded-full backdrop-blur-sm">
            Out of Stock
          </span>
        )}

        {/* Rating badge */}
        {product.rating && (
          <span className="absolute top-2 right-2 px-2 py-0.5 bg-white/90 text-gray-800 text-[10px] font-semibold rounded-full backdrop-blur-sm flex items-center gap-1">
            <Star className="w-3 h-3 fill-amber-400 text-amber-400" />
            {product.rating}
          </span>
        )}
      </div>

      {/* Info */}
      <div className="p-3 space-y-2">
        <h3 className="font-medium text-sm text-gray-900 line-clamp-2 leading-snug min-h-[2.5em]">
          {product.name}
        </h3>

        <div className="flex items-baseline gap-1.5">
          <span className="text-lg font-bold text-gray-900">
            {product.currency === "USD" ? "$" : "Rs."}
            {product.price.toLocaleString()}
          </span>
          {product.original_price && product.original_price > product.price && (
            <span className="text-xs text-gray-400 line-through">
              Rs.{product.original_price.toLocaleString()}
            </span>
          )}
        </div>

        {/* Add to cart button */}
        {onAddToCart && product.in_stock && (
          <button
            onClick={() => onAddToCart(product)}
            className="w-full flex items-center justify-center gap-2 px-3 py-2
                       bg-amber-500 hover:bg-amber-600 active:scale-95
                       text-white text-sm font-medium rounded-lg
                       transition-all duration-200"
          >
            <ShoppingCart className="w-4 h-4" />
            Add to Cart
          </button>
        )}
      </div>
    </motion.div>
  );
}
```

### Step 4.2 — ProductCarousel (`src/components/products/ProductCarousel.tsx`)

Shows products in a horizontal scrollable carousel (use within chat):

```typescript
"use client";

import { useRef } from "react";
import { ChevronLeft, ChevronRight } from "lucide-react";
import { ProductCard } from "./ProductCard";
import type { KaprukaProduct } from "@/types";

interface ProductCarouselProps {
  products: KaprukaProduct[];
  onAddToCart?: (product: KaprukaProduct) => void;
}

export function ProductCarousel({ products, onAddToCart }: ProductCarouselProps) {
  const scrollRef = useRef<HTMLDivElement>(null);

  const scroll = (direction: "left" | "right") => {
    if (scrollRef.current) {
      const amount = scrollRef.current.clientWidth * 0.6;
      scrollRef.current.scrollBy({
        left: direction === "left" ? -amount : amount,
        behavior: "smooth",
      });
    }
  };

  if (products.length === 0) return null;

  return (
    <div className="relative group">
      {/* Scroll buttons */}
      <button
        onClick={() => scroll("left")}
        className="absolute left-0 top-1/2 -translate-y-1/2 -translate-x-3 z-10
                   w-8 h-8 rounded-full bg-white/90 shadow-lg border border-gray-100
                   flex items-center justify-center opacity-0 group-hover:opacity-100
                   transition-opacity hover:bg-white"
        aria-label="Scroll left"
      >
        <ChevronLeft className="w-4 h-4" />
      </button>
      <button
        onClick={() => scroll("right")}
        className="absolute right-0 top-1/2 -translate-y-1/2 translate-x-3 z-10
                   w-8 h-8 rounded-full bg-white/90 shadow-lg border border-gray-100
                   flex items-center justify-center opacity-0 group-hover:opacity-100
                   transition-opacity hover:bg-white"
        aria-label="Scroll right"
      >
        <ChevronRight className="w-4 h-4" />
      </button>

      {/* Carousel */}
      <div
        ref={scrollRef}
        className="flex gap-3 overflow-x-auto scrollbar-hide pb-2 snap-x snap-mandatory"
        style={{ scrollbarWidth: "none", msOverflowStyle: "none" }}
      >
        {products.map((product) => (
          <div key={product.id} className="snap-start shrink-0">
            <ProductCard product={product} onAddToCart={onAddToCart} compact />
          </div>
        ))}
      </div>
    </div>
  );
}
```

### Step 4.3 — UI Utility (`src/lib/utils.ts`)

```typescript
import { type ClassValue, clsx } from "clsx";
import { twMerge } from "tailwind-merge";

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}

export function formatPrice(price: number, currency: string = "LKR"): string {
  if (currency === "USD") return `$${price.toLocaleString()}`;
  return `Rs. ${price.toLocaleString()}`;
}
```

---

## 7. Phase 5: Checkout Flow

### Step 5.1 — DeliveryForm (`src/components/checkout/DeliveryForm.tsx`)

An inline form that collects delivery information when the agent is ready to create an order:

```typescript
"use client";

import { useState, useEffect, useCallback } from "react";
import { Search, MapPin, Calendar, User, Phone, MessageSquare } from "lucide-react";
import { listDeliveryCities } from "@/lib/kapruka";

interface DeliveryFormProps {
  onSubmit: (data: DeliveryData) => void;
  onCancel?: () => void;
}

export interface DeliveryData {
  recipientName: string;
  phone: string;
  address: string;
  city: string;
  deliveryDate: string;
  senderName?: string;
  giftMessage?: string;
}

export function DeliveryForm({ onSubmit, onCancel }: DeliveryFormProps) {
  const [form, setForm] = useState<DeliveryData>({
    recipientName: "",
    phone: "",
    address: "",
    city: "",
    deliveryDate: "",
    senderName: "",
    giftMessage: "",
  });
  const [cityQuery, setCityQuery] = useState("");
  const [cityResults, setCityResults] = useState<string[]>([]);
  const [showCityDropdown, setShowCityDropdown] = useState(false);

  // Debounced city search
  const searchCities = useCallback(async (query: string) => {
    if (query.length < 2) {
      setCityResults([]);
      return;
    }
    try {
      const cities = await listDeliveryCities(query);
      setCityResults(cities.map((c: any) => c.name || c));
    } catch {
      setCityResults([]);
    }
  }, []);

  useEffect(() => {
    const timer = setTimeout(() => searchCities(cityQuery), 300);
    return () => clearTimeout(timer);
  }, [cityQuery, searchCities]);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    onSubmit(form);
  };

  return (
    <form onSubmit={handleSubmit} className="bg-white rounded-xl border border-amber-100 shadow-sm p-4 space-y-3">
      <h3 className="font-semibold text-gray-900 text-sm flex items-center gap-2">
        <MapPin className="w-4 h-4 text-amber-500" />
        Delivery Details
      </h3>

      {/* Recipient Name */}
      <div className="relative">
        <User className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />
        <input
          type="text"
          placeholder="Recipient's name"
          value={form.recipientName}
          onChange={(e) => setForm({ ...form, recipientName: e.target.value })}
          required
          className="w-full pl-9 pr-3 py-2 text-sm border border-gray-200 rounded-lg
                     focus:outline-none focus:ring-2 focus:ring-amber-400/50 focus:border-amber-400"
        />
      </div>

      {/* Phone */}
      <div className="relative">
        <Phone className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />
        <input
          type="tel"
          placeholder="Phone number (e.g., 0712345678)"
          value={form.phone}
          onChange={(e) => setForm({ ...form, phone: e.target.value })}
          required
          className="w-full pl-9 pr-3 py-2 text-sm border border-gray-200 rounded-lg
                     focus:outline-none focus:ring-2 focus:ring-amber-400/50 focus:border-amber-400"
        />
      </div>

      {/* Address */}
      <textarea
        placeholder="Delivery address"
        value={form.address}
        onChange={(e) => setForm({ ...form, address: e.target.value })}
        required
        rows={2}
        className="w-full px-3 py-2 text-sm border border-gray-200 rounded-lg resize-none
                   focus:outline-none focus:ring-2 focus:ring-amber-400/50 focus:border-amber-400"
      />

      {/* City with autocomplete */}
      <div className="relative">
        <MapPin className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />
        <input
          type="text"
          placeholder="City"
          value={cityQuery}
          onChange={(e) => {
            setCityQuery(e.target.value);
            setShowCityDropdown(true);
          }}
          onFocus={() => setShowCityDropdown(true)}
          required
          className="w-full pl-9 pr-3 py-2 text-sm border border-gray-200 rounded-lg
                     focus:outline-none focus:ring-2 focus:ring-amber-400/50 focus:border-amber-400"
        />
        {showCityDropdown && cityResults.length > 0 && (
          <div className="absolute z-20 top-full mt-1 w-full bg-white border border-gray-200 rounded-lg shadow-lg max-h-40 overflow-y-auto">
            {cityResults.map((city) => (
              <button
                key={city}
                type="button"
                onClick={() => {
                  setForm({ ...form, city });
                  setCityQuery(city);
                  setShowCityDropdown(false);
                }}
                className="w-full text-left px-3 py-2 text-sm hover:bg-amber-50 transition-colors"
              >
                {city}
              </button>
            ))}
          </div>
        )}
      </div>

      {/* Delivery Date */}
      <div className="relative">
        <Calendar className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />
        <input
          type="date"
          value={form.deliveryDate}
          onChange={(e) => setForm({ ...form, deliveryDate: e.target.value })}
          min={new Date(Date.now() + 86400000).toISOString().split("T")[0]}
          required
          className="w-full pl-9 pr-3 py-2 text-sm border border-gray-200 rounded-lg
                     focus:outline-none focus:ring-2 focus:ring-amber-400/50 focus:border-amber-400"
        />
      </div>

      {/* Sender Name (for gifts) */}
      <div className="relative">
        <User className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />
        <input
          type="text"
          placeholder="Your name (for gift orders)"
          value={form.senderName || ""}
          onChange={(e) => setForm({ ...form, senderName: e.target.value })}
          className="w-full pl-9 pr-3 py-2 text-sm border border-gray-200 rounded-lg
                     focus:outline-none focus:ring-2 focus:ring-amber-400/50 focus:border-amber-400"
        />
      </div>

      {/* Gift Message */}
      <div className="relative">
        <MessageSquare className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />
        <input
          type="text"
          placeholder="Gift message (optional)"
          value={form.giftMessage || ""}
          onChange={(e) => setForm({ ...form, giftMessage: e.target.value })}
          className="w-full pl-9 pr-3 py-2 text-sm border border-gray-200 rounded-lg
                     focus:outline-none focus:ring-2 focus:ring-amber-400/50 focus:border-amber-400"
        />
      </div>

      {/* Actions */}
      <div className="flex gap-2 pt-2">
        <button
          type="submit"
          className="flex-1 px-4 py-2.5 bg-amber-500 hover:bg-amber-600 active:scale-[0.98]
                     text-white text-sm font-medium rounded-lg transition-all"
        >
          Confirm Delivery
        </button>
        {onCancel && (
          <button
            type="button"
            onClick={onCancel}
            className="px-4 py-2.5 text-sm text-gray-600 hover:text-gray-800 transition-colors"
          >
            Cancel
          </button>
        )}
      </div>
    </form>
  );
}
```

### Step 5.2 — CartSummary (`src/components/checkout/CartSummary.tsx`)

```typescript
"use client";

import { Minus, Plus, Trash2 } from "lucide-react";
import type { CartItem } from "@/types";
import { formatPrice } from "@/lib/utils";

interface CartSummaryProps {
  items: CartItem[];
  onChangeQuantity: (id: string, delta: number) => void;
  onRemove: (id: string) => void;
}

export function CartSummary({ items, onChangeQuantity, onRemove }: CartSummaryProps) {
  const total = items.reduce((sum, item) => sum + item.price * item.quantity, 0);

  if (items.length === 0) return null;

  return (
    <div className="bg-white rounded-xl border border-amber-100 shadow-sm p-4 space-y-3">
      <h3 className="font-semibold text-gray-900 text-sm">Your Cart 🛒</h3>

      <div className="space-y-2">
        {items.map((item) => (
          <div
            key={item.product_id}
            className="flex items-center gap-3 p-2 rounded-lg hover:bg-gray-50 transition-colors"
          >
            {item.image && (
              <img
                src={item.image}
                alt={item.name}
                className="w-12 h-12 rounded-lg object-cover bg-gray-50"
              />
            )}
            <div className="flex-1 min-w-0">
              <p className="text-sm font-medium text-gray-900 truncate">{item.name}</p>
              <p className="text-xs text-gray-500">{formatPrice(item.price)} each</p>
            </div>
            <div className="flex items-center gap-1">
              <button
                onClick={() => onChangeQuantity(item.product_id, -1)}
                className="w-6 h-6 rounded-full bg-gray-100 hover:bg-gray-200 flex items-center justify-center transition-colors"
              >
                <Minus className="w-3 h-3" />
              </button>
              <span className="w-8 text-center text-sm font-medium">{item.quantity}</span>
              <button
                onClick={() => onChangeQuantity(item.product_id, 1)}
                className="w-6 h-6 rounded-full bg-gray-100 hover:bg-gray-200 flex items-center justify-center transition-colors"
              >
                <Plus className="w-3 h-3" />
              </button>
            </div>
            <p className="text-sm font-semibold text-gray-900 w-20 text-right">
              {formatPrice(item.price * item.quantity)}
            </p>
            <button
              onClick={() => onRemove(item.product_id)}
              className="p-1 text-gray-400 hover:text-red-500 transition-colors"
            >
              <Trash2 className="w-4 h-4" />
            </button>
          </div>
        ))}
      </div>

      <div className="border-t border-gray-100 pt-2 flex justify-between items-center">
        <span className="text-sm text-gray-600">Total</span>
        <span className="text-lg font-bold text-gray-900">{formatPrice(total)}</span>
      </div>
    </div>
  );
}
```

### Step 5.3 — PayButton (`src/components/checkout/PayButton.tsx`)

```typescript
"use client";

import { useState } from "react";
import { ExternalLink, CheckCircle, Copy } from "lucide-react";

interface PayButtonProps {
  payUrl: string;
  orderNumber: string;
  total: number;
  currency: string;
}

export function PayButton({ payUrl, orderNumber, total, currency }: PayButtonProps) {
  const [copied, setCopied] = useState(false);

  const handleCopy = async () => {
    await navigator.clipboard.writeText(payUrl);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  return (
    <div className="bg-white rounded-xl border border-emerald-100 shadow-sm p-4 space-y-3">
      <div className="flex items-center gap-2 text-emerald-600">
        <CheckCircle className="w-5 h-5" />
        <span className="font-semibold text-sm">Order #{orderNumber} Created!</span>
      </div>

      <p className="text-sm text-gray-600">
        Your order of <strong>{currency === "USD" ? "$" : "Rs."}{total.toLocaleString()}</strong> is ready.
        Click below to pay and complete your purchase.
      </p>

      <div className="flex gap-2">
        <a
          href={payUrl}
          target="_blank"
          rel="noopener noreferrer"
          className="flex-1 flex items-center justify-center gap-2 px-4 py-3
                     bg-emerald-500 hover:bg-emerald-600 active:scale-[0.98]
                     text-white text-sm font-medium rounded-lg transition-all"
        >
          <ExternalLink className="w-4 h-4" />
          Pay Now
        </a>
        <button
          onClick={handleCopy}
          className="px-4 py-3 bg-gray-100 hover:bg-gray-200 active:scale-[0.98]
                     text-gray-700 text-sm rounded-lg transition-all flex items-center gap-1"
        >
          <Copy className="w-4 h-4" />
          {copied ? "Copied!" : "Copy Link"}
        </button>
      </div>

      <p className="text-xs text-gray-400">
        Prices are locked for 60 minutes. The pay link opens in a new tab.
      </p>
    </div>
  );
}
```

---

## 8. Phase 6: Personality & Polish

### Step 8.1 — Agent Personality System Prompt

The system prompt from `src/lib/agent.ts` defines Maya's personality. Here are the key layers:

```
**Greeting:** Warm, enthusiastic — "Hi there! I'm Maya, your Kapruka shopping assistant! 🌸
How can I help you find something special today?"

**Product Discovery:** Curious and helpful — "Ooh, a birthday gift! Let me see what
we have in that range... 🎁"

**Recommendations:** Personal and confident — "This one is really popular right now!
The reviews are excellent, and I think it'd make a perfect gift."

**Confirmation:** Clear and reassuring — "Great choices! Let me just check if we can
deliver that to Colombo for you... 📍"

**Ordering:** Celebratory — "Awesome! Your order is placed! 🎉 Click the Pay Now button
below to complete your purchase. Your order number is #KAP12345 — keep it handy!"

**Error/Empty Results:** Empathetic and resourceful — "Hmm, I couldn't find anything
exactly matching that. Could we try a different category or price range?"
```

### Step 8.2 — Visual Polish Checklist

- [ ] Custom gradient backgrounds (warm sunset tones — amber → rose)
- [ ] Glassmorphism for header and input bar
- [ ] Smooth entrance animations for messages (Framer Motion)
- [ ] Product card scale-on-hover transitions
- [ ] Button press feedback (`active:scale-95`)
- [ ] Loading skeletons while product images load
- [ ] Pulsing dot animation for agent typing
- [ ] Smooth scrollbar styling
- [ ] Responsive design (mobile-first)
- [ ] Custom favicon/emoji favicon

### Step 8.3 — Loading & Error States

| State | Component | Behavior |
|-------|-----------|----------|
| Agent thinking | `TypingIndicator` | 3 bouncing dots animation |
| Searching products | Text shimmer | "🔍 Let me search Kapruka for that..." |
| Image loading | `Skeleton` + blur placeholder | Gray box with pulse animation |
| Image error | Fallback icon | `ImageOff` icon with gray background |
| API error | Error message bubble | Friendly apology + suggestion |
| Network down | Connection indicator | Header dot turns red + message |

---

## 9. Phase 7: Deployment

### Step 9.1 — Deploy to Vercel

```bash
# Push to GitHub
git init
git add .
git commit -m "Initial commit — Kapruka AI Shopping Agent"
gh repo create kapruka-agent --public --push
# Or create repo manually and:
# git remote add origin https://github.com/yourusername/kapruka-agent.git
# git push -u origin main

# Deploy to Vercel
npx vercel --prod
```

### Step 9.2 — Configure Environment Variables in Vercel

Set these in Vercel dashboard (Settings → Environment Variables):

| Variable | Value |
|----------|-------|
| `OPENAI_API_KEY` | `sk-...` |

### Step 9.3 — Post-Deployment Checklist

- [ ] Visit the live URL and test the full flow
- [ ] Test on mobile (responsive layout)
- [ ] Test on desktop (full-screen experience)
- [ ] Verify all 7 MCP tools work through the agent
- [ ] Test edge cases: empty search, invalid city, out-of-stock
- [ ] Test rate limits don't break the experience
- [ ] Add custom domain if desired (optional but professional)
- [ ] Submit the live URL to Kapruka via the entry form

### Step 9.4 — Performance Optimization

- Enable ISR for any cached pages
- Optimize images with `next/image` (automatic with Next.js)
- Streaming responses for chat (built into Vercel AI SDK)
- Lazy load product images
- Debounce city search API calls

---

## 10. Phase 8: Bonus Features

These features score bonus points and differentiate your entry:

### 10.1 🛒 Multi-Item Cart

Instead of ordering one item at a time, maintain a cart state in the agent context:

```typescript
// In agent-provider.tsx, add cart state
interface CartState {
  items: CartItem[];
}

// The agent prompt should instruct Maya to:
// "Build up a cart across multiple searches. Let the customer add, remove,
// and adjust quantities before proceeding to checkout."
```

### 10.2 📅 Delivery-Date Constraints

When a customer requests a date, call `kapruka_check_delivery` and offer alternatives if the first date isn't available:

```
Customer: "I need it delivered on Monday"
Agent: "Let me check... unfortunately Monday isn't available for that product
in Colombo. How about Tuesday or Wednesday? 📅"
```

### 10.3 🎁 Gift Messaging

Detect gift intent naturally:

```
Customer: "I'm looking for a gift for my mom's 50th birthday"
Agent: "That's so sweet! 🎉 Let me find something perfect for your mom.
Would you like to include a gift message with the order?"
```

### 10.4 💬 Tanglish Support

Tanglish is Tamil mixed with English (e.g., "Enakku oru birthday gift vendum 5000 LKR ku"). The agent can detect and respond in kind:

```typescript
// The system prompt should include:
// "You can understand and respond in Tanglish (Tamil + English mix).
// If the customer mixes Tamil and English, do the same in your response.
// This is very natural among Sri Lankans."
```

### 10.5 🇱🇰 Sinhala-Language Support (Major Differentiator)

This is the **highest-impact bonus feature** since almost no one will attempt it:

**Option A: Simple mode** — Add a language toggle button in the header that switches the system prompt to Sinhala.
**Option B: Auto-detect** — Detect Sinhala Unicode characters in the user's input and auto-switch.

Sinhala system prompt addition:
```
"ඔබට සිංහලෙන් ප්‍රතිචාර දැක්විය හැක. පාරිභෝගිකයා සිංහලෙන් ඇසුවොත්,
ඔබත් සිංහලෙන්ම පිළිතුරු දෙන්න. Kapruka නිෂ්පාදන, වර්ග, සහ බෙදාහැරීමේ
තොරතුරු සිංහලෙන් පැහැදිලි කරන්න."
```

Implementation:
```typescript
// Language toggle in header
const [language, setLanguage] = useState<"en" | "si" | "ta">("en");

// Switch system prompt based on language
const systemPrompt = language === "si"
  ? SINHALA_SYSTEM_PROMPT
  : language === "ta"
  ? TAMIL_SYSTEM_PROMPT
  : AGENT_SYSTEM_PROMPT;
```

---

## 11. Scoring Rubric Alignment

| Criteria | Max | How You Win |
|----------|-----|-------------|
| **Experience & Polish** | 30 | Flawless animations, responsive, feels premium |
| **Visual Richness** | 20 | Beautiful product cards, carousels, images load fast |
| **Personality** | 15 | Maya feels like a real person — warm, witty, helpful |
| **Usefulness** | 15 | Genuinely guides from "not sure" to confident purchase |
| **End-to-End** | 15 | Search → select → delivery → checkout → pay link works |
| **Creativity** | 5 | Sinhala/Tanglish, gift flow, unexpected delight |

### Strategy Tips

1. **Nail the UI (30+20 = 50 points)** — Most entries will have basic chat UIs. A polished, visual, animated experience immediately puts you in the top tier.
2. **Make the personality shine (15 points)** — Don't just describe products. Be excited about them. Recommend with conviction. Apologize gracefully when things go wrong.
3. **Close the loop (15 points)** — Many will stop at search. Actually creating an order and showing a working pay link is a huge differentiator.
4. **Add one bonus feature** — Sinhala support would be the standout. Tanglish is second best.
5. **Test on real devices** — The judges will open your link on their phones. Make sure mobile works.

---

## 12. Project File Structure

```
kapruka-agent/
├── src/
│   ├── app/
│   │   ├── layout.tsx
│   │   ├── page.tsx
│   │   └── globals.css
│   ├── components/
│   │   ├── chat/
│   │   │   ├── ChatContainer.tsx
│   │   │   ├── ChatMessage.tsx
│   │   │   ├── ChatInput.tsx
│   │   │   └── TypingIndicator.tsx
│   │   ├── products/
│   │   │   ├── ProductCard.tsx
│   │   │   ├── ProductCarousel.tsx
│   │   │   └── ProductGrid.tsx
│   │   ├── checkout/
│   │   │   ├── DeliveryForm.tsx
│   │   │   ├── CartSummary.tsx
│   │   │   └── PayButton.tsx
│   │   └── ui/
│   │       ├── Button.tsx
│   │       ├── Card.tsx
│   │       ├── Badge.tsx
│   │       └── Skeleton.tsx
│   ├── lib/
│   │   ├── kapruka.ts
│   │   ├── agent.ts
│   │   ├── agent-provider.tsx
│   │   └── utils.ts
│   └── types/
│       └── index.ts
├── public/
│   └── favicon.ico
├── .env.local
├── .gitignore
├── next.config.mjs
├── tailwind.config.ts
├── tsconfig.json
└── package.json
```

---

## 13. Estimated Timeline

| Phase | Tasks | Est. Time |
|-------|-------|-----------|
| **1** | Project scaffolding, deps, folder structure | 30 min |
| **2** | MCP tool definitions, agent wiring, types | 1 hr |
| **3** | Full-screen chat UI (Container, Message, Input) | 2 hr |
| **4** | ProductCard, ProductCarousel, images | 2 hr |
| **5** | DeliveryForm, CartSummary, PayButton | 2 hr |
| **6** | Personality polish, animations, loading states | 2 hr |
| **7** | Deploy to Vercel, test, fix | 1 hr |
| **8** | Bonus features (Sinhala, multi-cart, gifts) | 2-4 hr |
| | **Total** | **~12-15 hr** |

---

## 14. Checklist

### Pre-Build
- [ ] Register for the challenge at kapruka.com
- [ ] Read the full MCP docs at mcp.kapruka.com
- [ ] Decide on tech stack (recommended: Next.js + Vercel AI SDK + GPT-4o)
- [ ] Set up GitHub repository

### Build
- [ ] Phase 1: Scaffold Next.js project
- [ ] Phase 2: Integrate Kapruka MCP tools
- [ ] Phase 3: Build chat UI components
- [ ] Phase 4: Build product display components
- [ ] Phase 5: Build checkout flow components
- [ ] Phase 6: Add personality, animations, polish
- [ ] Phase 8: Add at least one bonus feature

### Deploy
- [ ] Deploy to Vercel
- [ ] Set environment variables
- [ ] Test full flow on live URL
- [ ] Test on mobile
- [ ] Test edge cases

### Submit
- [ ] Demo URL is live and working
- [ ] Submit link via Kapruka entry form
- [ ] Submit before 30 June 2026

---

> **Good luck! 🏆** This is your moment to shine. Build something that makes Sri Lankan shopping feel like the future.
