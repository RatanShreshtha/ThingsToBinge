// Checks values that arrive in the web address.
const REGION = /^[A-Z]{2}$/;
const LANGUAGE = /^[a-z]{2,3}(-([A-Z]{2}|\d{3}))?$/;

const matching = (value: unknown, pattern: RegExp, fallback: string) =>
  typeof value === 'string' && pattern.test(value) ? value : fallback;

export const parseLocale = (query: { region?: unknown; language?: unknown }) => ({
  region: matching(query.region, REGION, 'IN'),
  language: matching(query.language, LANGUAGE, 'en-IN')
});

// Router params arrive URL-encoded; a malformed one matches nothing.
export const decodeParam = (value: string) => {
  try {
    return decodeURIComponent(value);
  } catch {
    return '';
  }
};
