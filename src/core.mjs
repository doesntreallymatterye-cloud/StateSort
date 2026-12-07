export const RECORD_COUNT = 10;

export const US_STATES = Object.freeze([
  ['AL', 'Alabama'], ['AK', 'Alaska'], ['AZ', 'Arizona'], ['AR', 'Arkansas'],
  ['CA', 'California'], ['CO', 'Colorado'], ['CT', 'Connecticut'], ['DE', 'Delaware'],
  ['FL', 'Florida'], ['GA', 'Georgia'], ['HI', 'Hawaii'], ['ID', 'Idaho'],
  ['IL', 'Illinois'], ['IN', 'Indiana'], ['IA', 'Iowa'], ['KS', 'Kansas'],
  ['KY', 'Kentucky'], ['LA', 'Louisiana'], ['ME', 'Maine'], ['MD', 'Maryland'],
  ['MA', 'Massachusetts'], ['MI', 'Michigan'], ['MN', 'Minnesota'], ['MS', 'Mississippi'],
  ['MO', 'Missouri'], ['MT', 'Montana'], ['NE', 'Nebraska'], ['NV', 'Nevada'],
  ['NH', 'New Hampshire'], ['NJ', 'New Jersey'], ['NM', 'New Mexico'], ['NY', 'New York'],
  ['NC', 'North Carolina'], ['ND', 'North Dakota'], ['OH', 'Ohio'], ['OK', 'Oklahoma'],
  ['OR', 'Oregon'], ['PA', 'Pennsylvania'], ['RI', 'Rhode Island'], ['SC', 'South Carolina'],
  ['SD', 'South Dakota'], ['TN', 'Tennessee'], ['TX', 'Texas'], ['UT', 'Utah'],
  ['VT', 'Vermont'], ['VA', 'Virginia'], ['WA', 'Washington'], ['WV', 'West Virginia'],
  ['WI', 'Wisconsin'], ['WY', 'Wyoming'],
].map(Object.freeze));

const stateLookup = new Map(US_STATES.flatMap(([code, name]) => [
  [code.toLowerCase(), name], [name.toLowerCase(), name],
]));
const alphabet = new Intl.Collator('en-US', { sensitivity: 'base' });

export function normalizeState(input) {
  if (typeof input !== 'string') return null;
  return stateLookup.get(input.trim().replace(/\s+/g, ' ').toLowerCase()) ?? null;
}

export function prepareBusinesses(rows) {
  const errors = [];
  const invalid = () => ({ errors, groups: [], total: 0 });

  if (!Array.isArray(rows) || rows.length !== RECORD_COUNT) {
    errors.push({ row: null, field: 'records', message: 'Enter exactly 10 businesses to group by state.' });
    return invalid();
  }

  const businesses = rows.map((row, index) => {
    const cleaned = {};
    for (const field of ['name', 'city', 'state']) {
      const value = typeof row?.[field] === 'string' ? row[field].trim() : '';
      cleaned[field] = value;
      if (!value) {
        const label = { name: 'a business name', city: 'a city', state: 'a state' }[field];
        errors.push({ row: index + 1, field, message: `Row ${index + 1}: enter ${label}.` });
      } else if (field === 'state') {
        cleaned.state = normalizeState(value);
        if (!cleaned.state) {
          errors.push({
            row: index + 1, field,
            message: `Row ${index + 1}: enter a valid US state name or two-letter code, such as California or CA.`,
          });
        }
      }
    }
    return cleaned;
  });

  if (errors.length) return invalid();

  const byState = new Map();
  for (const business of businesses) {
    if (!byState.has(business.state)) byState.set(business.state, []);
    byState.get(business.state).push(business);
  }

  const groups = [...byState].sort(([a], [b]) => alphabet.compare(a, b)).map(([state, entries]) => ({
    state,
    count: entries.length,
    businesses: entries.sort((a, b) => alphabet.compare(a.name, b.name)),
  }));

  return { errors, groups, total: businesses.length };
}
