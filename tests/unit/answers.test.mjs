import assert from 'node:assert/strict';
import { test } from 'node:test';
import { lastUpdated, lastUpdatedIso, recordAnswer, yearAnswer } from '../../src/utils/answers.ts';

const year = {
  year: 2026,
  items: [
    { title: 'Talks', category: 'Talks', completed: 11, total: 10 },
    { title: 'Projects', category: 'Projects', completed: 5, total: 10 },
  ],
  updates: [
    { date: 'December 4, 2026', text: 'newest', category: 'Talks', year: 2026 },
    { date: 'March 2026', text: 'older', category: 'Talks', year: 2026 },
  ],
};
const empty = { year: 2027, items: [], updates: [] };

test('the current year answers in one dated sentence with raw counts', () => {
  assert.equal(
    yearAnswer(year, true),
    'As of December 4, 2026, Nerando Johnson has met 1 of 2 goals for 2026: talks 11 of 10, projects 5 of 10.',
  );
});

test('a past year answers in the past tense', () => {
  assert.equal(
    yearAnswer(year, false),
    'In 2026, Nerando Johnson met 1 of 2 goals: talks 11 of 10, projects 5 of 10.',
  );
});

test('a year with nothing logged says so', () => {
  assert.equal(yearAnswer(empty, true), 'Nothing is tracked for 2027 yet.');
  assert.equal(lastUpdated(empty), null);
  assert.equal(lastUpdatedIso(empty), null);
});

test('"last updated" is the newest item, whatever order they were logged in', () => {
  assert.equal(lastUpdated(year), 'December 4, 2026');
  assert.equal(lastUpdatedIso(year), '2026-12-04');
});

test('the whole record adds up every year', () => {
  assert.equal(
    recordAnswer([year, { ...year, year: 2025 }]),
    'From 2025 to 2026, Nerando Johnson tracked 2 years of public goals: 32 items shipped and 2 of 4 yearly goals met, each item linked to proof.',
  );
});
