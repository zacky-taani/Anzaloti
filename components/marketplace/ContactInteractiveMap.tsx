"use client";

import { useEffect, useRef, useState } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import L from "leaflet";
import "leaflet/dist/leaflet.css";
import { ArrowRight, Globe, MapPin, Plus, Minus } from "lucide-react";
import { CONTACT_LOCATIONS, ContactLocation } from "@/lib/contact-locations";
import { setLeafletPopupCloseIcon } from "@/components/ui/leaflet-icons";

export { CONTACT_LOCATIONS, type ContactLocation };

export default function ContactInteractiveMap({
  selectedLocation,
  onResetLocation,
}: {
  selectedLocation: ContactLocation | null;
  onResetLocation?: () => void;
}) {
  const mapContainerRef = useRef<HTMLDivElement | null>(null);
  const mapInstanceRef = useRef<L.Map | null>(null);
  const markersRef = useRef<{ [key: string]: L.Marker }>({});
  const tileLayerRef = useRef<L.TileLayer | null>(null);
  const [isDark, setIsDark] = useState(false);

  // Initialize and clean up Leaflet map instance
  useEffect(() => {
    if (!mapContainerRef.current) return;

    // Check dark mode
    const checkDark = () => document.documentElement.classList.contains("dark");
    const darkNow = checkDark();
    setIsDark(darkNow);

    const tileUrl = "https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png";

    // Create Map
    const map = L.map(mapContainerRef.current, {
      center: [5.0, 46.0],
      zoom: 6,
      zoomControl: false,
      scrollWheelZoom: true,
      attributionControl: false,
    });
    mapInstanceRef.current = map;
    map.on("popupopen", setLeafletPopupCloseIcon);

    // Add Tile Layer
    const tileLayer = L.tileLayer(tileUrl, {
      maxZoom: 19,
      attribution: '&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors',
    }).addTo(map);
    tileLayerRef.current = tileLayer;

    // Custom Brand Blue Marker Icon
    const brandIcon = L.divIcon({
      className: "custom-leaflet-marker",
      html: `
        <div style="position: relative; width: 34px; height: 34px; display: flex; align-items: center; justify-content: center; cursor: pointer;">
          <span style="position: absolute; inset: -4px; border-radius: 9999px; background: rgba(3, 4, 94, 0.3); animation: ping 1.5s cubic-bezier(0, 0, 0.2, 1) infinite;"></span>
          <div style="position: relative; width: 32px; height: 32px; border-radius: 9999px; background: #03045E; border: 2.5px solid #FFFFFF; box-shadow: 0 4px 14px rgba(3, 4, 94, 0.5); display: flex; align-items: center; justify-content: center; color: white;">
            ${renderToStaticMarkup(<MapPin size={16} aria-hidden="true" />)}
          </div>
        </div>
      `,
      iconSize: [34, 34],
      iconAnchor: [17, 34],
      popupAnchor: [0, -34],
    });

    // Add Markers with rich Popups
    CONTACT_LOCATIONS.forEach((loc) => {
      const popupHtml = `
        <div style="font-family: inherit; padding: 4px 2px; min-width: 210px; max-width: 260px;">
          <div style="display: flex; align-items: center; gap: 6px; margin-bottom: 6px;">
            <span style="padding: 2px 8px; border-radius: 9999px; font-size: 10px; font-weight: 900; text-transform: uppercase; letter-spacing: 0.05em; background: #EFF4FF; color: #03045E;">
              ${loc.tag}
            </span>
            <span style="font-size: 11px; font-weight: 700; color: #171717;">
              Anzaloti Verified Hub
            </span>
          </div>
          <h4 style="font-weight: 800; font-size: 13px; color: #171717; margin: 0 0 4px 0; line-height: 1.25;">
            ${loc.name}
          </h4>
          <p style="font-size: 11px; color: #6B7280; line-height: 1.4; margin: 0 0 8px 0;">
            ${loc.address}
          </p>
          <div style="font-size: 11px; color: #171717; border-top: 1px solid #E5E7EB; padding-top: 6px; margin-bottom: 6px;">
            <div style="margin-bottom: 3px;"><strong>Phone:</strong> ${loc.phone}</div>
            <div><strong>Email:</strong> ${loc.email}</div>
          </div>
          <div style="border-top: 1px solid #E5E7EB; padding-top: 6px;">
            <a href="https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(
              loc.address
            )}" target="_blank" rel="noopener noreferrer" style="color: #03045E; font-weight: 700; font-size: 11px; text-decoration: none; display: inline-flex; align-items: center; gap: 4px;">
              Open in Google Maps ${renderToStaticMarkup(<ArrowRight size={16} aria-hidden="true" />)}
            </a>
          </div>
        </div>
      `;

      const marker = L.marker([loc.lat, loc.lng], { icon: brandIcon, title: loc.name, alt: loc.name })
        .addTo(map)
        .bindPopup(popupHtml, { maxWidth: 280, minWidth: 200, className: "anzaloti-map-popup" });

      markersRef.current[loc.id] = marker;
    });

    // Dark mode observer
    const observer = new MutationObserver(() => {
      setIsDark(checkDark());
    });
    observer.observe(document.documentElement, {
      attributes: true,
      attributeFilter: ["class"],
    });

    return () => {
      observer.disconnect();
      map.remove();
      mapInstanceRef.current = null;
      tileLayerRef.current = null;
      markersRef.current = {};
    };
  }, []);

  // Handle selected location focus
  useEffect(() => {
    if (!mapInstanceRef.current) return;

    if (selectedLocation) {
      mapInstanceRef.current.flyTo(
        [selectedLocation.lat, selectedLocation.lng],
        13,
        {
          duration: 1.4,
          easeLinearity: 0.25,
        }
      );
      const marker = markersRef.current[selectedLocation.id];
      if (marker) {
        setTimeout(() => {
          marker.openPopup();
        }, 800);
      }
    }
  }, [selectedLocation]);

  const handleZoomIn = () => {
    mapInstanceRef.current?.zoomIn();
  };

  const handleZoomOut = () => {
    mapInstanceRef.current?.zoomOut();
  };

  const handleReset = () => {
    mapInstanceRef.current?.flyTo([4.8, 45.5], 5.5, { duration: 1.2 });
    if (onResetLocation) onResetLocation();
  };

  return (
    <div className="relative w-full h-80 sm:h-96 md:h-[440px] rounded-3xl overflow-hidden border border-[#ECECEC] dark:border-[#2C2C2E] shadow-sm z-0">
      <div ref={mapContainerRef} className="w-full h-full z-0 font-sans" />

      {/* Custom Clean Zoom Controls (Top Left) */}
      <div className="absolute top-4 left-4 flex flex-col bg-white dark:bg-[#1A1A1A] border border-[#CCCBD0] dark:border-[#2C2C2E] rounded-xl shadow-md overflow-hidden z-[400]">
        <button
          type="button"
          onClick={handleZoomIn}
          aria-label="Zoom in"
          className="w-8 h-8 flex items-center justify-center hover:bg-[#F4F5F7] dark:hover:bg-[#2C2C2E] border-b border-[#CCCBD0] dark:border-[#2C2C2E] text-[#171717] dark:text-white transition"
        >
          <Plus aria-hidden="true" className="w-[16px] h-[16px]" />
        </button>
        <button
          type="button"
          onClick={handleZoomOut}
          aria-label="Zoom out"
          className="w-8 h-8 flex items-center justify-center hover:bg-[#F4F5F7] dark:hover:bg-[#2C2C2E] text-[#171717] dark:text-white transition"
        >
          <Minus aria-hidden="true" className="w-[16px] h-[16px]" />
        </button>
      </div>

      {/* Regional Reset Overview Button (Top Right) */}
      <div className="absolute top-4 right-4 z-[400]">
        <button
          type="button"
          onClick={handleReset}
          className="px-3.5 py-2 bg-white/95 dark:bg-[#1A1A1A]/95 text-[#171717] dark:text-white border border-[#CCCBD0] dark:border-[#2C2C2E] rounded-xl text-xs font-bold shadow-md hover:bg-white dark:hover:bg-[#252525] transition flex items-center gap-1.5 backdrop-blur-xs active:scale-95"
        >
          <Globe aria-hidden="true" className="w-[16px] h-[16px] text-[var(--icon-primary)]" />
          <span>Regional Overview</span>
        </button>
      </div>

      {/* Map Attribution (Bottom Right) */}
      <div className="absolute bottom-2.5 right-3 bg-white/90 dark:bg-[#1A1A1A]/90 backdrop-blur-xs px-2.5 py-1 rounded text-[10px] text-[#6B7280] dark:text-[#A0A0A0] border border-[#CCCBD0]/40 z-[400] pointer-events-none">
        <span>© OpenStreetMap contributors, © CARTO</span>
      </div>
    </div>
  );
}
