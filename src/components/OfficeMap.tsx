"use client";

import React, { useState, useEffect, useRef, useCallback } from "react";
import {
  ComposableMap,
  Geographies,
  Geography,
  Marker,
  ZoomableGroup,
} from "react-simple-maps";
import type { Office } from "@/data/offices";

const geoUrl = "https://unpkg.com/world-atlas@2.0.2/countries-110m.json";

// ISO 3166-1 numeric codes for our specific office countries
const officeCountryToIso: Record<string, string> = {
  "Netherlands": "528",
  "United States": "840",
  "United Kingdom": "826",
  "Germany": "276",
  "India": "356",
  "Australia": "036",
  "Japan": "392",
  "United Arab Emirates": "784",
  "Canada": "124",
  "Singapore": "702",
  "Brazil": "076",
};

interface OfficeMapProps {
  offices: Office[];
  selectedOffice: Office | null;
  onMarkerClick: (office: Office) => void;
}

export default function OfficeMap({
  offices,
  selectedOffice,
  onMarkerClick,
}: OfficeMapProps) {
  const defaultCenter = { coordinates: [0, 20] as [number, number], zoom: 1 };
  const [mapCenter, setMapCenter] = useState(defaultCenter);
  
  // Track whether the current move is programmatic so we only apply
  // the smooth transition for those, not manual drag/zoom
  const [shouldAnimate, setShouldAnimate] = useState(false);
  const animationTimeout = useRef<ReturnType<typeof setTimeout> | null>(null);

  // Update zoom when an office is selected
  useEffect(() => {
    setShouldAnimate(true);

    if (selectedOffice) {
      setMapCenter({
        coordinates: [selectedOffice.lng, selectedOffice.lat],
        zoom: 6,
      });
    } else {
      setMapCenter(defaultCenter);
    }

    // Disable animation after transition completes so manual drag is instant
    if (animationTimeout.current) clearTimeout(animationTimeout.current);
    animationTimeout.current = setTimeout(() => {
      setShouldAnimate(false);
    }, 650);

    return () => {
      if (animationTimeout.current) clearTimeout(animationTimeout.current);
    };
  }, [selectedOffice]);

  // Determine highlighted and active ISOs for the countries coloring
  const highlightedISOs = Object.values(officeCountryToIso);
  const activeISO = selectedOffice ? officeCountryToIso[selectedOffice.country] : null;

  const handleMoveEnd = useCallback(
    ({
      coordinates,
      zoom,
    }: {
      coordinates: [number, number];
      zoom: number;
    }) => {
      setMapCenter({ coordinates, zoom });
    },
    []
  );

  // Handle trackpad pinch-to-zoom (ctrlKey + wheel) manually
  const containerRef = useRef<HTMLDivElement>(null);
  useEffect(() => {
    const el = containerRef.current;
    if (!el) return;
    const handleWheel = (e: WheelEvent) => {
      if (e.ctrlKey) {
        e.preventDefault();
        // Pinch-in = positive deltaY (zoom out), pinch-out = negative deltaY (zoom in)
        const zoomFactor = 1 - e.deltaY * 0.01;
        setMapCenter((prev) => ({
          ...prev,
          zoom: Math.min(20, Math.max(1, prev.zoom * zoomFactor)),
        }));
      }
    };
    el.addEventListener("wheel", handleWheel, { passive: false });
    return () => el.removeEventListener("wheel", handleWheel);
  }, []);

  return (
    <div
      ref={containerRef}
      className="h-full w-full bg-[#E5E9EC] relative"
      style={{ touchAction: "none" }}
    >
      <ComposableMap
        projection="geoMercator"
        projectionConfig={{
          scale: 120,
        }}
        width={800}
        height={600}
        className="w-full h-full"
      >
        <ZoomableGroup
          zoom={mapCenter.zoom}
          center={mapCenter.coordinates}
          onMoveEnd={handleMoveEnd}
          maxZoom={15}
          style={
            shouldAnimate
              ? { transition: "transform 600ms ease-in-out" }
              : undefined
          }
        >
          <Geographies geography={geoUrl}>
            {({ geographies }) =>
              geographies.map((geo) => {
                const geoId = geo.id;
                const isActive = geoId === activeISO;
                // Highlight if the country has an office OR if it's the exact selected country
                const isHighlighted = highlightedISOs.includes(geoId) || isActive;

                return (
                  <Geography
                    key={geo.rsmKey}
                    geography={geo}
                    fill={
                      isActive
                        ? "#59C134"
                        : isHighlighted
                        ? "#99D536"
                        : "oklch(55.6% 0 0)"
                    }
                    stroke="#FFFFFF"
                    strokeWidth={0.3}
                    style={{
                      default: { outline: "none" },
                      hover: {
                        fill: isHighlighted ? "#B9E571" : "oklch(43.9% 0 0)",
                        outline: "none",
                      },
                      pressed: { outline: "none" },
                    }}
                  />
                );
              })
            }
          </Geographies>

          {/* Place Pin Markers on top of the highlighted countries */}
          {offices.map((office) => {
            const isSelected = selectedOffice?.id === office.id;
            return (
              <Marker
                key={office.id}
                coordinates={[office.lng, office.lat]}
                onClick={() => onMarkerClick(office)}
                className="cursor-pointer"
              >
                {/* Dynamically scale marker down as the map zooms in so it stays a static size */}
                <g 
                  transform={`scale(${1 / mapCenter.zoom}) ${
                    isSelected ? "translate(0, -5) scale(1.2)" : "translate(0, 0)"
                  }`}
                  style={{ transition: "transform 0.2s ease-out" }}
                >
                  <path
                    d="M12 21.7C17.3 17 20 13 20 10a8 8 0 1 0-16 0c0 3 2.7 6.9 8 11.7z"
                    transform="translate(-12, -24)"
                    fill={isSelected ? "#14532d" : "#64748b"}
                  />
                  <circle cx="0" cy="-14" r="3" fill="#FFFFFF" />

                  {isSelected && (
                    <text
                      textAnchor="middle"
                      y={-32}
                      style={{
                        fontFamily: "system-ui",
                        fill: "#111827",
                        fontSize: "10px",
                        fontWeight: 600,
                        pointerEvents: "none",
                      }}
                    >
                      {office.name}
                    </text>
                  )}
                </g>
              </Marker>
            );
          })}
        </ZoomableGroup>
      </ComposableMap>
    </div>
  );
}
