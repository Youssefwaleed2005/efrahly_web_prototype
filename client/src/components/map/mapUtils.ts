import L from "leaflet";
import type { MapLocation } from "../../types";

// Map starts over Cairo when no pin has been chosen yet.
export const DEFAULT_CENTER: [number, number] = [30.0444, 31.2357];

// OpenStreetMap tiles: free, no API key needed.
export const TILE_URL = "https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png";
export const TILE_ATTRIBUTION =
  '&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors';

// A pin drawn with CSS (see .map-pin in index.css), colored with the design's accent.
// Using our own pin avoids Leaflet's default marker images, which break with Vite.
export function pinIcon(color: string) {
  return L.divIcon({
    className: "",
    html: `<span class="map-pin" style="background:${color}"></span>`,
    iconSize: [28, 28],
    iconAnchor: [14, 28], // the tip of the pin sits on the exact spot
  });
}

// Links that open Google Maps on the guest's phone or computer.
// With a pin we use exact coordinates; without one we search for the venue text.
export function googleMapsLink(venue: string, location?: MapLocation) {
  const query = location ? `${location.lat},${location.lng}` : venue;
  return `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(query)}`;
}

export function googleDirectionsLink(location: MapLocation) {
  return `https://www.google.com/maps/dir/?api=1&destination=${location.lat},${location.lng}`;
}

export interface PlaceResult {
  name: string;
  lat: number;
  lng: number;
}

// Searches for a place by name using OpenStreetMap's free search service (Nominatim).
export async function searchPlaces(query: string): Promise<PlaceResult[]> {
  const url =
    "https://nominatim.openstreetmap.org/search?format=json&limit=5&accept-language=en&q=" +
    encodeURIComponent(query);
  const res = await fetch(url);
  if (!res.ok) throw new Error("Place search is not available right now.");
  const data = (await res.json()) as { display_name: string; lat: string; lon: string }[];
  return data.map((p) => ({ name: p.display_name, lat: Number(p.lat), lng: Number(p.lon) }));
}
