"use client";

import { divIcon, latLngBounds } from "leaflet";
import { MapContainer, Marker, Popup, TileLayer, useMap } from "react-leaflet";
import { useEffect } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { Truck } from "lucide-react";
import { setLeafletPopupCloseIcon, setLeafletZoomIcons } from "@/components/ui/leaflet-icons";

export type FleetMapCourier = {
  id: string;
  name: string;
  lat: number;
  lng: number;
  vehicleClass: string;
  tier: string;
};

const courierIcon = divIcon({
  className: "",
  html: renderToStaticMarkup(
    <span className="fleet-map-marker">
      <Truck size={16} aria-hidden="true" />
    </span>
  ),
  iconSize: [22, 22],
  iconAnchor: [11, 11],
});

function FitCourierBounds({ couriers }: { couriers: FleetMapCourier[] }) {
  const map = useMap();
  useEffect(() => {
    setLeafletZoomIcons(map.getContainer());
    map.on("popupopen", setLeafletPopupCloseIcon);
    return () => {
      map.off("popupopen", setLeafletPopupCloseIcon);
    };
  }, [map]);

  useEffect(() => {
    if (couriers.length === 1) {
      map.setView([couriers[0].lat, couriers[0].lng], 14);
    } else if (couriers.length > 1) {
      map.fitBounds(latLngBounds(couriers.map((courier) => [courier.lat, courier.lng])), { padding: [32, 32], maxZoom: 14 });
    }
  }, [couriers, map]);
  return null;
}

export default function FleetMap({ couriers }: { couriers: FleetMapCourier[] }) {
  return (
    <div className="overflow-hidden rounded-2xl border border-[#CCCBD0] bg-white">
      <MapContainer center={[5.15, 46.2]} zoom={6} scrollWheelZoom className="h-[420px] w-full">
        <TileLayer
          attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors'
          url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
        />
        <FitCourierBounds couriers={couriers} />
        {couriers.map((courier) => (
          <Marker key={courier.id} position={[courier.lat, courier.lng]} icon={courierIcon} title={courier.name} alt={courier.name}>
            <Popup>
              <strong>{courier.name}</strong><br />
              {courier.vehicleClass} · {courier.tier}<br />
              {courier.lat.toFixed(5)}, {courier.lng.toFixed(5)}
            </Popup>
          </Marker>
        ))}
      </MapContainer>
    </div>
  );
}
