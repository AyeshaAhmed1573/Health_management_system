// Shared validation helpers for the whole frontend.
// Each function returns "" when the value is valid, or an error message string.

// Password: 8+ characters with lowercase, uppercase, a number and a special character
export function validatePassword(password) {
  if (!password) return "Password is required";
  if (password.length < 8) return "Password must be at least 8 characters";
  if (!/[a-z]/.test(password)) return "Password must include a lowercase letter";
  if (!/[A-Z]/.test(password)) return "Password must include an uppercase letter";
  if (!/\d/.test(password)) return "Password must include a number";
  if (!/[^A-Za-z0-9]/.test(password))
    return "Password must include a special character (e.g. @, #, !)";
  return "";
}

// Email: must have text, one @, and a domain with a dot
export function validateEmail(email) {
  if (!email) return "Email is required";
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim()))
    return "Enter a valid email address";
  return "";
}

// Pakistani mobile number: 03XXXXXXXXX, +92XXXXXXXXXXX or +92 XXX XXXXXXX.
// Spaces, dashes and brackets are allowed while typing.
export function validatePhone(phone) {
  if (!phone) return "Phone number is required";
  const cleaned = phone.replace(/[\s\-()]/g, "");
  if (!/^(\+92|0)3\d{9}$/.test(cleaned))
    return "Enter a valid Pakistani mobile number (e.g. +92 300 1234567)";
  return "";
}

// Converts 03001234567 to +923001234567 (use only if one stored format is wanted)
export function normalizePhone(phone) {
  const cleaned = phone.replace(/[\s\-()]/g, "");
  return cleaned.startsWith("0") ? "+92" + cleaned.slice(1) : cleaned;
}

// Pakistani landline with area code: 0 + area code + number, digits only.
// Karachi example: 02134940737 (021 + 8 digits).
export function validateLandline(phone) {
  if (!phone) return "Phone number is required";
  const cleaned = phone.replace(/[\s\-()]/g, "");
  if (!/^0[1-9]\d{8,9}$/.test(cleaned))
    return "Enter a landline with area code (e.g. 02134940737)";
  return "";
}

// Accepts either a mobile (03001234567) or a landline with area code (02134940737)
export function validateAnyPhone(phone) {
  if (!phone) return "Phone number is required";
  if (validatePhone(phone) === "" || validateLandline(phone) === "") return "";
  return "Enter a mobile (03001234567) or landline with area code (02134940737)";
}

// PMDC registration number: 1-6 digits, a hyphen, then a letter suffix (e.g. 14624-P).
// Based on real examples, not an official spec. Confirm against a real number.
export function validatePmdc(value) {
  if (!value) return "PMDC number is required";
    if (!/^\d{3,6}-[A-Za-z]{1,3}$/.test(value.trim()))
    return "Enter a valid PMDC number (e.g. 14624-P)";
  return "";
}

// Lab / pharmacy licence: no national format found, so this is deliberately lenient.
// Tighten it once a real licence number is available.
export function validateLicense(value) {
  if (!value) return "License number is required";
    if (!/^[A-Za-z0-9][A-Za-z0-9\/-]{4,24}$/.test(value.trim()))
    return "Enter a valid license number (letters, digits, - or /)";
  return "";
}