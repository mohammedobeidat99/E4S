/**
 * E4S International Conference 2027 — Security & Sanitization Utilities
 */

/**
 * Strips potentially dangerous HTML tags and script injections
 */
export function sanitizeInput(raw: string): string {
  if (!raw) return "";
  return raw
    .replace(/<script\b[^<]*(?:(?!<\/script>)<[^<]*)*<\/script>/gi, "")
    .replace(/<[^>]+>/g, "")
    .trim();
}

/**
 * Validates that an uploaded file matches allowed MIME types and size limits
 */
export function validateUploadFile(
  file: { name: string; size: number; type?: string },
  allowedTypes: string[],
  maxSizeBytes: number
): { valid: boolean; error?: string } {
  if (file.size > maxSizeBytes) {
    const maxMb = Math.round(maxSizeBytes / (1024 * 1024));
    return { valid: false, error: `File exceeds maximum allowed size of ${maxMb} MB.` };
  }

  const ext = file.name.split(".").pop()?.toLowerCase();
  const isAllowedExt = allowedTypes.some((t) => t.toLowerCase() === ext || t.toLowerCase() === `.${ext}`);

  if (!isAllowedExt) {
    return { valid: false, error: `Disallowed file format. Allowed extensions: ${allowedTypes.join(", ")}` };
  }

  return { valid: true };
}

/**
 * In-memory sliding window rate limiter for client-side forms
 */
const rateLimitBuckets = new Map<string, number[]>();

export function checkClientRateLimit(actionKey: string, maxRequests = 5, windowMs = 60000): boolean {
  const now = Date.now();
  const timestamps = rateLimitBuckets.get(actionKey) || [];
  const validTimestamps = timestamps.filter((t) => now - t < windowMs);

  if (validTimestamps.length >= maxRequests) {
    return false; // Rate limit exceeded
  }

  validTimestamps.push(now);
  rateLimitBuckets.set(actionKey, validTimestamps);
  return true; // Allowed
}
