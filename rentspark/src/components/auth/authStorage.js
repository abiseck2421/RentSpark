// Identifier helpers shared by the unified auth modal.
// Whether an account exists is determined by the backend/database
// (/api/users/lookup), not by a client-side localStorage registry.

// Splits an identifier into its email / phone parts. Emails are kept as typed;
// phone numbers are reduced to their last 10 digits. `phone` always holds
// those last 10 digits and is only used as a phone number when the identifier
// is not an email.
export function parseIdentifier(value) {
  const trimmed = (value || "").trim();
  const isEmail = trimmed.includes("@");
  return {
    isEmail,
    email: isEmail ? trimmed : "",
    phone: trimmed.replace(/\D/g, "").slice(-10),
  };
}

// The normalized key for an identifier: emails are case-insensitive, phone
// numbers are compared by their last 10 digits.
export function normalizeIdentifier(value) {
  const { isEmail, email, phone } = parseIdentifier(value);
  if (isEmail) return email.toLowerCase();
  return phone;
}
