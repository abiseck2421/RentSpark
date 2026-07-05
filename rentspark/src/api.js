const BASE_URL = import.meta.env.VITE_API_BASE_URL;

async function handleResponse(response) {
  const body = await response.json();
  if (!body.success) {
    throw new Error(body.error || `Request failed with status ${response.status}`);
  }
  return body.data;
}

export const getProperties = async (filters = {}) => {
  const params = new URLSearchParams();

  if (filters.type) params.append("type", filters.type);
  if (filters.maxPrice) params.append("maxPrice", filters.maxPrice);
  if (filters.available) params.append("available", "true");
  if (filters.limit) params.append("limit", filters.limit);

  const queryString = params.toString();
  const url = queryString ? `${BASE_URL}/properties?${queryString}` : `${BASE_URL}/properties`;

  const response = await fetch(url);
  return handleResponse(response);
};

export const getPropertyById = async (id) => {
  const response = await fetch(`${BASE_URL}/properties/${id}`);
  return handleResponse(response);
};

export const getAmenities = async () => {
  const response = await fetch(`${BASE_URL}/amenities`);
  return handleResponse(response);
};

export const createProperty = async (propertyData) => {
  const response = await fetch(`${BASE_URL}/properties`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(propertyData),
  });
  return handleResponse(response);
};

export const bookProperty = async (id) => {
  try {
    const res = await fetch(`${BASE_URL}/bookings/${id}`, {
      method: "POST",
    });
    
    return await handleResponse(res);
  } catch (err) {
    console.error("Booking error:", err);
    return null;
  }
};