"use client";

import { Minus, Plus, Trash2 } from "lucide-react";
import type { CartItem } from "@/types";
import { formatPrice } from "@/lib/utils";

interface CartSummaryProps {
  items: CartItem[];
  onChangeQuantity: (productId: string, delta: number) => void;
  onRemove: (productId: string) => void;
}

export function CartSummary({
  items,
  onChangeQuantity,
  onRemove,
}: CartSummaryProps) {
  const total = items.reduce(
    (sum, item) => sum + item.price * item.quantity,
    0
  );

  if (items.length === 0) return null;

  return (
    <div className="bg-white rounded-xl border border-amber-100 shadow-sm p-4 space-y-3">
      <h3 className="font-semibold text-gray-900 text-sm flex items-center gap-2">
        <span>Your Cart</span>
        <span className="text-amber-500">🛒</span>
        <span className="text-xs text-gray-400 font-normal">
          ({items.length} {items.length === 1 ? "item" : "items"})
        </span>
      </h3>

      <div className="space-y-2 max-h-64 overflow-y-auto">
        {items.map((item) => (
          <div
            key={item.product_id}
            className="flex items-center gap-3 p-2 rounded-lg hover:bg-gray-50 transition-colors"
          >
            {item.image && (
              <img
                src={item.image}
                alt={item.name}
                className="w-12 h-12 rounded-lg object-cover bg-gray-50 shrink-0"
                loading="lazy"
              />
            )}
            <div className="flex-1 min-w-0">
              <p className="text-sm font-medium text-gray-900 truncate">
                {item.name}
              </p>
              <p className="text-xs text-gray-500">
                {formatPrice(item.price)} each
              </p>
            </div>
            <div className="flex items-center gap-1">
              <button
                onClick={() => onChangeQuantity(item.product_id, -1)}
                className="w-7 h-7 rounded-full bg-gray-100 hover:bg-gray-200 flex items-center justify-center transition-colors"
                aria-label="Decrease quantity"
              >
                <Minus className="w-3 h-3" />
              </button>
              <span className="w-8 text-center text-sm font-medium tabular-nums">
                {item.quantity}
              </span>
              <button
                onClick={() => onChangeQuantity(item.product_id, 1)}
                className="w-7 h-7 rounded-full bg-gray-100 hover:bg-gray-200 flex items-center justify-center transition-colors"
                aria-label="Increase quantity"
              >
                <Plus className="w-3 h-3" />
              </button>
            </div>
            <p className="text-sm font-semibold text-gray-900 w-20 text-right tabular-nums">
              {formatPrice(item.price * item.quantity)}
            </p>
            <button
              onClick={() => onRemove(item.product_id)}
              className="p-1.5 text-gray-400 hover:text-red-500 transition-colors rounded-lg hover:bg-red-50"
              aria-label="Remove item"
            >
              <Trash2 className="w-4 h-4" />
            </button>
          </div>
        ))}
      </div>

      <div className="border-t border-gray-100 pt-3 flex justify-between items-center">
        <span className="text-sm text-gray-600">Total</span>
        <span className="text-lg font-bold text-gray-900 tabular-nums">
          {formatPrice(total)}
        </span>
      </div>
    </div>
  );
}
