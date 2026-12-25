
const API_URL = "http://localhost:5000/api/trails";

export const getAllTrails = async () => {
  const response = await fetch(API_URL);
  const data = await response.json();

  if (!response.ok || !data.success) {
    throw new Error(data.message || "Unable to retrieve trails.");
  }

  return data.trails;
};
