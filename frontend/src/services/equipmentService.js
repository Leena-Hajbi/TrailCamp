
const API_URL = "http://localhost:5000/api/equipment";

// Get all available equipment
export const getAllEquipment = async () => {
  const response = await fetch(API_URL);
  const data = await response.json();

  if (!response.ok) {
    throw new Error(data.message || "Failed to load equipment.");
  }

  return data.equipment;
};


// Get equipment details
export const getEquipmentById = async (id) => {
  const response = await fetch(`${API_URL}/${id}`);
  const data = await response.json();

  if (!response.ok) {
    throw new Error(data.message || "Failed to load equipment details.");
  }

  return data.equipment;
};


// Get my listings
export const getMyEquipment = async (token) => {
  const response = await fetch(`${API_URL}/my-listings`, {
    headers: {
      Authorization: `Bearer ${token}`
    }
  });

  const data = await response.json();

  if (!response.ok) {
    throw new Error(data.message || "Failed to load your listings.");
  }

  return data.equipment;
};


// Add equipment
export const addEquipment = async (equipment, token) => {
  const formData = new FormData();

  formData.append("equipment_name", equipment.equipment_name);
  formData.append("description", equipment.description || "");
  formData.append("category", equipment.category);
  formData.append("condition", equipment.condition);
  formData.append("price", String(equipment.price));
  formData.append("location", equipment.location || "");

  (equipment.images || []).forEach((image) => {
    formData.append("images", image);
  });

  const response = await fetch(API_URL, {
    method: "POST",
    headers: {
      Authorization: `Bearer ${token}`,
    },
    body: formData,
  });

  const data = await response.json();

  if (!response.ok) {
    throw new Error(data.message || "Failed to add equipment.");
  }

  return data;
};


// Update equipment

// Update equipment
export const updateEquipment = async (id, equipment, token) => {
  const formData = new FormData();

  formData.append("equipment_name", equipment.equipment_name);
  formData.append("description", equipment.description || "");
  formData.append("category", equipment.category);
  formData.append("condition", equipment.condition);
  formData.append("price", String(equipment.price));
  formData.append("location", equipment.location || "");

  // Existing images that should remain.
  formData.append(
    "keptImages",
    JSON.stringify(equipment.keptImages || [])
  );

  // Newly selected images.
  (equipment.images || []).forEach((image) => {
    formData.append("images", image);
  });

  const response = await fetch(`${API_URL}/${id}`, {
    method: "PUT",
    headers: {
      Authorization: `Bearer ${token}`,
    },
    body: formData,
  });

  const data = await response.json();

  if (!response.ok) {
    throw new Error(data.message || "Failed to update equipment.");
  }

  return data;
};



// Delete equipment
export const deleteEquipment = async (id, token) => {
  const response = await fetch(`${API_URL}/${id}`, {
    method: "DELETE",
    headers: {
      Authorization: `Bearer ${token}`
    }
  });

  const data = await response.json();

  if (!response.ok) {
    throw new Error(data.message || "Failed to delete equipment.");
  }

  return data;
};
export const buyEquipment = async (id, token) => {
  const response = await fetch(`${API_URL}/${id}/buy`, {
    method: "POST",
    headers: {
      Authorization: `Bearer ${token}`,
    },
  });

  const data = await response.json();

  if (!response.ok) {
    throw new Error(data.message || "Unable to complete the purchase.");
  }

  return data;
};

export const getMyPurchases = async (token) => {
  const response = await fetch(`${API_URL}/my-purchases`, {
    method: "GET",
    headers: {
      Authorization: `Bearer ${token}`,
    },
  });

  const data = await response.json();

  if (!response.ok) {
    throw new Error(data.message || "Unable to retrieve your purchases.");
  }

  return data;
};
