import test from 'node:test';
import assert from 'node:assert/strict';
import { normalizeState, prepareBusinesses } from '../src/core.mjs';
import { sampleBusinesses } from '../src/sample-data.mjs';

const statePairs = [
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
];

test('all 50 state names and postal abbreviations resolve to full state names', () => {
  for (const [code, name] of statePairs) {
    assert.equal(normalizeState(code), name, code);
    assert.equal(normalizeState(name), name, name);
  }
});

test('state matching ignores case and normalizes surrounding and repeated whitespace', () => {
  assert.equal(normalizeState('  ca  '), 'California');
  assert.equal(normalizeState('CALIFORNIA'), 'California');
  assert.equal(normalizeState(' new   YORK '), 'New York');
  assert.equal(normalizeState('\tNorth\nCarolina  '), 'North Carolina');
});

test('unknown, partial, non-state, and malformed state values are rejected', () => {
  for (const value of ['', ' ', 'ZZ', 'Calif', 'Ontario', 'DC', 'Washington DC', 'CAx', '__proto__', 'toString', null, undefined, 7, {}]) {
    assert.equal(normalizeState(value), null, String(value));
  }
});

test('the sample retains all 10 businesses with correct cities and canonical states', () => {
  const result = prepareBusinesses(sampleBusinesses);
  assert.deepEqual(result.errors, []);
  assert.equal(result.total, 10);
  assert.deepEqual(result.groups.flatMap(group => group.businesses), [
    { name: 'Alpine Market', city: 'Sacramento', state: 'California' },
    { name: 'Bayview Bakery', city: 'San Francisco', state: 'California' },
    { name: 'Coastline Books', city: 'San Diego', state: 'California' },
    { name: 'Harbor Paper', city: 'Portland', state: 'Maine' },
    { name: 'Chesapeake Studio', city: 'Baltimore', state: 'Maryland' },
    { name: 'Severn Cycles', city: 'Annapolis', state: 'Maryland' },
    { name: 'Lone Star Books', city: 'Austin', state: 'Texas' },
    { name: 'Red Oak Repairs', city: 'Dallas', state: 'Texas' },
    { name: 'Cascade Coffee', city: 'Seattle', state: 'Washington' },
    { name: 'Evergreen Design', city: 'Spokane', state: 'Washington' },
  ]);
});

test('groups sort by full state name and their counts total 10', () => {
  const result = prepareBusinesses(sampleBusinesses);
  assert.deepEqual(result.groups.map(({ state, count }) => [state, count]), [
    ['California', 3], ['Maine', 1], ['Maryland', 2], ['Texas', 2], ['Washington', 2],
  ]);
  assert.equal(result.groups.reduce((sum, group) => sum + group.count, 0), 10);
});

test('case-insensitive business sorting preserves input order for equal names', () => {
  const names = ['zebra', 'Alpha', 'bravo', 'alpha', 'Delta', 'echo', 'Foxtrot', 'golf', 'hotel', 'india'];
  const rows = names.map((name, index) => ({ name, city: `City ${index}`, state: 'CA' }));
  const businesses = prepareBusinesses(rows).groups[0].businesses;
  assert.deepEqual(businesses.map(row => row.name), ['Alpha', 'alpha', 'bravo', 'Delta', 'echo', 'Foxtrot', 'golf', 'hotel', 'india', 'zebra']);
  assert.deepEqual(businesses.slice(0, 2).map(row => row.city), ['City 1', 'City 3']);
});

test('duplicate rows remain separate businesses and still contribute to the count', () => {
  const rows = sampleBusinesses.map(() => ({ name: 'Same Shop', city: 'Austin', state: 'TX' }));
  const result = prepareBusinesses(rows);
  assert.equal(result.groups.length, 1);
  assert.equal(result.groups[0].count, 10);
  assert.equal(result.groups[0].businesses.length, 10);
  assert.equal(result.total, 10);
});

for (const field of ['name', 'city', 'state']) {
  test(`a missing or whitespace-only ${field} reports the row and blocks partial results`, () => {
    for (const value of ['', ' \t ', undefined, null]) {
      const rows = structuredClone(sampleBusinesses);
      rows[3][field] = value;
      const result = prepareBusinesses(rows);
      assert.equal(result.errors.length, 1);
      assert.equal(result.errors[0].row, 4);
      assert.equal(result.errors[0].field, field);
      assert(result.errors[0].message.length > 10);
      assert.deepEqual(result.groups, []);
      assert.equal(result.total, 0);
    }
  });
}

test('an invalid state gives a useful field error without dropping the row', () => {
  const rows = structuredClone(sampleBusinesses);
  rows[6].state = 'ZZ';
  const result = prepareBusinesses(rows);
  assert.equal(result.errors[0].row, 7);
  assert.equal(result.errors[0].field, 'state');
  assert.match(result.errors[0].message, /state.*(name|code)/i);
  assert.equal(rows[6].state, 'ZZ');
  assert.deepEqual(result.groups, []);
});

test('all incomplete fields are reported together in row order', () => {
  const rows = structuredClone(sampleBusinesses);
  rows[1] = { name: '', city: '', state: '' };
  rows[5].state = 'Invalid';
  assert.deepEqual(prepareBusinesses(rows).errors.map(({ row, field }) => [row, field]), [
    [2, 'name'], [2, 'city'], [2, 'state'], [6, 'state'],
  ]);
});

test('submissions with fewer or more than 10 rows are rejected', () => {
  for (const rows of [sampleBusinesses.slice(0, 9), [...sampleBusinesses, sampleBusinesses[0]]]) {
    const result = prepareBusinesses(rows);
    assert.equal(result.errors[0].field, 'records');
    assert.equal(result.errors[0].row, null);
    assert.match(result.errors[0].message, /10/);
    assert.deepEqual(result.groups, []);
  }
});

test('malformed submissions and rows return validation errors rather than throwing', () => {
  for (const rows of [null, undefined, {}, 'businesses']) {
    assert.equal(prepareBusinesses(rows).errors[0].field, 'records');
  }
  const rows = structuredClone(sampleBusinesses);
  rows[0] = null;
  assert.equal(prepareBusinesses(rows).errors.length, 3);
});

test('processing trims text without changing punctuation or mutating the input', () => {
  const rows = structuredClone(sampleBusinesses);
  rows[0] = { name: ' <b>Shop</b> & Sons ', city: " O’Fallon ", state: ' tx ' };
  const before = structuredClone(rows);
  const result = prepareBusinesses(rows);
  const shop = result.groups.flatMap(group => group.businesses).find(row => row.name.startsWith('<b>'));
  assert.deepEqual(shop, { name: '<b>Shop</b> & Sons', city: 'O’Fallon', state: 'Texas' });
  assert.deepEqual(rows, before);
  shop.name = 'Changed result';
  assert.deepEqual(rows, before);
});
