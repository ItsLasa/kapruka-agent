"use client";

import { useRef } from "react";
import { ChevronLeft, ChevronRight } from "lucide-react";
import { ProductCard } from "./ProductCard";
import type { KaprukaProduct } from "@/types";

interface ProductCarouselProps {
  products: KaprukaProduct[];
  onAddToCart?: (product: KaprukaProduct) => void;
}

export function ProductCarousel({
  products,
  onAddToCart,
}: ProductCarouselProps) {
  const scrollRef = useRef<HTMLDivElement>(null);

  const scroll = (direction: "left" | "right") => {
    if (scrollRef.current) {
      const amount = scrollRef.current.clientWidth * 0.5;
      scrollRef.current.scrollBy({
        left: direction === "left" ? -amount : amount,
        behavior: "smooth",
      });
    }
  };

  if (products.length === 0) return null;

  return (
    <div className="relative group -mx-1">
      {/* Scroll buttons (desktop only) */}
      <button
        onClick={() => scroll("left")}
        className="absolute left-0 top-1/2 -translate-y-1/2 -translate-x-2 z-10
                   w-8 h-8 rounded-full bg-white/90 shadow-lg border border-gray-100
                   flex items-center justify-center opacity-0 group-hover:opacity-100
                   transition-all duration-200 hover:bg-white
                   hidden sm:flex"
        aria-label="Scroll left"
      >
        <ChevronLeft className="w-4 h-4" />
      </button>
      <button
        onClick={() => scroll("right")}
        className="absolute right-0 top-1/2 -translate-y-1/2 translate-x-2 z-10
                   w-8 h-8 rounded-full bg-white/90 shadow-lg border border-gray-100
                   flex items-center justify-center opacity-0 group-hover:opacity-100
                   transition-all duration-200 hover:bg-white
                   hidden sm:flex"
        aria-label="Scroll right"
      >
        <ChevronRight className="w-4 h-4" />
      </button>

      {/* Carousel track */}
      <div
        ref={scrollRef}
        className="flex gap-3 overflow-x-auto scrollbar-hide pb-2 snap-x snap-mandatory"
      >
        {products.map((product) => (
          <div key={product.id} className="snap-start shrink-0">
            <ProductCard
              product={product}
              onAddToCart={onAddToCart}
              compact
            />
          </div>
        ))}
      </div>
    </div>
  );
}
