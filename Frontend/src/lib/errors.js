// Turns any thrown error / API failure into a plain-English message for users.
// Technical details (stack traces, mongoose/mongo errors, status codes,
// "undefined") are never shown - they stay in server logs.

const GENERIC = "Something went wrong. Please try again.";
const NETWORK = "No internet connection. Check your connection and try again.";
const SERVER_DOWN = "The server isn't responding right now. Please try again in a moment.";
const SESSION_EXPIRED = "Your session has expired. Please log in again.";
const FORBIDDEN = "You don't have permission to do that.";
const NOT_FOUND = "We couldn't find what you were looking for.";
const RATE_LIMITED = "Too many attempts. Please wait a moment and try again.";
const UPLOAD_FAILED = "The file could not be uploaded. Please try a smaller file or a different format.";

// Messages that are already plain English (validation errors, business rules)
// pass through untouched. Anything smelling like internals gets replaced.
const TECHNICAL_PATTERNS = [
  /stack/i, /at\s+\w+\s*\(/, /errno/i, /econnrefused|enotfound|etimedout|socket hang up/i,
  /mongoose|mongodb|mongoerror|casterror|validationerror|objectid|bson/i,
  /duplicate key|e11000|writeerror/i,
  /typeerror|referenceerror|syntaxerror|is not a function|is not defined/i,
  /cannot read propert|cannot set propert|undefined is not/i,
  /multer|formidable|busboy|payload too large|request entity/i,
  /jwt|jsonwebtoken|token.*expired.*malformed/i,
  /\[object object\]|\bundefined\b|\bnull\b(?![a-z])/i,
  /http\s*\d{3}|status(code)?\s*\d{3}|\b40[0-9]\b|\b50[0-9]\b/,
];

const looksTechnical = (msg) =>
  TECHNICAL_PATTERNS.some((re) => re.test(msg));

const fromStatus = (status) => {
  if (status === 400 || status === 422) return null; // let the server's own message through
  if (status === 401) return SESSION_EXPIRED;
  if (status === 403) return FORBIDDEN;
  if (status === 404) return NOT_FOUND;
  if (status === 408 || status === 429) return RATE_LIMITED;
  if (status === 413) return UPLOAD_FAILED;
  if (status >= 500) return SERVER_DOWN;
  return null;
};

/**
 * @param {unknown} error  thrown Error, fetch TypeError, response-like {status,message}, or string
 * @param {string} [fallback]  message to use when nothing better is available
 * @returns {string} plain-English message safe to show the user
 */
export function friendlyError(error, fallback = GENERIC) {
  if (error == null || error === "") return fallback;

  // Already-friendly string thrown by our own code (e.g. service errors)
  if (typeof error === "string") {
    const msg = error.trim();
    return msg && !looksTechnical(msg) ? msg : fallback;
  }

  const status = error.status || error.statusCode || error.response?.status;
  const raw =
    (typeof error.message === "string" && error.message) ||
    (typeof error.error === "string" && error.error) ||
    (typeof error === "object" && error.data?.error) ||
    "";

  // Network-level failures never reach the server
  const isNetwork =
    error instanceof TypeError ||
    /failed to fetch|networkerror|network request failed|load failed|fetch failed/i.test(raw) ||
    /econnrefused|enotfound|etimedout|socket hang up/i.test(raw);
  if (isNetwork) return NETWORK;

  const statusMsg = fromStatus(status);
  if (statusMsg) return statusMsg;

  // 4xx with a readable server message -> show it ("Email already registered", etc.)
  if (raw && !looksTechnical(raw)) return raw;

  // Upload-ish failures
  if (/upload|file/i.test(raw) && status) return UPLOAD_FAILED;

  return fallback;
}
