import { Card } from "react-bootstrap";
import { MapContainer, Marker, TileLayer } from "react-leaflet";
import type { MapLocation } from "../../types";
import { TILE_ATTRIBUTION, TILE_URL, googleDirectionsLink, googleMapsLink, pinIcon } from "./mapUtils";

interface Props {
  venue: string;
  location?: MapLocation;
  color: string;
}

// Shown to guests under the invitation: where the wedding is, plus Google Maps buttons.
export function VenueMap({ venue, location, color }: Props) {
  return (
    <Card className="form-card mt-4">
      <Card.Body className="p-4">
        <h2 className="h5 mb-1">📍 Venue</h2>
        <p className="text-muted mb-3">{venue}</p>

        {/* Only draw the map if the host dropped a pin in the editor */}
        {location && (
          <div className="map-box map-box-small mb-3">
            <MapContainer center={[location.lat, location.lng]} zoom={15} scrollWheelZoom={false}>
              <TileLayer url={TILE_URL} attribution={TILE_ATTRIBUTION} />
              <Marker position={[location.lat, location.lng]} icon={pinIcon(color)} />
            </MapContainer>
          </div>
        )}

        <div className="d-flex flex-column flex-sm-row gap-2">
          <a
            className="btn btn-outline-primary flex-fill"
            href={googleMapsLink(venue, location)}
            target="_blank"
            rel="noreferrer"
          >
            Open in Google Maps
          </a>
          {location && (
            <a className="btn btn-primary flex-fill" href={googleDirectionsLink(location)} target="_blank" rel="noreferrer">
              Get directions
            </a>
          )}
        </div>
      </Card.Body>
    </Card>
  );
}
