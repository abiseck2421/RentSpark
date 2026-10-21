// Dummy "new vs returning" detection for the auth modal. Real OTP/auth is
// intentionally not wired up, so we keep a small client-side registry of
// identifiers that finished profile setup. Returning users with a stored
// profile skip the profile step.
//
// This is the layer to replace when a real backend lands: swap these
// localStorage reads/writes for the /api/check-user and profile endpoints.
const KNOWN_USERS_KEY = "rentspark_known_users";

// Splits an identifier into its email / phone parts. Emails are kept exactly
// as typed; phone numbers are reduced to their last 10 digits. `phone` always
// holds those last 10 digits and is only used as a phone number when the
// identifier is not an email.
export function parseIdentifier(value) {
  const trimmed = (value || "").trim();
  const isEmail = trimmed.includes("@");
  return {
    isEmail,
    email: isEmail ? trimmed : "",
    phone: trimmed.replace(/\D/g, "").slice(-10),
  };
}

// The registry key for an identifier: emails are case-insensitive, phone
// numbers are compared by their last 10 digits.
export function normalizeIdentifier(value) {
  const { isEmail, email, phone } = parseIdentifier(value);
  if (isEmail) return email.toLowerCase();
  return phone;
}

export function readKnownUsers() {
  try {
    const raw = window.localStorage.getItem(KNOWN_USERS_KEY);
    const parsed = raw ? JSON.parse(raw) : {};
    return parsed && typeof parsed === "object" ? parsed : {};
  } catch {
    return {};
  }
}

export function rememberUser(identifier, profile) {
  try {
    const known = readKnownUsers();
    known[identifier] = profile;
    window.localStorage.setItem(KNOWN_USERS_KEY, JSON.stringify(known));
  } catch {
    // Storage unavailable: registration simply won't persist for next time.
  }
}
