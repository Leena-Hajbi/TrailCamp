
const API_URL = "http://localhost:5000/api/onboarding";

// Save onboarding information
export const completeOnboarding = async (onboardingData, token) => {
  const response = await fetch(API_URL, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      Authorization: `Bearer ${token}`,
    },
    body: JSON.stringify(onboardingData),
  });

  const data = await response.json();

  if (!response.ok) {
    throw new Error(data.message || "Failed to save onboarding information.");
  }

  return data;
};
