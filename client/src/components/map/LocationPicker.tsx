import { useEffect, useState } from "react";
import { Button, Form, InputGroup, ListGroup, Spinner } from "react-bootstrap";
import { MapContainer, Marker, TileLayer, useMap, useMapEvents } from "react-leaflet";
import type { MapLocation } from "../../types";
import { DEFAULT_CENTER, TILE_ATTRIBUTION, TILE_URL, pinIcon, searchPlaces } from "./mapUtils";
import type { PlaceResult } from "./mapUtils";

interface Props {
  value: MapLocation | null;
  onChange: (location: MapLocation | null) => void;
  // Called with a place's short name when the host picks a search result
  onPlaceName?: (name: string) => void;
  color: string;
}

// Lets the host click anywhere on the map to drop the pin.
function ClickToPlace({ onPick }: { onPick: (loc: MapLocation) => void }) {
  useMapEvents({
    click: (e) => onPick({ lat: e.latlng.lat, lng: e.latlng.lng }),
  });
  return null;
}

// Moves the map to the pin whenever it changes (e.g. after a search).
function FlyToPin({ value }: { value: MapLocation | null }) {
  const map = useMap();
  useEffect(() => {
    if (value) map.flyTo([value.lat, value.lng], Math.max(map.getZoom(), 15), { duration: 0.8 });
  }, [map, value]);
  return null;
}

// Map in the editor: search for the venue or click on the map, drag the pin to adjust.
export function LocationPicker({ value, onChange, onPlaceName, color }: Props) {
  const [query, setQuery] = useState("");
  const [results, setResults] = useState<PlaceResult[]>([]);
  const [searching, setSearching] = useState(false);
  const [searchError, setSearchError] = useState("");

  const handleSearch = async () => {
    if (!query.trim()) return;
    setSearching(true);
    setSearchError("");
    try {
      const found = await searchPlaces(query.trim());
      setResults(found);
      if (found.length === 0) setSearchError("No places found. Try another name, or click on the map.");
    } catch (err) {
      setSearchError((err as Error).message);
    } finally {
      setSearching(false);
    }
  };

  const pickResult = (place: PlaceResult) => {
    onChange({ lat: place.lat, lng: place.lng });
    onPlaceName?.(place.name.split(",").slice(0, 2).join(",").trim());
    setResults([]);
  };

  return (
    <div>
      <InputGroup className="mb-2">
        <Form.Control
          value={query}
          placeholder="Search for the venue, e.g. Cairo Marriott"
          onChange={(e) => setQuery(e.target.value)}
          onKeyDown={(e) => {
            if (e.key === "Enter") {
              e.preventDefault(); // don't submit the whole editor form
              handleSearch();
            }
          }}
          aria-label="Search for a place"
        />
        <Button variant="outline-secondary" onClick={handleSearch} disabled={searching}>
          {searching ? <Spinner animation="border" size="sm" /> : "Search"}
        </Button>
      </InputGroup>

      {searchError && <p className="small text-danger mb-2">{searchError}</p>}
      {results.length > 0 && (
        <ListGroup className="mb-2 map-results">
          {results.map((r) => (
            <ListGroup.Item key={`${r.lat},${r.lng}`} action onClick={() => pickResult(r)} className="small">
              📍 {r.name}
            </ListGroup.Item>
          ))}
        </ListGroup>
      )}

      <div className="map-box">
        <MapContainer
          center={value ? [value.lat, value.lng] : DEFAULT_CENTER}
          zoom={value ? 15 : 11}
          scrollWheelZoom
        >
          <TileLayer url={TILE_URL} attribution={TILE_ATTRIBUTION} />
          <ClickToPlace onPick={onChange} />
          <FlyToPin value={value} />
          {value && (
            <Marker
              position={[value.lat, value.lng]}
              icon={pinIcon(color)}
              draggable
              eventHandlers={{
                dragend: (e) => {
                  const p = e.target.getLatLng();
                  onChange({ lat: p.lat, lng: p.lng });
                },
              }}
            />
          )}
        </MapContainer>
      </div>

      <div className="d-flex justify-content-between align-items-center mt-1">
        <Form.Text className="text-muted">
          {value ? "Drag the pin to adjust it." : "Click on the map to drop a pin (optional)."}
        </Form.Text>
        {value && (
          <Button variant="link" size="sm" className="px-0" onClick={() => onChange(null)}>
            Remove pin
          </Button>
        )}
      </div>
    </div>
  );
}
