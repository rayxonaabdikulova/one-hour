"use client";

import React from "react";
import { LocationItem } from "@/lib/types";
import { useApp } from "@/contexts/AppContext";
import { displayUz } from "@/lib/uzbek";
import { MapPinIcon } from "./Icons";

interface TashkentMapProps {
  locations: LocationItem[];
  selectedLocationId: string;
  onSelectLocation: (id: string) => void;
}

/**
 * Interactive Tashkent district map plotted directly from real GPS coordinates
 * (latitude / longitude from PostgreSQL/PostGIS-ready `locations` table).
 */
export function TashkentMap({
  locations,
  selectedLocationId,
  onSelectLocation,
}: TashkentMapProps) {
  const { lang } = useApp();
  const withCoords = locations.filter(
    (l) => typeof l.latitude === "number" && typeof l.longitude === "number",
  );

  // Bounding box around Tashkent city
  const minLat = 41.185;
  const maxLat = 41.385;
  const minLng = 69.145;
  const maxLng = 69.375;

  const project = (lat: number, lng: number) => {
    const x = ((lng - minLng) / (maxLng - minLng)) * 720 + 40;
    const y = ((maxLat - lat) / (maxLat - minLat)) * 360 + 30;
    return { x, y };
  };

  return (
    <div className="bg-[var(--cream)] border border-[var(--hairline)] overflow-hidden">
      <div className="p-5 border-b border-[var(--hairline)] flex flex-wrap items-center justify-between gap-3">
        <div>
          <h2 className="font-medium text-[var(--obsidian)] flex items-center gap-2">
            <MapPinIcon className="w-5 h-5 text-[var(--vermilion)]" />
            <span>Toşkent tumanlari böyiça yordam xaritasi</span>
          </h2>
          <p className="text-xs text-[var(--muted)] mt-0.5">
            Istalgan tumanni bosing — şu hududdagi faol takliflar darhol
            filtrlanadi
          </p>
        </div>

        {selectedLocationId && (
          <button
            type="button"
            onClick={() => onSelectLocation("")}
            className="text-xs font-bold text-[var(--vermilion)] bg-[var(--surface-tint)] hover:bg-[var(--surface-tint)] px-3 py-1.5 cursor-pointer"
          >
            Barça tumanlarni körsatiş
          </button>
        )}
      </div>

      <div className="relative bg-gradient-to-br from-[#F3F8F6] via-[#FAF8F5] to-[#FEF9EE] p-4">
        <svg
          viewBox="0 0 800 420"
          className="w-full h-auto max-h-[420px] select-none"
          role="img"
          aria-label="Toşkent tumanlari xaritasi"
        >
          {/* Decorative city ring roads & Chirchiq/Anhor waterways */}
          <ellipse
            cx="405"
            cy="210"
            rx="280"
            ry="165"
            fill="#E6F4F1"
            fillOpacity="0.45"
            stroke="#99F6E4"
            strokeWidth="2"
            strokeDasharray="6 6"
          />
          <ellipse
            cx="405"
            cy="205"
            rx="165"
            ry="105"
            fill="#CCFBF1"
            fillOpacity="0.3"
            stroke="#5EEAD4"
            strokeWidth="1.5"
          />
          {/* Anhor canal line */}
          <path
            d="M 540 20 Q 430 140 385 215 T 270 400"
            fill="none"
            stroke="#7DD3FC"
            strokeWidth="4"
            strokeLinecap="round"
            opacity="0.55"
          />
          {/* Subtle compass & label */}
          <text x="24" y="398" fill="#64748B" fontSize="11" fontWeight="600">
            {displayUz("Toşkent şahri", lang)} (41.2995° N, 69.2401° E)
          </text>

          {/* District interactive pins */}
          {withCoords.map((loc) => {
            const { x, y } = project(loc.latitude!, loc.longitude!);
            const active = selectedLocationId === String(loc.id);
            const count = loc.offers_count ?? 0;
            const shortName = displayUz(loc.district, lang).replace(" tumani", "");

            return (
              <g
                key={loc.id}
                transform={`translate(${x}, ${y})`}
                onClick={() => onSelectLocation(active ? "" : String(loc.id))}
                className="cursor-pointer group"
              >
                {active && <circle r="24" fill="#0F766E" opacity="0.18" />}
                <circle
                  r={active ? 16 : count > 0 ? 14 : 11}
                  fill={active ? "#D97706" : count > 0 ? "#0F766E" : "#94A3B8"}
                  stroke="#FFFFFF"
                  strokeWidth="2.5"
                />
                <text
                  textAnchor="middle"
                  dy="4"
                  fill="#FFFFFF"
                  fontSize="11"
                  fontWeight="800"
                >
                  {count}
                </text>
                <rect
                  x="-54"
                  y="18"
                  width="108"
                  height="20"
                  rx="7"
                  fill={active ? "#0F172A" : "#FFFFFF"}
                  stroke={active ? "#0F172A" : "#CBD5E1"}
                  strokeWidth="1"
                />
                <text
                  y="32"
                  textAnchor="middle"
                  fill={active ? "#FFFFFF" : "#1E293B"}
                  fontSize="10.5"
                  fontWeight="700"
                >
                  {shortName}
                </text>
              </g>
            );
          })}
        </svg>

        {/* Legend & mobile-friendly pills */}
        <div className="mt-4 flex flex-wrap gap-2">
          {locations.map((loc) => {
            const active = selectedLocationId === String(loc.id);
            return (
              <button
                key={loc.id}
                type="button"
                onClick={() => onSelectLocation(active ? "" : String(loc.id))}
                className={`text-xs font-semibold px-3 py-1.5 border transition-all cursor-pointer ${
                  active
                    ? "bg-[var(--vermilion)] text-white border-[var(--vermilion)]"
                    : "bg-[var(--cream)] text-[var(--obsidian)] border-[var(--hairline)] hover:border-[var(--vermilion)]"
                }`}
              >
                {displayUz(loc.district, lang).replace(" tumani", "")}{" "}
                <span
                  className={
                    active
                      ? "text-[var(--cream)]"
                      : "text-[var(--vermilion)] font-bold"
                  }
                >
                  ({loc.offers_count ?? 0})
                </span>
              </button>
            );
          })}
        </div>
      </div>
    </div>
  );
}
