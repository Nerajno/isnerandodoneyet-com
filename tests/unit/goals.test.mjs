import assert from 'node:assert/strict';
import { test } from 'node:test';
import {
  byDate,
  daysLeftInYear,
  daysLeftLabel,
  fullDate,
  goalStanding,
  listYears,
  longDate,
  monthLabel,
  parseUpdateDate,
  recordFacts,
  sourceHost,
  splitTitle,
  summarizeYear,
} from '../../src/utils/goals.ts';

const goal = (completed, total = 10, title = 'Talks') => ({ title, category: title, completed, total });
const update = (date, extra = {}) => ({ date, text: date, category: 'Talks', year: 2026, ...extra });

test('a goal is behind, met or past, and says by how much', () => {
  assert.deepEqual(goalStanding(goal(5)), { state: 'behind', label: '5 to go' });
  assert.deepEqual(goalStanding(goal(10)), { state: 'met', label: 'Goal met' });
  assert.deepEqual(goalStanding(goal(16)), { state: 'past', label: '+6 past goal' });
});

test('a year counts goals past target as met, and never blends them', () => {
  assert.deepEqual(summarizeYear([goal(11), goal(5), goal(19)], 2026), {
    year: 2026,
    shipped: 35,
    met: 2,
    goals: 3,
  });
});

test('dates parse from every form the data file uses', () => {
  const cases = {
    'March 2026': { year: 2026, month: 2, day: null },
    'March 6, 2026': { year: 2026, month: 2, day: 6 },
    'September 11-17, 2022': { year: 2022, month: 8, day: 11 },
    2022: { year: 2022, month: null, day: null },
  };
  for (const [date, expected] of Object.entries(cases)) {
    assert.deepEqual(parseUpdateDate(update(date)), expected, date);
  }
  assert.equal(parseUpdateDate(update('sometime')).year, 2026, 'falls back to the item’s year');
});

test('dates print at the precision they were logged with', () => {
  const at = (date) => parseUpdateDate(update(date));
  assert.equal(longDate(at('October 29, 2026')), 'Oct 29, 2026');
  assert.equal(longDate(at('October 2026')), 'Oct 2026');
  assert.equal(fullDate(at('October 29, 2026')), 'October 29, 2026');
  assert.equal(fullDate(at('2026')), '2026');
  assert.equal(monthLabel(at('2026')), '2026 · month not recorded');
});

test('items sort oldest first, vaguer dates before exact ones, ties in logged order', () => {
  const items = ['March 6, 2026', 'March 2026', '2026', 'January 2026'].map((d) => update(d));
  assert.deepEqual(
    byDate(items).map((i) => i.date),
    ['2026', 'January 2026', 'March 2026', 'March 6, 2026'],
  );
  const ties = [update('May 2026', { text: 'first' }), update('May 2026', { text: 'second' })];
  assert.deepEqual(byDate(ties).map((i) => i.text), ['first', 'second']);
});

test('talk titles split from their event', () => {
  assert.deepEqual(splitTitle(update('May 2026', { text: 'Beyond SEO || Atlanta Cloud+AI 2026' })), {
    title: 'Beyond SEO',
    event: 'Atlanta Cloud+AI 2026',
  });
  assert.deepEqual(splitTitle(update('May 2026', { text: 'An article' })), { title: 'An article', event: null });
});

test('the source host drops www and survives a missing or broken link', () => {
  assert.equal(sourceHost(update('2026', { link: { url: 'https://www.youtube.com/x', text: '' } })), 'youtube.com');
  assert.equal(sourceHost(update('2026', { link: { url: 'not a url', text: '' } })), null);
  assert.equal(sourceHost(update('2026')), null);
});

test('the record finds the best year, the lowest year and the goals never met', () => {
  const facts = recordFacts([
    { year: 2025, items: [goal(8), goal(2, 10, 'Projects')] },
    { year: 2026, items: [goal(11), goal(5, 10, 'Projects')] },
  ]);
  assert.equal(facts.shipped, 26);
  assert.equal(facts.met, 1);
  assert.equal(facts.best.year, 2026);
  assert.equal(facts.lowest.year, 2025);
  assert.deepEqual(facts.metIn, [{ category: 'Talks', years: [2026] }]);
  assert.deepEqual(facts.neverMet, [{ category: 'Projects', best: 5, total: 10 }]);
});

test('years read as a list', () => {
  assert.equal(listYears([2022]), '2022');
  assert.equal(listYears([2022, 2026]), '2022 and 2026');
  assert.equal(listYears([2019, 2022, 2026]), '2019, 2022 and 2026');
});

test('days left count down to the last day, leap years included', () => {
  assert.equal(daysLeftInYear(2026, new Date(2026, 11, 31)), 0);
  assert.equal(daysLeftInYear(2026, new Date(2026, 11, 2, 23, 59)), 29);
  assert.equal(daysLeftInYear(2028, new Date(2028, 0, 1)), 365);
  assert.equal(daysLeftInYear(2025, new Date(2026, 0, 1)), null);
  assert.deepEqual([0, 1, 29].map(daysLeftLabel), ['last day', '1 day left', '29 days left']);
});
