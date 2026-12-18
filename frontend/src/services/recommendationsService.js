
const API_URL = "http://localhost:5000/api/recommendations";

// Get recommended trails based on selected activities
export const getRecommendedTrails = async (token, activities = []) => {
  const query = activities.length
    ? `?activities=${encodeURIComponent(activities.join(","))}`
    : "";

  const response = await fetch(`${API_URL}${query}`, {
    method: "GET",
    headers: {
      Authorization: `Bearer ${token}`,
    },
  });

  const data = await response.json();

  if (!response.ok) {
    throw new Error(
      data.message || "Failed to retrieve recommended trails."
    );
  }

  return data;
};
