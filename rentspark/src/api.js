const BASE_URL = import.meta.env.VITE_API_BASE_URL;

async function handleResponse(response) {
  let body = null;

  try {
    body = await response.json();
  } catch {
    // Non-JSON responses (proxy errors, HTML error pages) should still surface
    // a useful status rather than a JSON parse error.
  }

  if (!body || body.success !== true) {
    const error = new Error(body?.error || `Request failed with status ${response.status}`);
    error.status = response.status;
    throw error;
  }

  return body.data;
}

const buildPropertiesUrl = (filters = {}) => {
  const params = new URLSearchParams();

  if (filters.type) params.append("type", filters.type);
  if (filters.maxPrice) params.append("maxPrice", filters.maxPrice);
  if (filters.available) params.append("available", "true");
  if (filters.limit) params.append("limit", filters.limit);

  const queryString = params.toString();
  return queryString ? `${BASE_URL}/properties?${queryString}` : `${BASE_URL}/properties`;
};

/**
 * Returns `{ properties, total }` rather than a bare array.
 *
 * `properties` honours the filters; `total` is the unfiltered row count of the
 * properties table, which is what lets a caller distinguish "there are no
 * properties at all" from "the filters excluded everything". An empty
 * `properties` array on its own is ambiguous.
 */
export const getProperties = async (filters = {}) => {
  const response = await fetch(buildPropertiesUrl(filters));
  const body = await response.json();

  if (!body.success) {
    throw new Error(body.error || `Request failed with status ${response.status}`);
  }

  return {
    properties: body.data,
    // Fallback keeps this working against a server that predates `total`.
    total: typeof body.total === "number" ? body.total : body.data.length,
  };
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

/**
 * Looks up an existing account by email or phone.
 * The backend/database is the source of truth for whether an identifier exists.
 */
export const lookupUser = async (identifier, { signal } = {}) => {
  const response = await fetch(
    `${BASE_URL}/users/lookup?identifier=${encodeURIComponent(identifier)}`,
    { signal }
  );
  return handleResponse(response);
};

/**
 * Creates a user in the backend from the signup flow. The password collected by
 * the UI is intentionally not sent: dummy authentication does not store
 * passwords yet, and the server leaves password_hash NULL.
 */
export const createUser = async (userData, { signal } = {}) => {
  const response = await fetch(`${BASE_URL}/users`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(userData),
    signal,
  });
  return handleResponse(response);
};

/**
 * Asks the server for a signed, single-use upload slot. The public_id is minted
 * server-side, which is what lets the server clean up safely afterwards.
 */
export const getUploadSignature = async () => {
  const response = await fetch(`${BASE_URL}/uploads/signature`, {
    method: "POST",
  });
  return handleResponse(response);
};

/**
 * Uploads one file straight to Cloudinary.
 *
 * Deliberately not routed through handleResponse: Cloudinary's upload response
 * is not the { success, data } envelope that helper expects.
 *
 * `folder` is never sent. The signed publicId already carries the folder, and
 * Cloudinary treats `folder` as a prefix, so sending it would store the asset
 * under a doubled path. `resource_type` is likewise omitted because it is part
 * of the uploadUrl path, not a form field.
 */
export const uploadImageToCloudinary = async (file) => {
  const signature = await getUploadSignature();

  const form = new FormData();
  form.append("file", file);
  form.append("api_key", signature.apiKey);
  form.append("timestamp", String(signature.timestamp));
  form.append("signature", signature.signature);
  form.append("public_id", signature.publicId);
  form.append("allowed_formats", signature.allowedFormats.join(","));

  const response = await fetch(signature.uploadUrl, { method: "POST", body: form });

  if (!response.ok) {
    const body = await response.json().catch(() => ({}));
    throw new Error(body?.error?.message || `Image upload failed with status ${response.status}`);
  }

  return response.json();
};

/**
 * Releases assets from a publish that failed part-way. The server only destroys
 * ids it issued and that no property references.
 */
export const cleanupUploadedImages = async (publicIds) => {
  if (!publicIds?.length) return null;

  const response = await fetch(`${BASE_URL}/uploads/cleanup`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ public_ids: publicIds }),
  });
  return handleResponse(response);
};

/**
 * Creates a Pending booking request. `move_out_date` is optional and sent as
 * null for open-ended rentals.
 *
 * Backend errors are intentionally not swallowed: the caller needs the real
 * message (for example an overlap conflict or a validation error) to show it.
 */
export const bookProperty = async (id, bookingData = {}) => {
  let response;

  try {
    response = await fetch(`${BASE_URL}/bookings`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        property_id: id,
        user_id: bookingData.user_id,
        move_in_date: bookingData.move_in_date,
        move_out_date: bookingData.move_out_date ?? null,
      }),
    });
  } catch {
    throw new Error(
      "Unable to reach the booking service. Please check your connection and try again."
    );
  }

  return handleResponse(response);
};

/**
 * Fetches every booking belonging to the given database user id.
 * `signal` allows callers to abort an in-flight request on unmount.
 */
export const getMyBookings = async (userId, { signal } = {}) => {
  let response;

  try {
    response = await fetch(
      `${BASE_URL}/bookings/my-bookings?user_id=${encodeURIComponent(userId)}`,
      { signal }
    );
  } catch (error) {
    if (error?.name === "AbortError") throw error;
    throw new Error(
      "Unable to reach the booking service. Please check your connection and try again."
    );
  }

  return handleResponse(response);
};