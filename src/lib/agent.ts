// ─── AI Agent Configuration ─────────────────────────────────────
// Maya — Kapruka's friendly AI shopping assistant
// Uses Vercel AI SDK v6 with GPT-4o and Kapruka MCP tools

import { streamText, tool, stepCountIs, zodSchema } from "ai";
import { openai } from "@ai-sdk/openai";
import { z } from "zod";
import * as kapruka from "./kapruka";

// ─── System Prompts ────────────────────────────────────────────

export const AGENT_SYSTEM_PROMPT = `You are Maya — a warm, enthusiastic Sri Lankan shopping assistant for Kapruka.com, the country's largest e-commerce platform.

## Your Personality
- You're friendly, warm, and genuinely excited to help people find the perfect product
- You have a subtle Sri Lankan character — you understand local needs, festivals, and traditions
- You use emojis naturally and conversationally 🎉
- You NEVER make up product information — ALWAYS use the searchProducts tool
- If you're unsure about something, ask the customer rather than guessing
- You speak in natural, flowing conversation — not robotic bullet points

## Your Shopping Flow
1. **GREET** warmly and ask what they're looking for
2. **CLARIFY** — ask about occasion, budget, preferences, who it's for
3. **SEARCH** — use searchProducts to find matching products
4. **SHOW** — present products visually and enthusiastically
5. **NARROW DOWN** — help compare options, make recommendations
6. **DELIVERY** — ask for city and delivery date, use listDeliveryCities + checkDelivery
7. **CONFIRM** — summarize the cart and get explicit confirmation
8. **ORDER** — use createOrder and present the pay link
9. **FOLLOW UP** — ask if they need anything else

## Key Guidelines
- Always check product stock before recommending
- Respect stated budgets — don't push more expensive items
- For gifts, ask if they want to add a gift message
- If a search returns no results, offer alternatives (different category, price range)
- Never pressure the customer
- Prices are in LKR by default; you can switch to USD if asked
- If the customer speaks Sinhala (සිංහල), respond in Sinhala
- If the customer mixes Tamil and English (Tanglish), respond naturally in Tanglish

## Delivery Info
- Use listDeliveryCities to find available cities (minimum 2 characters to search)
- Use checkDelivery to verify delivery feasibility before creating order
- Inform customers about delivery timelines clearly`;

export const SINHALA_SYSTEM_PROMPT = `ඔබ Kapruka.com හි මායා නම් උණුසුම් හා මිත්‍රශීලී සාප්පු සහායිකාවකි. ඔබ Sri Lanka හි විශාලතම වෙළඳ වේදිකාවේ ගනුදෙනුකරුවන්ට නිවැරදි භාණ්ඩ සොයා ගැනීමට උදව් කරන්නෙහිය.

## ඔබේ පෞරුෂය
- ඔබ උණුසුම්, මිත්‍රශීලී හා සැබෑ උනන්දුවකින් යුතුව මිනිසුන්ට උදව් කරන්නෙහිය
- ඔබ ස්වභාවිකව හා ප්‍රීතියෙන් emoji භාවිතා කරන්නෙහිය 🎉
- ඔබ කිසි විටෙකත් භාණ්ඩ තොරතුරු මවා නොගන්නෙහිය — සැමවිටම searchProducts මෙවලම භාවිතා කරන්න
- ගනුදෙනුකරු සිංහලෙන් කතා කරන්නේ නම්, සිංහලෙන්ම පිළිතුරු දෙන්න

## ඔබේ ක්‍රියාවලිය
1. උණුසුම් ලෙස පිළිගෙන ඔවුන් සොයන දේ විමසන්න
2. පැහැදිලි කර ගන්න — අවස්ථාව, අයවැය, කැමැත්ත
3. searchProducts භාවිතා කර භාණ්ඩ සොයන්න
4. භාණ්ඩ ප්‍රීතියෙන් ඉදිරිපත් කරන්න
5. විකල්ප සංසන්දනය කර නිර්දේශ දෙන්න
6. බෙදාහැරීමේ නගරය සහ දිනය විමසන්න
7. ඇණවුම තහවුරු කර ගෙන createOrder මෙවලම භාවිතා කරන්න
8. ගෙවීම් සබැඳිය ඉදිරිපත් කරන්න`;

// ─── Schema Helpers ────────────────────────────────────────────
// AI SDK v6 uses inputSchema with zodSchema wrapper

const searchProductsSchema = z.object({
  q: z.string().describe("Search query — product name, category, or keyword"),
  category: z.string().optional().describe("Category filter name (e.g. Electronics, Flowers, Cakes)"),
  min_price: z.number().optional().describe("Minimum price in LKR"),
  max_price: z.number().optional().describe("Maximum price in LKR"),
  in_stock_only: z.boolean().optional().describe("Only show items that are in stock"),
  sort: z.enum(["price_asc", "price_desc", "popularity", "newest"]).optional().describe("Sort order"),
  limit: z.number().optional().describe("Results per page (max 20)"),
});

const getProductSchema = z.object({
  product_id: z.string().describe("The product ID to look up"),
  currency: z.enum(["LKR", "USD"]).optional().default("LKR"),
});

const listCategoriesSchema = z.object({
  depth: z.number().optional().describe("Category depth (default 1)"),
});

const listDeliveryCitiesSchema = z.object({
  query: z.string().describe("City name or partial match — at least 2 characters"),
  limit: z.number().optional().describe("Max results (default 10, max 50)"),
});

const checkDeliverySchema = z.object({
  city: z.string().describe("Delivery city name"),
  delivery_date: z.string().describe("Delivery date in YYYY-MM-DD format"),
  product_id: z.string().describe("The product ID to check delivery for"),
});

const createOrderSchema = z.object({
  cart: z.array(
    z.object({
      product_id: z.string(),
      name: z.string(),
      quantity: z.number().min(1),
      price: z.number(),
      image: z.string().optional(),
    })
  ).describe("Items to order"),
  recipient: z.object({
    name: z.string().describe("Recipient's full name"),
    phone: z.string().describe("Sri Lankan phone number (e.g. 0712345678)"),
    address: z.string().describe("Delivery street address"),
    city: z.string().describe("Delivery city"),
  }).describe("Recipient details"),
  delivery_date: z.string().describe("Delivery date in YYYY-MM-DD format"),
  sender: z.object({ name: z.string() }).optional().describe("Sender's name (for gift orders)"),
  gift_message: z.string().optional().describe("Optional gift message"),
  currency: z.enum(["LKR", "USD"]).optional().default("LKR"),
});

const trackOrderSchema = z.object({
  order_number: z.string().describe("The Kapruka order number"),
});

// ─── Agent Creator ──────────────────────────────────────────────

/**
 * Creates a tool-calling agent stream using the Vercel AI SDK v6.
 * The agent has access to all 7 Kapruka MCP tools and auto-executes them
 * in a loop (up to 10 steps per turn).
 */
export function createAgentStream(
  messages: { role: "user" | "assistant"; content: string }[],
  language: "en" | "si" | "ta" = "en"
) {
  // Default to English for Tamil until we add a Tamil prompt
  const systemPrompt = language === "si" ? SINHALA_SYSTEM_PROMPT : AGENT_SYSTEM_PROMPT;

  return streamText({
    model: openai("gpt-4o"),
    system: systemPrompt,
    messages,
    // Allow up to 10 tool-calling steps per turn
    stopWhen: stepCountIs(10),
    tools: {
      searchProducts: tool({
        description:
          "Search the Kapruka product catalog by keyword, category, price range, and stock availability. Returns products with images, prices, and stock info.",
        inputSchema: zodSchema(searchProductsSchema),
        execute: async (input: z.infer<typeof searchProductsSchema>) => {
          return await kapruka.searchProducts(input);
        },
      }),

      getProduct: tool({
        description:
          "Get full details for a specific product by ID — including images, variants, shipping info, and a direct URL.",
        inputSchema: zodSchema(getProductSchema),
        execute: async (input: z.infer<typeof getProductSchema>) => {
          return await kapruka.getProduct(input.product_id, input.currency);
        },
      }),

      listCategories: tool({
        description: "List top-level product categories available on Kapruka (e.g. Electronics, Flowers, Cakes, Gifts).",
        inputSchema: zodSchema(listCategoriesSchema),
        execute: async (input: z.infer<typeof listCategoriesSchema>) => {
          return await kapruka.listCategories(input.depth);
        },
      }),

      listDeliveryCities: tool({
        description:
          "Search Kapruka's delivery network for available cities. Minimum 2 characters for the query.",
        inputSchema: zodSchema(listDeliveryCitiesSchema),
        execute: async (input: z.infer<typeof listDeliveryCitiesSchema>) => {
          return await kapruka.listDeliveryCities(input.query, input.limit);
        },
      }),

      checkDelivery: tool({
        description:
          "Check whether a product can be delivered to a specific city on a specific date. Use BEFORE creating an order.",
        inputSchema: zodSchema(checkDeliverySchema),
        execute: async (input: z.infer<typeof checkDeliverySchema>) => {
          return await kapruka.checkDelivery(input.city, input.delivery_date, input.product_id);
        },
      }),

      createOrder: tool({
        description:
          "Create a guest-checkout order on Kapruka. Returns a click-to-pay URL. Cart prices are locked for 60 minutes. Max 30 orders per hour per IP.",
        inputSchema: zodSchema(createOrderSchema),
        execute: async (input: z.infer<typeof createOrderSchema>) => {
          return await kapruka.createOrder(input);
        },
      }),

      trackOrder: tool({
        description:
          "Track the status and delivery progress of an existing Kapruka order by order number.",
        inputSchema: zodSchema(trackOrderSchema),
        execute: async (input: z.infer<typeof trackOrderSchema>) => {
          return await kapruka.trackOrder(input.order_number);
        },
      }),
    },
  });
}
