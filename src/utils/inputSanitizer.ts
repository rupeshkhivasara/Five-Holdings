const MAX_SEARCH_LENGTH = 100; // Maximum allowed length for search input

export function sanitizeSearchInput(input: string): string {
  if (!input || typeof input !== 'string') {
    return '';
  }

  let sanitized = input.trim();

  if (sanitized.length > MAX_SEARCH_LENGTH) {
    sanitized = sanitized.substring(0, MAX_SEARCH_LENGTH);
  }

  sanitized = sanitized.replace(/[\x00-\x08\x0B-\x0C\x0E-\x1F\x7F]/g, '');

  return sanitized;
}

export function isValidInput(input: unknown): input is string {
  return typeof input === 'string' && input.length <= MAX_SEARCH_LENGTH;
}

