"use client";

import React, { useState, useEffect, useCallback } from "react";
import dynamic from "next/dynamic";
import OfficeSidebar from "@/components/OfficeSidebar";
import { offices, findNearestOffice } from "@/data/offices";
import type { Office } from "@/data/offices";

// Leaflet requires window object, so we must dynamically import it
const OfficeMap = dynamic(() => import("@/components/OfficeMap"), {
  ssr: false,
  loading: () => (
    <div className="flex h-full w-full items-center justify-center bg-muted">
      <div className="flex flex-col items-center gap-3">
        <div className="h-8 w-8 animate-spin rounded-full border-4 border-primary border-t-transparent" />
        <p className="text-sm text-muted-foreground">Loading map…</p>
      </div>
    </div>
  ),
});
export default function HomePage() {
  const [selectedOffice, setSelectedOffice] = useState<Office | null>(null);
  const [nearestOffice, setNearestOffice] = useState<Office | null>(null);
  const [isLocating, setIsLocating] = useState(true);

  // Detect user location on mount
  useEffect(() => {
    if (!navigator.geolocation) {
      setIsLocating(false);
      return;
    }

    navigator.geolocation.getCurrentPosition(
      (position) => {
        const nearest = findNearestOffice(
          position.coords.latitude,
          position.coords.longitude
        );
        setNearestOffice(nearest);
        setIsLocating(false);
      },
      () => {
        // User denied or error
        setIsLocating(false);
      },
      { timeout: 10000 }
    );
  }, []);

  const handleSelectOffice = useCallback((office: Office) => {
    setSelectedOffice((prev) => (prev?.id === office.id ? null : office));
  }, []);

  const handleShowNearest = useCallback(() => {
    if (nearestOffice) {
      setSelectedOffice(nearestOffice);
    }
  }, [nearestOffice]);

  return (
    <div className="flex h-screen w-full overflow-hidden">
      {/* Map — left side */}
      <div className="flex-1 relative">
        <OfficeMap
          offices={offices}
          selectedOffice={selectedOffice}
          onMarkerClick={handleSelectOffice}
        />
      </div>

      {/* Sidebar — right side */}
      <div className="w-[380px] min-w-[320px] border-l bg-background flex flex-col shadow-lg">
        <OfficeSidebar
          selectedOffice={selectedOffice}
          onSelectOffice={handleSelectOffice}
          nearestOffice={nearestOffice}
          onShowNearest={handleShowNearest}
          isLocating={isLocating}
        />
      </div>
    </div>
  );
}
