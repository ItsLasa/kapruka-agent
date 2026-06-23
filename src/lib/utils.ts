import { type ClassValue, clsx } from "clsx";
import { twMerge } from "tailwind-merge";

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}

export function formatPrice(price: number, currency: string = "LKR"): string {
  if (currency === "USD") return `$${price.toLocaleString()}`;
  return `Rs. ${price.toLocaleString()}`;
}

export function formatDate(date: string): string {
  try {
    return new Date(date).toLocaleDateString("en-US", {
      weekday: "short",
      year: "numeric",
      month: "short",
      day: "numeric",
    });
  } catch {
    return date;
  }
}
