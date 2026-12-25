
import { useState } from "react";

import {
  APIProvider,
  Map,
  AdvancedMarker,
  Pin,
  Polyline
} from "@vis.gl/react-google-maps";

import "./GoogleMapView.css";

function formatDuration(minutes) {
  const hours = Math.floor(minutes / 60);
  const remainingMinutes = minutes % 60;

  if (hours === 0) {
    return `${remainingMinutes} min`;
  }

  if (remainingMinutes === 0) {
    return `${hours} hours`;
  }

  return `${hours}h ${remainingMinutes}m`;
}

function GoogleMapView({ trails = [], onTrailSelect }) {
  const apiKey = import.meta.env.VITE_GOOGLE_MAPS_API_KEY;

  const [selectedTrail, setSelectedTrail] = useState(null);

  if (!apiKey) {
    return <p>Google Maps API key is missing.</p>;
  }

  const validTrails = trails.filter(
    (trail) =>
      trail.latitude !== null &&
      trail.longitude !== null &&
      trail.latitude !== "" &&
      trail.longitude !== "" &&
      Number.isFinite(Number(trail.latitude)) &&
      Number.isFinite(Number(trail.longitude))
  );

  // Prepare GPS route points for each trail
  const trailsWithRoutes = trails
    .map((trail) => ({
      ...trail,
      routePath: Array.isArray(trail.route_points)
        ? trail.route_points
            .filter(
              (point) =>
                Number.isFinite(Number(point.latitude)) &&
                Number.isFinite(Number(point.longitude))
            )
            .map((point) => ({
              lat: Number(point.latitude),
              lng: Number(point.longitude)
            }))
        : []
    }))
    .filter((trail) => trail.routePath.length > 1);

  const routeColors = [
    "#E69A54",
    "#244D3A",
    "#4285F4",
    "#9C5B9A",
    "#D9534F"
  ];

  // Handle marker selection
  const handleMarkerClick = (trail) => {
    setSelectedTrail(trail);

    // Send selected trail to Explore
    if (typeof onTrailSelect === "function") {
      onTrailSelect(trail);
    }
  };

  return (
    <div className="google-map-wrapper">
      <APIProvider apiKey={apiKey}>
        <Map
          defaultCenter={{ lat: 31.24, lng: 36.51 }}
          defaultZoom={7}
          mapId="DEMO_MAP_ID"
          className="google-map"
        >
          {/* Draw actual hiking routes */}
          {trailsWithRoutes.map((trail, index) => (
            <Polyline
              key={`route-${trail.trail_id}`}
              path={trail.routePath}
              strokeColor={
                routeColors[index % routeColors.length]
              }
              strokeOpacity={0.85}
              strokeWeight={4}
            />
          ))}

          {/* Trail starting-point markers */}
          {validTrails.map((trail) => (
            <AdvancedMarker
              key={trail.trail_id}
              position={{
                lat: Number(trail.latitude),
                lng: Number(trail.longitude)
              }}
              title={trail.trail_name}
              onClick={() => handleMarkerClick(trail)}
            >
              <Pin
                background="#244D3A"
                borderColor="#FFFFFF"
                glyphColor="#FFFFFF"
              />
            </AdvancedMarker>
          ))}
        </Map>

        {/* Selected trail information card */}
        {selectedTrail && (
          <div className="google-trail-card">
            <button
              className="google-card-close"
              onClick={() => setSelectedTrail(null)}
              aria-label="Close trail card"
            >
              ×
            </button>

            {selectedTrail.image_url && (
              <img
                className="google-card-image"
                src={selectedTrail.image_url}
                alt={selectedTrail.trail_name}
              />
            )}

            <div className="google-card-content">
              <span className="google-card-difficulty">
                {selectedTrail.difficulty || "Not specified"}
              </span>

              <h2>{selectedTrail.trail_name}</h2>

              <p className="google-card-location">
                {selectedTrail.location}
              </p>

              <p className="google-card-description">
                {selectedTrail.description}
              </p>

              <div className="google-card-metrics">
                {selectedTrail.distance_km != null && (
                  <div className="google-card-metric">
                    <span>Distance</span>
                    <strong>
                      {selectedTrail.distance_km} km
                    </strong>
                 
                  </div>
                  
                )}

                {(selectedTrail.duration_text ||
                  selectedTrail.duration_minutes != null) && (
                  <div className="google-card-metric">
                    <span>Duration</span>
                    <strong>
                      {selectedTrail.duration_text ||
                        formatDuration(
                          Number(selectedTrail.duration_minutes)
                        )}
                    </strong>
                  </div>
                )}

                {selectedTrail.elevation_gain_m != null && (
                  <div className="google-card-metric">
                    <span>Elevation Gain</span>
                    <strong>
                      {selectedTrail.elevation_gain_m} m
                    </strong>
                  </div>
                )}   <button className="view-details-btn">
  <span>View details</span>
  <span className="arrow">→</span>
</button>
              </div>
            </div>
          </div>
        )}
      </APIProvider>
    </div>
  );
}

export default GoogleMapView;
