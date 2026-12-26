// Shared 500 responder: logs the real error server-side (message only -
// request bodies may contain passwords/tokens/OTPs) and returns a plain,
// non-technical message to the client.
const GENERIC_500 = 'Something went wrong. Please try again.';

export function serverError(res, err, context = 'request') {
  const detail = err instanceof Error ? `${err.name}: ${err.message}` : String(err);
  console.error(`[server-error] ${context}:`, detail.slice(0, 1000));
  return res.status(500).json({
    success: false,
    message: 'Server error',
    error: GENERIC_500,
  });
}

// For catch-all handlers that intentionally answer 4xx: keeps the status code
// and the service's plain message, but never leaks technical internals.
const TECHNICAL =
  /stack|at\s+\w+\s*\(|errno|econnrefused|enotfound|etimedout|mongoose|mongodb|casterror|validationerror|objectid|bson|duplicate key|e11000|writeerror|typeerror|referenceerror|syntaxerror|cannot read propert|undefined is not|\[object object\]|http\s*\d{3}|status\s*\d{3}/i;

export function clientError(res, err, status = 400) {
  const raw = err instanceof Error ? err.message : String(err ?? '');
  const safe = raw && !TECHNICAL.test(raw) ? raw : GENERIC_500;
  return res.status(status).json({ success: false, error: safe });
}
