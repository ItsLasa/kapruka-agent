// ─── Kapruka MCP Client ─────────────────────────────────────────
// This module provides typed wrappers around all 7 Kapruka MCP tools.
// The MCP uses Streamable HTTP transport at mcp.kapruka.com/mcp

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
 * Call any Kapruka MCP tool via JSON-RPC over HTTP.
 * Uses Streamable HTTP transport (no SSE needed for single calls).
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
    throw new Error(`MCP HTTP ${response.status}: ${response.statusText}`);
  }

  const data = await response.json();

  // Handle MCP error responses
  if (data.error) {
    throw new Error(`MCP error [${toolName}]: ${data.error.message}`);
  }

  // MCP content is an array of content blocks
  const content = data.content?.[0]?.text;
  if (!content) {
    throw new Error(`Empty response from ${toolName}`);
  }

  // Content may be JSON or plain text
  try {
    return JSON.parse(content) as T;
  } catch {
    return content as unknown as T;
  }
}

// ─── Tool Wrappers ──────────────────────────────────────────────

/**
 * 🔍 Search the Kapruka product catalog
 */
export async function searchProducts(
  params: SearchProductsParams
): Promise<SearchProductsResult> {
  const { cursor, ...rest } = params;
  const args: Record<string, unknown> = { ...rest };
  if (cursor) args.cursor = cursor;
  return callMCPTool<SearchProductsResult>("kapruka_search_products", args);
}

/**
 * 📦 Get full product details by ID
 */
export async function getProduct(
  productId: string,
  currency: "LKR" | "USD" = "LKR"
): Promise<KaprukaProduct> {
  return callMCPTool<KaprukaProduct>("kapruka_get_product", {
    product_id: productId,
    currency,
  });
}

/**
 * 🗂️ List top-level product categories
 */
export async function listCategories(depth = 1): Promise<string[]> {
  return callMCPTool<string[]>("kapruka_list_categories", { depth });
}

/**
 * 📍 Search deliverable cities by name
 */
export async function listDeliveryCities(
  query: string,
  limit = 10
): Promise<DeliveryCity[]> {
  return callMCPTool<DeliveryCity[]>("kapruka_list_delivery_cities", {
    query,
    limit,
  });
}

/**
 * 🚚 Check if a product can be delivered to a city on a given date
 */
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

/**
 * 🛒 Create a guest-checkout order (returns click-to-pay URL)
 */
export async function createOrder(
  params: CreateOrderParams
): Promise<CreateOrderResult> {
  const args: Record<string, unknown> = {
    cart: params.cart,
    recipient: params.recipient,
    delivery_date: params.delivery_date,
  };
  if (params.sender) args.sender = params.sender;
  if (params.gift_message) args.gift_message = params.gift_message;
  if (params.currency) args.currency = params.currency;
  return callMCPTool<CreateOrderResult>("kapruka_create_order", args);
}

/**
 * 📦 Track an existing order by order number
 */
export async function trackOrder(
  orderNumber: string
): Promise<OrderStatus> {
  return callMCPTool<OrderStatus>("kapruka_track_order", {
    order_number: orderNumber,
  });
}
