// Answers "what region and language is this viewer?". Never fails: a lookup error gives the default.
type Locale = { region: string; language: string };

const KEY = 'viewerLocale';
const FALLBACK: Locale = { region: 'IN', language: 'en-IN' };

export const resolveViewerLocale = async (
  storage: Pick<Storage, 'getItem' | 'setItem'>,
  lookup: () => Promise<{ country?: string; languages?: string }>
): Promise<Locale> => {
  try {
    const cached = storage.getItem(KEY);

    if (cached) {
      return JSON.parse(cached);
    }

    const { country, languages } = await lookup();

    // ipapi.co reports rate limiting as a body without these fields.
    if (!country) {
      return FALLBACK;
    }

    const locale = { region: country, language: languages?.split(',')[0] || FALLBACK.language };
    storage.setItem(KEY, JSON.stringify(locale));

    return locale;
  } catch {
    return FALLBACK;
  }
};

export default () =>
  resolveViewerLocale(window.sessionStorage, () =>
    $fetch('https://ipapi.co/json/', { signal: AbortSignal.timeout(3000) })
  );
