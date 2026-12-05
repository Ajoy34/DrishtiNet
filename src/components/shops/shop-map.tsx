"use client";

import "leaflet/dist/leaflet.css";
import Link from "next/link";
import { useEffect } from "react";
import L from "leaflet";
import { MapContainer, Marker, Popup, TileLayer, useMap } from "react-leaflet";

export type PointKind = "partner" | "shop" | "hospital" | "clinic" | "doctor";
export type MapPoint = { id: string; lat: number; lng: number; title: string; subtitle?: string; href?: string; kind?: PointKind };

// Bangladesh, roughly centred.
const BD_CENTER: [number, number] = [23.7, 90.35];

/** CSS-only markers: no marker image files to load or to break under the base path. */
const pin = L.divIcon({ className: "", html: '<span class="dn-pin"></span>', iconSize: [26, 26], iconAnchor: [13, 26], popupAnchor: [0, -24] });
const kindPins: Record<PointKind, L.DivIcon> = {
  partner: pin,
  shop: L.divIcon({ className: "", html: '<span class="dn-dot dn-dot-shop"></span>', iconSize: [16, 16], iconAnchor: [8, 8], popupAnchor: [0, -8] }),
  hospital: L.divIcon({ className: "", html: '<span class="dn-dot dn-dot-hospital"></span>', iconSize: [18, 18], iconAnchor: [9, 9], popupAnchor: [0, -9] }),
  clinic: L.divIcon({ className: "", html: '<span class="dn-dot dn-dot-clinic"></span>', iconSize: [16, 16], iconAnchor: [8, 8], popupAnchor: [0, -8] }),
  doctor: L.divIcon({ className: "", html: '<span class="dn-dot dn-dot-doctor"></span>', iconSize: [16, 16], iconAnchor: [8, 8], popupAnchor: [0, -8] }),
};
const youPin = L.divIcon({ className: "", html: '<span class="dn-you"></span>', iconSize: [18, 18], iconAnchor: [9, 9] });

function FitBounds({ points, you }: { points: MapPoint[]; you: [number, number] | null }) {
  const map = useMap();
  useEffect(() => {
    const coords: [number, number][] = points.map((p) => [p.lat, p.lng]);
    if (you) coords.push(you);
    if (coords.length === 1) map.setView(coords[0], 14);
    else if (coords.length > 1) map.fitBounds(L.latLngBounds(coords), { padding: [32, 32], maxZoom: 15 });
  }, [map, points, you]);
  return null;
}

/** Leaflet + OpenStreetMap tiles (free, no billing). Loaded only in the browser. */
export default function ShopMap({
  points,
  you = null,
  label,
  className = "h-[420px]",
}: {
  points: MapPoint[];
  you?: [number, number] | null;
  label: string;
  className?: string;
}) {
  return (
    <div role="region" aria-label={label} className={`overflow-hidden rounded-xl border ${className}`}>
      <MapContainer center={BD_CENTER} zoom={7} scrollWheelZoom={false} className="size-full">
        <TileLayer
          attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors'
          url="https://tile.openstreetmap.org/{z}/{x}/{y}.png"
        />
        {points.map((p) => (
          <Marker key={p.id} position={[p.lat, p.lng]} icon={p.kind ? kindPins[p.kind] : pin} title={p.title} zIndexOffset={p.kind === "partner" || !p.kind ? 1000 : 0}>
            <Popup>
              <p className="!m-0 font-semibold">{p.href ? <Link href={p.href}>{p.title}</Link> : p.title}</p>
              {p.subtitle ? <p className="!m-0 text-xs">{p.subtitle}</p> : null}
            </Popup>
          </Marker>
        ))}
        {you ? <Marker position={you} icon={youPin} /> : null}
        <FitBounds points={points} you={you} />
      </MapContainer>
    </div>
  );
}
