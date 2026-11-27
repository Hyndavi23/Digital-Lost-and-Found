import {
  CATEGORIES,
  CLAIM_STATUSES,
  CONTACT_PREFERENCES,
  LOCATIONS,
  REPORT_TYPES,
} from "./constants.js";

export function isNonEmptyString(value, max = 500) {
  return typeof value === "string" && value.trim().length > 0 && value.trim().length <= max;
}

export function isEmail(value) {
  return typeof value === "string" && /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(value.trim());
}

export function isValidDate(value) {
  if (!value) return false;
  const date = new Date(value);
  return !Number.isNaN(date.getTime()) && date.getTime() <= Date.now() + 24 * 60 * 60 * 1000;
}

export function sanitizeUser(user) {
  if (!user) return null;
  const obj = user.toObject ? user.toObject() : { ...user };
  delete obj.password;
  return obj;
}

export function publicReport(report, { includePrivate = false } = {}) {
  if (!report) return null;
  const obj = report.toObject ? report.toObject() : { ...report };
  if (obj.reporter && obj.reporter.password) delete obj.reporter.password;
  if (!includePrivate) {
    delete obj.privateNotes;
    if (obj.reporter) {
      delete obj.reporter.email;
      delete obj.reporter.phone;
    }
  }
  return obj;
}

export function validateRegistration(body) {
  const errors = [];
  if (!isNonEmptyString(body.name, 80)) errors.push("Name is required (max 80 characters).");
  if (!isEmail(body.email)) errors.push("A valid college email is required.");
  if (!isNonEmptyString(body.password, 128) || body.password.length < 8) {
    errors.push("Password must be at least 8 characters.");
  }
  if (!isNonEmptyString(body.studentId, 32)) errors.push("Student ID is required.");
  return errors;
}

export function validateLogin(body) {
  const errors = [];
  if (!isEmail(body.email)) errors.push("A valid email is required.");
  if (!isNonEmptyString(body.password, 128)) errors.push("Password is required.");
  return errors;
}

export function validateReport(body) {
  const errors = [];
  if (!REPORT_TYPES.includes(body.type)) errors.push("Report type must be lost or found.");
  if (!isNonEmptyString(body.itemName, 120)) errors.push("Item name is required.");
  if (!CATEGORIES.includes(body.category)) errors.push("Choose a valid category.");
  if (!isNonEmptyString(body.description, 2000)) errors.push("Description is required.");
  if (!isValidDate(body.date)) errors.push("A valid date is required.");
  if (!isNonEmptyString(body.location, 120) && !LOCATIONS.includes(body.location)) {
    errors.push("Location is required.");
  }
  if (body.location && body.location.length > 120) errors.push("Location is too long.");
  if (body.contactPreference && !CONTACT_PREFERENCES.includes(body.contactPreference)) {
    errors.push("Choose a valid contact preference.");
  }
  return errors;
}

export function validateClaim(body) {
  const errors = [];
  if (!isNonEmptyString(body.message, 1000)) {
    errors.push("Explain how you can verify ownership (max 1000 characters).");
  }
  if (!isNonEmptyString(body.ownershipProof, 1000)) {
    errors.push("Provide ownership verification details.");
  }
  return errors;
}

export function isAllowedClaimStatus(status) {
  return CLAIM_STATUSES.includes(status);
}
