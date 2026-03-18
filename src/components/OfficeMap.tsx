"use client";

import React, { useEffect, useRef, useCallback } from "react";
import {
  APIProvider,
  Map,
  AdvancedMarker,
  InfoWindow,
  useMap,
  Pin,
} from "@vis.gl/react-google-maps";
import type { Office } from "@/data/offices";

interface OfficeMapProps {
  offices: Office[];
  selectedOffice: Office | null;
  onMarkerClick: (office: Office) => void;
}

const defaultCenter = { lat: 20, lng: 0 };
const defaultZoom = 2;

function MapController({ selectedOffice }: { selectedOffice: Office | null }) {
  const map = useMap();
  const prevOfficeRef = useRef<string | null>(null);

  useEffect(() => {
    if (selectedOffice && map && prevOfficeRef.current !== selectedOffice.id) {
      prevOfficeRef.current = selectedOffice.id;
      map.panTo({ lat: selectedOffice.lat, lng: selectedOffice.lng });
      setTimeout(() => {
        map.setZoom(15);
      }, 300);
    } else if (!selectedOffice && map && prevOfficeRef.current !== null) {
      prevOfficeRef.current = null;
    }
  }, [selectedOffice, map]);

  return null;
}

function OfficeMarkers({
  offices,
  selectedOffice,
  onMarkerClick,
}: OfficeMapProps) {
  return (
    <>
      {offices.map((office) => {
        const isSelected = selectedOffice?.id === office.id;
        return (
          <React.Fragment key={office.id}>
            <AdvancedMarker
              position={{ lat: office.lat, lng: office.lng }}
              onClick={() => onMarkerClick(office)}
              title={office.name}
            >
              <Pin
                background={isSelected ? "#16a34a" : "#dc2626"}
                glyphColor={isSelected ? "#ffffff" : "#ffffff"}
                borderColor={isSelected ? "#15803d" : "#991b1b"}
                scale={isSelected ? 1.3 : 1}
              />
            </AdvancedMarker>

            {isSelected && (
              <InfoWindow
                position={{ lat: office.lat, lng: office.lng }}
                pixelOffset={[0, -40]}
                onCloseClick={() => onMarkerClick(office)}
              >
                <div className="p-1">
                  <p className="font-semibold text-sm text-gray-900">
                    {office.name}
                  </p>
                  <p className="text-xs text-gray-600">
                    {office.city}, {office.country}
                  </p>
                  <p className="text-xs text-gray-500 mt-1">
                    {office.address}
                  </p>
                </div>
              </InfoWindow>
            )}
          </React.Fragment>
        );
      })}
    </>
  );
}

export default function OfficeMap({
  offices,
  selectedOffice,
  onMarkerClick,
}: OfficeMapProps) {
  return (
    <APIProvider apiKey={process.env.NEXT_PUBLIC_GOOGLE_MAPS_API_KEY ?? ""}>
      <Map
        defaultCenter={defaultCenter}
        defaultZoom={defaultZoom}
        mapId="office-locator-map"
        gestureHandling="greedy"
        disableDefaultUI={false}
        streetViewControl={false}
        mapTypeControl={false}
        fullscreenControl={false}
        style={{ width: "100%", height: "100%" }}
      >
        <MapController selectedOffice={selectedOffice} />
        <OfficeMarkers
          offices={offices}
          selectedOffice={selectedOffice}
          onMarkerClick={onMarkerClick}
        />
      </Map>
    </APIProvider>
  );
}
