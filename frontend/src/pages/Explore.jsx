import Navbar from "../components/Navbar";
import { useEffect, useMemo, useState } from "react";
import { useSearchParams } from "react-router-dom";

import { getAllTrails } from "../services/trailsService";
import GoogleMapView from "../components/GoogleMapView";
import "./Explore.css";

// Convert WMO weather codes into readable descriptions
const getWeatherDescription = (code) => {
  const descriptions = {
    0: "Clear sky",
    1: "Mainly clear",
    2: "Partly cloudy",
    3: "Overcast",
    45: "Fog",
    48: "Depositing rime fog",
    51: "Light drizzle",
    53: "Moderate drizzle",
    55: "Dense drizzle",
    56: "Freezing drizzle",
    57: "Dense freezing drizzle",
    61: "Slight rain",
    63: "Moderate rain",
    65: "Heavy rain",
    66: "Freezing rain",
    67: "Heavy freezing rain",
    71: "Slight snow",
    73: "Moderate snow",
    75: "Heavy snow",
    77: "Snow grains",
    80: "Slight rain showers",
    81: "Moderate rain showers",
    82: "Violent rain showers",
    85: "Slight snow showers",
    86: "Heavy snow showers",
    95: "Thunderstorm",
    96: "Thunderstorm with hail",
    99: "Thunderstorm with heavy hail",
  };

  return descriptions[code] || "Weather information unavailable";
};

function Explore() {
  const [searchParams] = useSearchParams();

  // Trails states
  const [trails, setTrails] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  // Filter states
  const [selectedActivity, setSelectedActivity] = useState("All");
  const [tripDate, setTripDate] = useState("");
  const [difficulty, setDifficulty] = useState("All");
  const [location, setLocation] = useState("All");

  // Selected marker weather location
  const [selectedWeatherLocation, setSelectedWeatherLocation] =
    useState(null);

  // Weather states
  const [weather, setWeather] = useState(null);
  const [weatherLoading, setWeatherLoading] = useState(false);
  const [weatherError, setWeatherError] = useState("");

  // Read search criteria from Homepage URL
  useEffect(() => {
    const destination = searchParams.get("destination") || "";
    const activity = searchParams.get("activity") || "All";
    const date = searchParams.get("date") || "";

    // Homepage destination becomes the Location filter
    setLocation(destination || "All");

    setSelectedActivity(activity);
    setTripDate(date);

    setDifficulty("All");

    // Clear previously selected marker
    setSelectedWeatherLocation(null);
  }, [searchParams]);

  // Fetch all trails
  useEffect(() => {
    const fetchTrails = async () => {
      try {
        setLoading(true);
        setError("");

        const data = await getAllTrails();

        console.log("TRAIL DATA:", data);

        setTrails(Array.isArray(data) ? data : []);
      } catch (err) {
        console.error("Failed to retrieve trails:", err);
        setError(err.message || "Unable to retrieve trails.");
      } finally {
        setLoading(false);
      }
    };

    fetchTrails();
  }, []);

  // Handle marker selection from Google Map
  const handleMarkerSelect = (trail) => {
    const latitude = Number(trail.latitude);
    const longitude = Number(trail.longitude);

    if (
      !Number.isFinite(latitude) ||
      !Number.isFinite(longitude)
    ) {
      setWeatherError(
        "Weather coordinates are not available for this trail."
      );
      return;
    }

    setSelectedWeatherLocation({
      name: trail.location || trail.trail_name,
      latitude,
      longitude,
    });
  };

  // Fetch weather for selected location or selected map marker
  useEffect(() => {
    if (!tripDate) {
      setWeather(null);
      setWeatherError("");
      setWeatherLoading(false);
      return;
    }

    if (loading) return;

    // If there is no selected marker and no location, do not fetch weather
    if (!selectedWeatherLocation && location === "All") {
      setWeather(null);
      setWeatherError("");
      setWeatherLoading(false);
      return;
    }

    let cancelled = false;

    const fetchWeather = async () => {
      try {
        setWeatherLoading(true);
        setWeatherError("");
        setWeather(null);

        // Validate selected date
        const today = new Date();

        const todayUTC = Date.UTC(
          today.getFullYear(),
          today.getMonth(),
          today.getDate()
        );

        const selectedDate = new Date(`${tripDate}T00:00:00Z`);

        if (Number.isNaN(selectedDate.getTime())) {
          throw new Error("Please select a valid trip date.");
        }

        const selectedUTC = Date.UTC(
          selectedDate.getUTCFullYear(),
          selectedDate.getUTCMonth(),
          selectedDate.getUTCDate()
        );

        const daysDifference = Math.round(
          (selectedUTC - todayUTC) / (1000 * 60 * 60 * 24)
        );

        if (daysDifference < 0) {
          throw new Error("Please select today or a future date.");
        }

        if (daysDifference > 15) {
          throw new Error(
            "Weather forecasts are available only for the next 16 days."
          );
        }

        let latitude;
        let longitude;
        let weatherLocationName;

        // Priority 1: Use the coordinates of the selected map marker
        if (selectedWeatherLocation) {
          latitude = selectedWeatherLocation.latitude;
          longitude = selectedWeatherLocation.longitude;
          weatherLocationName = selectedWeatherLocation.name;
        } else {
          // Priority 2: Use the selected Location filter
          const normalizeLocation = (value) =>
            value
              .trim()
              .toLowerCase()
              .replace(/,\s*jordan$/i, "");

          const selectedLocation = normalizeLocation(location);

          const matchingTrails = trails.filter((trail) => {
            return (
              trail.location &&
              normalizeLocation(trail.location) === selectedLocation &&
              Number.isFinite(Number(trail.latitude)) &&
              Number.isFinite(Number(trail.longitude))
            );
          });

          if (matchingTrails.length === 0) {
            throw new Error(
              "Weather coordinates are not available for this destination."
            );
          }

          // Calculate representative coordinates for the destination
          latitude =
            matchingTrails.reduce(
              (sum, trail) => sum + Number(trail.latitude),
              0
            ) / matchingTrails.length;

          longitude =
            matchingTrails.reduce(
              (sum, trail) => sum + Number(trail.longitude),
              0
            ) / matchingTrails.length;

          weatherLocationName = matchingTrails[0].location;
        }

        // Open-Meteo Forecast API
        const weatherParams = new URLSearchParams({
          latitude: String(latitude),
          longitude: String(longitude),
          daily:
            "weather_code,temperature_2m_max,temperature_2m_min,precipitation_probability_max,wind_speed_10m_max",
          start_date: tripDate,
          end_date: tripDate,
          timezone: "auto",
        });

        const weatherResponse = await fetch(
          `https://api.open-meteo.com/v1/forecast?${weatherParams.toString()}`
        );

        if (!weatherResponse.ok) {
          throw new Error("Unable to retrieve the weather forecast.");
        }

        const weatherData = await weatherResponse.json();
        const daily = weatherData.daily;

        if (!daily?.time?.length) {
          throw new Error(
            "No weather forecast is available for this date."
          );
        }

        if (!cancelled) {
          setWeather({
            location: weatherLocationName,
            date: daily.time[0],
            code: daily.weather_code?.[0],
            maxTemp: daily.temperature_2m_max?.[0],
            minTemp: daily.temperature_2m_min?.[0],
            rainProbability:
              daily.precipitation_probability_max?.[0],
            windSpeed: daily.wind_speed_10m_max?.[0],
          });
        }
      } catch (err) {
        if (!cancelled) {
          setWeatherError(err.message);
        }
      } finally {
        if (!cancelled) {
          setWeatherLoading(false);
        }
      }
    };

    fetchWeather();

    return () => {
      cancelled = true;
    };
  }, [
    location,
    tripDate,
    trails,
    loading,
    selectedWeatherLocation,
  ]);

  // Get available locations from database
  const locations = useMemo(
    () =>
      [...new Set(
        trails
          .map((trail) => trail.location)
          .filter(Boolean)
      )].sort((a, b) => a.localeCompare(b)),
    [trails]
  );

  // Filter trails
  const filteredTrails = useMemo(() => {
    return trails.filter((trail) => {
      const matchesDifficulty =
        difficulty === "All" ||
        trail.difficulty === difficulty;

      const matchesLocation =
        location === "All" ||
        trail.location === location;

      const trailActivities = Array.isArray(trail.activities)
        ? trail.activities
        : [];

      const matchesActivity =
        selectedActivity === "All" ||
        trailActivities.some(
          (activity) =>
            activity.toLowerCase() ===
            selectedActivity.toLowerCase()
        );

      return (
        matchesDifficulty &&
        matchesLocation &&
        matchesActivity
      );
    });
  }, [
    trails,
    difficulty,
    location,
    selectedActivity,
  ]);

  // Handle manual Location change
  const handleLocationChange = (event) => {
    setLocation(event.target.value);

    // Remove marker selection and return weather to selected location
    setSelectedWeatherLocation(null);
  };

  // Reset all filters
  const resetFilters = () => {
    setSelectedActivity("All");
    setTripDate("");
    setDifficulty("All");
    setLocation("All");

    setSelectedWeatherLocation(null);

    setWeather(null);
    setWeatherError("");
    setWeatherLoading(false);
  };

  if (loading) {
    return (
      <div className="explore-status">
        Loading trails...
      </div>
    );
  }

  if (error) {
    return (
          
        
      <div className="explore-status">
        {error}
      </div>
    );
  }

  return (
   <div className="explore-page">
         <Navbar />
    <main className="explore-layout">
      <aside className="explore-sidebar">

        {/* Heading */}
        <div className="sidebar-heading">
          <span className="explore-eyebrow">
            DISCOVER JORDAN
          </span>

          <h1>Explore Trails</h1>

          <p>
            Find your next outdoor adventure across Jordan.
          </p>
        </div>

        {/* Trip Weather */}
        {(tripDate || weatherLoading || weatherError || weather) && (
          <div className="weather-card">
            <h3>Trip Weather</h3>

            {weatherLoading && (
              <p>Loading weather forecast...</p>
            )}

            {weatherError && (
              <p className="weather-error">
                {weatherError}
              </p>
            )}

            {weather && (
              <>
                <p>{weather.location}</p>

                <p>{weather.date}</p>

                <h2>
                  {weather.maxTemp ?? "N/A"}°C /
                  {" "}
                  {weather.minTemp ?? "N/A"}°C
                </h2>

                <p>
                  {getWeatherDescription(weather.code)}
                </p>

                <p>
                  Rain probability:{" "}
                  {weather.rainProbability ?? "N/A"}%
                </p>

                <p>
                  Max wind speed:{" "}
                  {weather.windSpeed ?? "N/A"} km/h
                </p>
              </>
            )}
          </div>
        )}

        {/* Adventure Type Filter */}
        <div className="explore-filter">
          <label htmlFor="activity-filter">
            Adventure Type
          </label>

          <select
            id="activity-filter"
            value={selectedActivity}
            onChange={(event) =>
              setSelectedActivity(event.target.value)
            }
          >
            <option value="All">All activities</option>
            <option value="Hiking">Hiking</option>
            <option value="Camping">Camping</option>
            <option value="Nature Exploration">
              Nature Exploration
            </option>
            <option value="Cultural Tourism">
              Cultural Tourism
            </option>
          </select>
        </div>

        {/* Difficulty Filter */}
        <div className="explore-filter">
          <label htmlFor="difficulty-filter">
            Difficulty
          </label>

          <select
            id="difficulty-filter"
            value={difficulty}
            onChange={(event) =>
              setDifficulty(event.target.value)
            }
          >
            <option value="All">All</option>
            <option value="Beginner">Beginner</option>
            <option value="Intermediate">Intermediate</option>
            <option value="Moderate">Moderate</option>
            <option value="Difficult">Difficult</option>
          </select>
        </div>

        {/* Location Filter */}
        <div className="explore-filter">
          <label htmlFor="location-filter">
            Location
          </label>

          <select
            id="location-filter"
            value={location}
            onChange={handleLocationChange}
          >
            <option value="All">All locations</option>

            {locations.map((item) => (
              <option key={item} value={item}>
                {item}
              </option>
            ))}
          </select>
        </div>
{/* Trip Date Filter */}
<div className="explore-filter">
  <label htmlFor="trip-date">
    Trip Date
  </label>

  <input
    id="trip-date"
    type="date"
    value={tripDate}
    min={new Date().toLocaleDateString("en-CA")}
    max={new Date(
      Date.now() + 15 * 24 * 60 * 60 * 1000
    ).toLocaleDateString("en-CA")}
    onChange={(event) => setTripDate(event.target.value)}
  />
</div>
        {/* Results */}
        <div className="explore-results">
          <div>
            <span className="results-label">
              TRAILS FOUND
            </span>

            <strong>{filteredTrails.length}</strong>
          </div>

          <button
            type="button"
            onClick={resetFilters}
          >
            Reset filters
          </button>
        </div>

        {filteredTrails.length === 0 && (
          <p className="no-trails-message">
            No trails match your filters. Try changing your filters.
          </p>
        )}
      </aside>

      {/* Google Map */}
      <section className="explore-map-section">
        <div className="map-top-label">
          <span>Explore Jordan</span>

          <span>
            {filteredTrails.length} trails on map
          </span>
        </div>

        <GoogleMapView
          trails={filteredTrails}
          onTrailSelect={handleMarkerSelect}
        />
      </section>
    </main>
    </div>
  );
}
export default Explore;
