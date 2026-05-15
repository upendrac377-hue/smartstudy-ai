/**
 * Sanitize user input to prevent XSS attacks.
 * Strips HTML tags and encodes special characters.
 */
export function sanitize(input: string): string {
  return input
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#x27;');
}

/**
 * Sanitize input but preserve safe characters for display.
 * Only strips actual HTML tags, keeps &, quotes etc.
 */
export function stripTags(input: string): string {
  return input.replace(/<[^>]*>/g, '');
}

/**
 * Validate and sanitize a user-facing text input value.
 * Returns the cleaned string.
 */
export function cleanInput(input: string): string {
  return stripTags(input).trim();
}
