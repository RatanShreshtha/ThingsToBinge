// Answers "what region and language is this viewer?". Never fails: a lookup error gives the default.
type Locale = { region: string; language: string };

const KEY = 'viewerLocale';
const FALLBACK: Locale = { region: 'IN', language: 'en-IN' };

export const resolveViewerLocale = async (
  storage: Pick<Storage, 'getItem' | 'setItem'>,
  lookup: () => Promise<{ country?: string; languages?: string }>
): Promise<Locale> => {
  // Storage can be blocked, full or corrupted; none of that should cost the viewer their locale.
  try {
    const cached = storage.getItem(KEY);

    if (cached) {
      return JSON.parse(cached);
    }
  } catch {
    // Look it up again.
  }

  const { country, languages } = await lookup().catch(() => ({ country: '', languages: '' }));

  // ipapi.co reports rate limiting as a body without these fields.
  if (!country) {
    return FALLBACK;
  }

  const locale = { region: country, language: languages?.split(',')[0] || FALLBACK.language };

  try {
    storage.setItem(KEY, JSON.stringify(locale));
  } catch {
    // Not cached, so the next page looks it up again.
  }

  return locale;
};

export default () =>
  resolveViewerLocale(
    {
      getItem: (key) => window.sessionStorage.getItem(key),
      setItem: (key, value) => window.sessionStorage.setItem(key, value)
    },
    () => $fetch('https://ipapi.co/json/', { signal: AbortSignal.timeout(3000) })
  );
