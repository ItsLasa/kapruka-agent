"use client";

import { useState, useEffect, useCallback } from "react";
import {
  Search,
  MapPin,
  Calendar,
  User,
  Phone,
  MessageSquare,
} from "lucide-react";
import { listDeliveryCities } from "@/lib/kapruka";
import type { DeliveryCity } from "@/types";

export interface DeliveryFormData {
  recipientName: string;
  phone: string;
  address: string;
  city: string;
  deliveryDate: string;
  senderName?: string;
  giftMessage?: string;
}

interface DeliveryFormProps {
  onSubmit: (data: DeliveryFormData) => void;
  onCancel?: () => void;
  initialData?: Partial<DeliveryFormData>;
}

export function DeliveryForm({
  onSubmit,
  onCancel,
  initialData,
}: DeliveryFormProps) {
  const [form, setForm] = useState<DeliveryFormData>({
    recipientName: initialData?.recipientName || "",
    phone: initialData?.phone || "",
    address: initialData?.address || "",
    city: initialData?.city || "",
    deliveryDate: initialData?.deliveryDate || "",
    senderName: initialData?.senderName || "",
    giftMessage: initialData?.giftMessage || "",
  });
  const [cityQuery, setCityQuery] = useState(form.city);
  const [cityResults, setCityResults] = useState<DeliveryCity[]>([]);
  const [showCityDropdown, setShowCityDropdown] = useState(false);
  const [searching, setSearching] = useState(false);

  const searchCities = useCallback(async (query: string) => {
    if (query.length < 2) {
      setCityResults([]);
      return;
    }
    setSearching(true);
    try {
      const cities = await listDeliveryCities(query);
      setCityResults(Array.isArray(cities) ? cities : []);
    } catch {
      setCityResults([]);
    } finally {
      setSearching(false);
    }
  }, []);

  useEffect(() => {
    const timer = setTimeout(() => searchCities(cityQuery), 350);
    return () => clearTimeout(timer);
  }, [cityQuery, searchCities]);

  // Min date is tomorrow
  const tomorrow = new Date();
  tomorrow.setDate(tomorrow.getDate() + 1);
  const minDate = tomorrow.toISOString().split("T")[0];

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    onSubmit(form);
  };

  return (
    <form
      onSubmit={handleSubmit}
      className="bg-white rounded-xl border border-amber-100 shadow-sm p-4 space-y-3"
    >
      <h3 className="font-semibold text-gray-900 text-sm flex items-center gap-2">
        <MapPin className="w-4 h-4 text-amber-500" />
        Delivery Details
      </h3>

      <div className="space-y-2.5">
        {/* Recipient Name */}
        <div className="relative">
          <User className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />
          <input
            type="text"
            placeholder="Recipient&apos;s name *"
            value={form.recipientName}
            onChange={(e) =>
              setForm({ ...form, recipientName: e.target.value })
            }
            required
            className="w-full pl-9 pr-3 py-2.5 text-sm border border-gray-200 rounded-lg
                       focus:outline-none focus:ring-2 focus:ring-amber-400/50 focus:border-amber-400
                       placeholder:text-gray-400"
          />
        </div>

        {/* Phone */}
        <div className="relative">
          <Phone className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />
          <input
            type="tel"
            placeholder="Phone number (e.g. 0712345678) *"
            value={form.phone}
            onChange={(e) => setForm({ ...form, phone: e.target.value })}
            required
            className="w-full pl-9 pr-3 py-2.5 text-sm border border-gray-200 rounded-lg
                       focus:outline-none focus:ring-2 focus:ring-amber-400/50 focus:border-amber-400
                       placeholder:text-gray-400"
          />
        </div>

        {/* Address */}
        <textarea
          placeholder="Delivery address *"
          value={form.address}
          onChange={(e) => setForm({ ...form, address: e.target.value })}
          required
          rows={2}
          className="w-full px-3 py-2.5 text-sm border border-gray-200 rounded-lg resize-none
                     focus:outline-none focus:ring-2 focus:ring-amber-400/50 focus:border-amber-400
                     placeholder:text-gray-400"
        />

        {/* City with autocomplete */}
        <div className="relative">
          <MapPin className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400 z-10" />
          <input
            type="text"
            placeholder="City *"
            value={cityQuery}
            onChange={(e) => {
              setCityQuery(e.target.value);
              setShowCityDropdown(true);
              setForm({ ...form, city: "" });
            }}
            onFocus={() => setShowCityDropdown(true)}
            onBlur={() => setTimeout(() => setShowCityDropdown(false), 200)}
            required
            className="w-full pl-9 pr-3 py-2.5 text-sm border border-gray-200 rounded-lg
                       focus:outline-none focus:ring-2 focus:ring-amber-400/50 focus:border-amber-400
                       placeholder:text-gray-400"
          />
          {showCityDropdown && cityResults.length > 0 && (
            <div className="absolute z-20 top-full mt-1 w-full bg-white border border-gray-200 rounded-lg shadow-lg max-h-48 overflow-y-auto">
              {cityResults.map((city, i) => (
                <button
                  key={i}
                  type="button"
                  onClick={() => {
                    const name = city.name || (typeof city === "string" ? city : "");
                    setForm({ ...form, city: name });
                    setCityQuery(name);
                    setShowCityDropdown(false);
                  }}
                  className="w-full text-left px-3 py-2 text-sm hover:bg-amber-50 transition-colors border-b border-gray-50 last:border-0"
                >
                  <span className="font-medium">{city.name || ""}</span>
                  {city.district && (
                    <span className="text-gray-400 ml-1">- {city.district}</span>
                  )}
                </button>
              ))}
            </div>
          )}
          {searching && cityQuery.length >= 2 && (
            <div className="absolute right-3 top-1/2 -translate-y-1/2">
              <div className="w-4 h-4 border-2 border-amber-400 border-t-transparent rounded-full animate-spin" />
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
            min={minDate}
            required
            className="w-full pl-9 pr-3 py-2.5 text-sm border border-gray-200 rounded-lg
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
            className="w-full pl-9 pr-3 py-2.5 text-sm border border-gray-200 rounded-lg
                       focus:outline-none focus:ring-2 focus:ring-amber-400/50 focus:border-amber-400
                       placeholder:text-gray-400"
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
            className="w-full pl-9 pr-3 py-2.5 text-sm border border-gray-200 rounded-lg
                       focus:outline-none focus:ring-2 focus:ring-amber-400/50 focus:border-amber-400
                       placeholder:text-gray-400"
          />
        </div>
      </div>

      {/* Actions */}
      <div className="flex gap-2 pt-1">
        <button
          type="submit"
          className="flex-1 px-4 py-2.5 bg-amber-500 hover:bg-amber-600 active:scale-[0.98]
                     text-white text-sm font-medium rounded-lg transition-all duration-200"
        >
          Confirm Delivery
        </button>
        {onCancel && (
          <button
            type="button"
            onClick={onCancel}
            className="px-4 py-2.5 text-sm text-gray-500 hover:text-gray-700 transition-colors"
          >
            Cancel
          </button>
        )}
      </div>
    </form>
  );
}
