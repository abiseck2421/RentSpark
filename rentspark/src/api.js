const BASE_URL = import.meta.env.VITE_API_BASE_URL;

export const getProperties = async (filters = {}) => {
  const params = new URLSearchParams();

  if (filters.type) params.append("type", filters.type);
  if (filters.maxPrice) params.append("maxPrice", filters.maxPrice);
  if (filters.available) params.append("available", "true");
  if (filters.limit) params.append("limit", filters.limit);

  const queryString = params.toString();
  const url = queryString ? `${BASE_URL}/properties?${queryString}` : `${BASE_URL}/properties`;

  const response = await fetch(url);
  if (!response.ok) {
    throw new Error(`Error: ${response.status} - Failed to fetch properties`);
  }

  return await response.json();
};

export const getPropertyById = async (id) => {
  const response = await fetch(`${BASE_URL}/properties/${id}`);
  if (!response.ok) {
    throw new Error(`Error: ${response.status} - Failed to fetch property`);
  }
  return await response.json();
};

export const getAmenities = async () => {
  const response = await fetch(`${BASE_URL}/amenities`);
  if (!response.ok) {
    throw new Error(`Error: ${response.status} - Failed to fetch amenities`);
  }
  return await response.json();
};

export const createProperty = async (propertyData) => {
  const response = await fetch(`${BASE_URL}/properties`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(propertyData),
  });
  const data = await response.json();
  if (!response.ok) throw new Error(data.error || "Failed to create property");
  return data;
};

export const bookProperty = async (id) => {
  try {
    const res = await fetch(`${BASE_URL}/bookings/${id}`, {
      method: "POST",
    });
    
    const data = await res.json();

    if (!res.ok) throw new Error(data.error || "Booking failed");

    return data;
  } catch (err) {
    console.error("Booking error:", err);
    return null;
  }
};