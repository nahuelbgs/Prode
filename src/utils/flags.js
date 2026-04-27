/**
 * Flag URL lookup for teams in matches.json.
 * Source: countries.json (https://flagcdn.com/{iso2}.svg pattern).
 *
 * Special cases:
 *   - "Inglaterra" → gb-eng (St George's Cross, not Union Jack)
 *   - "USA"        → us (matches.json uses "USA" while countries.json uses "Estados Unidos")
 */

const FLAG_MAP = {
  'México':        'mx',
  'Polonia':       'pl',
  'Arabia Saudita':'sa',
  'Canadá':        'ca',
  'Argentina':     'ar',
  'Marruecos':     'ma',
  'Portugal':      'pt',
  'Senegal':       'sn',
  'Brasil':        'br',
  'Japón':         'jp',
  'Francia':       'fr',
  'Nigeria':       'ng',
  'Alemania':      'de',
  'Colombia':      'co',
  'España':        'es',
  'Corea del Sur': 'kr',
  'Inglaterra':    'gb-eng',
  'Uruguay':       'uy',
  'Países Bajos':  'nl',
  'Ecuador':       'ec',
  'USA':           'us',
  'Bélgica':       'be',
  'Italia':        'it',
  'Ghana':         'gh',
};

/** Returns the flagcdn.com SVG URL for a given team name, or null if not found. */
export function getFlagUrl(teamName) {
  const code = FLAG_MAP[teamName];
  return code ? `https://flagcdn.com/${code}.svg` : null;
}
