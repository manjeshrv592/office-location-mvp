"use client";

import React, { useEffect } from "react";
import { MapContainer, TileLayer, Marker, Popup, useMap } from "react-leaflet";
import "leaflet/dist/leaflet.css";
import L from "leaflet";
import type { Office } from "@/data/offices";

// Fix for default Leaflet marker icons in React
const defaultIcon = L.icon({
  iconUrl: "https://unpkg.com/leaflet@1.9.4/dist/images/marker-icon.png",
  iconRetinaUrl: "https://unpkg.com/leaflet@1.9.4/dist/images/marker-icon-2x.png",
  shadowUrl: "https://unpkg.com/leaflet@1.9.4/dist/images/marker-shadow.png",
  iconSize: [25, 41],
  iconAnchor: [12, 41],
  popupAnchor: [1, -34],
  tooltipAnchor: [16, -28],
  shadowSize: [41, 41],
});

// Custom icon for selected marker (green)
const selectedIcon = L.icon({
  iconUrl: "https://raw.githubusercontent.com/pointhi/leaflet-color-markers/master/img/marker-icon-2x-green.png",
  shadowUrl: "https://unpkg.com/leaflet@1.9.4/dist/images/marker-shadow.png",
  iconSize: [25, 41],
  iconAnchor: [12, 41],
  popupAnchor: [1, -34],
  tooltipAnchor: [16, -28],
  shadowSize: [41, 41],
});

interface OfficeMapProps {
  offices: Office[];
  selectedOffice: Office | null;
  onMarkerClick: (office: Office) => void;
}

const defaultCenter: [number, number] = [20, 0];
const defaultZoom = 2;

// Component to handle map view changes when selected office changes
function MapController({ selectedOffice }: { selectedOffice: Office | null }) {
  const map = useMap();

  useEffect(() => {
    if (selectedOffice) {
      // Smoothly fly to the selected office
      map.flyTo([selectedOffice.lat, selectedOffice.lng], 15, {
        duration: 1.5, // 1.5 seconds animation
      });
    }
  }, [selectedOffice, map]);

  return null;
}

export default function OfficeMap({
  offices,
  selectedOffice,
  onMarkerClick,
}: OfficeMapProps) {
  return (
    <div className="h-full w-full relative z-0">
      <MapContainer
        center={defaultCenter}
        zoom={defaultZoom}
        style={{ height: "100%", width: "100%" }}
        scrollWheelZoom={true}
      >
        {/* OpenStreetMap light-themed tiles (CartoDB Voyager) */}
        <TileLayer
          attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors &copy; <a href="https://carto.com/attributions">CARTO</a>'
          url="https://{s}.basemaps.cartocdn.com/rastertiles/voyager/{z}/{x}/{y}{r}.png"
        />

        <MapController selectedOffice={selectedOffice} />

        {offices.map((office) => {
          const isSelected = selectedOffice?.id === office.id;
          return (
            <Marker
              key={office.id}
              position={[office.lat, office.lng]}
              icon={isSelected ? selectedIcon : defaultIcon}
              eventHandlers={{
                click: () => onMarkerClick(office),
              }}
            >
              <Popup className="office-popup">
                <div className="p-1 min-w-[200px]">
                  <p className="font-semibold text-sm text-gray-900 m-0 leading-tight">
                    {office.name}
                  </p>
                  <p className="text-xs text-gray-600 m-0 mt-1 leading-tight">
                    {office.city}, {office.country}
                  </p>
                  <p className="text-xs text-gray-500 mt-2 m-0 leading-snug">
                    {office.address}
                  </p>
                </div>
              </Popup>
            </Marker>
          );
        })}
      </MapContainer>
    </div>
  );
}
