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

export function ProductCard({
  product,
  onAddToCart,
  compact = false,
}: ProductCardProps) {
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
        "flex flex-col",
        compact ? "w-[200px]" : "w-full max-w-xs"
      )}
    >
      {/* Image */}
      <div className="relative aspect-square bg-gray-50 overflow-hidden shrink-0">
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
        <span
          className={cn(
            "absolute top-2 left-2 px-2 py-0.5 text-[10px] font-semibold rounded-full backdrop-blur-sm",
            product.in_stock
              ? "bg-emerald-500/90 text-white"
              : "bg-red-500/90 text-white"
          )}
        >
          {product.in_stock ? "In Stock" : "Out of Stock"}
        </span>

        {/* Rating */}
        {product.rating && (
          <span className="absolute top-2 right-2 px-2 py-0.5 bg-white/90 text-gray-800 text-[10px] font-semibold rounded-full backdrop-blur-sm flex items-center gap-1">
            <Star className="w-3 h-3 fill-amber-400 text-amber-400" />
            {product.rating}
          </span>
        )}
      </div>

      {/* Info */}
      <div className="p-3 space-y-2 flex flex-col flex-1">
        <h3 className="font-medium text-sm text-gray-900 line-clamp-2 leading-snug min-h-[2.5em]">
          {product.name}
        </h3>

        <div className="flex items-baseline gap-1.5">
          <span className="text-lg font-bold text-gray-900">
            {product.currency === "USD" ? "$" : "Rs."}
            {product.price.toLocaleString()}
          </span>
          {product.original_price &&
            product.original_price > product.price && (
              <span className="text-xs text-gray-400 line-through">
                Rs.{product.original_price.toLocaleString()}
              </span>
            )}
        </div>

        {/* Add to cart button */}
        {onAddToCart && product.in_stock && (
          <button
            onClick={() => onAddToCart(product)}
            className="mt-auto w-full flex items-center justify-center gap-2 px-3 py-2.5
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
