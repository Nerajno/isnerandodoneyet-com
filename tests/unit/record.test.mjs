// The record itself. The site promises honest counts and a proof link on every item,
// so a count that doesn't match what's logged should fail CI, not reach the page.
import assert from 'node:assert/strict';
import { test } from 'node:test';
import { initialYears } from '../../src/data/years.ts';
import { parseUpdateDate } from '../../src/utils/goals.ts';

test('each year appears once', () => {
  const years = initialYears.map((y) => y.year);
  assert.equal(new Set(years).size, years.length);
});

for (const { year, items, updates } of initialYears) {
  test(`${year}: every count matches the items logged`, () => {
    for (const goal of items) {
      const logged = updates.filter((u) => u.category === goal.category).length;
      assert.equal(goal.completed, logged, `${goal.title} says ${goal.completed}, but ${logged} are logged`);
    }
  });

  test(`${year}: every item has a goal, a date in ${year} and an https proof link`, () => {
    const categories = items.map((g) => g.category);
    for (const item of updates) {
      assert.ok(categories.includes(item.category), `${item.text}: no goal called ${item.category}`);
      assert.equal(item.year, year, item.text);
      assert.equal(parseUpdateDate(item).year, year, item.text);
      assert.match(item.link?.url ?? '', /^https:\/\//, item.text);
    }
  });
}
