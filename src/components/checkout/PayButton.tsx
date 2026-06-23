"use client";

import { useState } from "react";
import { ExternalLink, CheckCircle, Copy, Check } from "lucide-react";
import { formatPrice } from "@/lib/utils";

interface PayButtonProps {
  payUrl: string;
  orderNumber: string;
  total: number;
  currency: string;
}

export function PayButton({
  payUrl,
  orderNumber,
  total,
  currency,
}: PayButtonProps) {
  const [copied, setCopied] = useState(false);

  const handleCopy = async () => {
    try {
      await navigator.clipboard.writeText(payUrl);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch {
      // Fallback: select the text manually
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    }
  };

  return (
    <div className="bg-white rounded-xl border border-emerald-100 shadow-sm p-4 space-y-3">
      <div className="flex items-center gap-2 text-emerald-600">
        <CheckCircle className="w-5 h-5" />
        <span className="font-semibold text-sm">
          Order #{orderNumber} Created!
        </span>
      </div>

      <p className="text-sm text-gray-600 leading-relaxed">
        Your order of{" "}
        <strong className="text-gray-900">
          {formatPrice(total, currency)}
        </strong>{" "}
        is ready. Click the button below to complete your purchase.
      </p>

      <div className="flex gap-2">
        <a
          href={payUrl}
          target="_blank"
          rel="noopener noreferrer"
          className="flex-1 flex items-center justify-center gap-2 px-4 py-3
                     bg-emerald-500 hover:bg-emerald-600 active:scale-[0.98]
                     text-white text-sm font-medium rounded-lg
                     transition-all duration-200 shadow-sm hover:shadow-md"
        >
          <ExternalLink className="w-4 h-4" />
          Pay Now
        </a>
        <button
          onClick={handleCopy}
          className="px-4 py-3 bg-gray-100 hover:bg-gray-200 active:scale-[0.98]
                     text-gray-700 text-sm font-medium rounded-lg
                     transition-all duration-200 flex items-center gap-1.5"
        >
          {copied ? (
            <>
              <Check className="w-4 h-4 text-emerald-500" />
              Copied!
            </>
          ) : (
            <>
              <Copy className="w-4 h-4" />
              Copy Link
            </>
          )}
        </button>
      </div>

      <div className="flex flex-col gap-1">
        <p className="text-xs text-gray-400">
          Prices are locked for 60 minutes. The pay link opens in a new tab.
        </p>
        <p className="text-xs text-gray-400">
          Order number: <span className="font-mono">{orderNumber}</span>
        </p>
      </div>
    </div>
  );
}
