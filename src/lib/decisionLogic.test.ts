import test from 'node:test';
import assert from 'node:assert/strict';
import {
  calculateBudgetMetrics,
  extractSafeCitations,
  filterWorkspaceDecisions,
  normalizeOfferVerdict,
  parseComparisonItemsInput,
  sanitizeId,
  sortWorkspaceTasks,
  validateDecisionFields,
  validateTaskFields,
} from './decisionLogic';
import { WorkspaceDecision, WorkspaceTask } from '../types/blast';

test('sanitizeId strips unsafe characters and respects 128 char cap', () => {
  assert.equal(sanitizeId('dec/123?foo=bar'), 'dec_123_foo_bar');
  const longId = 'a'.repeat(200);
  assert.equal(sanitizeId(longId).length, 128);
});

test('validateDecisionFields rejects oversized strings and shadow/invalid kinds', () => {
  const valid = validateDecisionFields({
    id: 'dec_1',
    ownerId: 'user_abc',
    kind: 'comparison',
    title: 'MacBook Air M3 vs Dell XPS 13',
    summary: 'Comparing battery life and display brightness.',
    language: 'en',
    isFavorite: true,
    data: { items: ['MacBook Air M3', 'Dell XPS 13'] },
  });
  assert.equal(valid.valid, true);

  const oversizedTitle = validateDecisionFields({
    id: 'dec_2',
    ownerId: 'user_abc',
    kind: 'chat',
    title: 'x'.repeat(201),
    summary: 'Valid summary',
    language: 'en',
    isFavorite: false,
    data: {},
  });
  assert.equal(oversizedTitle.valid, false);
});

test('validateTaskFields enforces blueprint bounds', () => {
  const ok = validateTaskFields({
    id: 'task_1',
    ownerId: 'user_abc',
    title: 'Compare car insurance quotes',
    notes: 'Check deductible and roadside coverage.',
    priority: 'high',
    category: 'Finance',
    completed: false,
    dueDate: '2026-12-15',
  });
  assert.equal(ok.valid, true);

  const badId = validateTaskFields({
    id: '../bad',
    ownerId: 'user_abc',
    title: 'Bad task',
    notes: '',
    priority: 'low',
    category: 'General',
    completed: false,
    dueDate: '',
  });
  assert.equal(badId.valid, false);
});

test('parseComparisonItemsInput splits commas and newlines and caps at 4 products', () => {
  const items = parseComparisonItemsInput('iPhone 16, Pixel 9\nGalaxy S25, Xiaomi 15, OnePlus 13');
  assert.deepEqual(items, ['iPhone 16', 'Pixel 9', 'Galaxy S25', 'Xiaomi 15']);
});

test('calculateBudgetMetrics computes exact difference and budget percentage', () => {
  const under = calculateBudgetMetrics(1000, 850);
  assert.equal(under.withinBudget, true);
  assert.equal(under.difference, 150);
  assert.equal(under.percentOfBudget, 85);

  const over = calculateBudgetMetrics(500, 625);
  assert.equal(over.withinBudget, false);
  assert.equal(over.difference, -125);
  assert.equal(over.percentOfBudget, 125);
});

test('extractSafeCitations blocks javascript: URIs and deduplicates URLs', () => {
  const citations = extractSafeCitations([
    { web: { uri: 'https://example.com/spec', title: 'Official Specs' } },
    { web: { uri: 'https://example.com/spec', title: 'Duplicate' } },
    { web: { uri: 'javascript:alert(1)', title: 'Evil' } },
    { web: { uri: 'https://reviews.org/laptop', title: 'Independent Review' } },
  ]);
  assert.equal(citations.length, 2);
  assert.equal(citations[0].uri, 'https://example.com/spec');
  assert.equal(citations[1].uri, 'https://reviews.org/laptop');
});

test('filterWorkspaceDecisions filters by kind, favorites, and search query', () => {
  const sample: WorkspaceDecision[] = [
    {
      id: 'd1',
      ownerId: 'u1',
      kind: 'comparison',
      title: 'Laptop Comparison',
      summary: 'M3 vs XPS',
      language: 'en',
      isFavorite: true,
      data: {},
      createdAtMs: 100,
      updatedAtMs: 200,
    },
    {
      id: 'd2',
      ownerId: 'u1',
      kind: 'shopping',
      title: 'Espresso Machine Budget',
      summary: 'Under 4000 MAD',
      language: 'fr',
      isFavorite: false,
      data: {},
      createdAtMs: 150,
      updatedAtMs: 300,
    },
  ];
  const favOnly = filterWorkspaceDecisions(sample, {
    searchQuery: '',
    kindFilter: 'all',
    favoritesOnly: true,
  });
  assert.equal(favOnly.length, 1);
  assert.equal(favOnly[0].id, 'd1');

  const searchRes = filterWorkspaceDecisions(sample, {
    searchQuery: 'espresso',
    kindFilter: 'shopping',
    favoritesOnly: false,
  });
  assert.equal(searchRes.length, 1);
  assert.equal(searchRes[0].id, 'd2');
});

test('sortWorkspaceTasks puts incomplete high-priority tasks first', () => {
  const tasks: WorkspaceTask[] = [
    {
      id: 't1',
      ownerId: 'u1',
      title: 'Completed high',
      notes: '',
      priority: 'high',
      category: 'Work',
      completed: true,
      dueDate: '',
      createdAtMs: 1,
      updatedAtMs: 1,
    },
    {
      id: 't2',
      ownerId: 'u1',
      title: 'Open low',
      notes: '',
      priority: 'low',
      category: 'Home',
      completed: false,
      dueDate: '',
      createdAtMs: 2,
      updatedAtMs: 2,
    },
    {
      id: 't3',
      ownerId: 'u1',
      title: 'Open high',
      notes: '',
      priority: 'high',
      category: 'Finance',
      completed: false,
      dueDate: '',
      createdAtMs: 3,
      updatedAtMs: 3,
    },
  ];
  const sorted = sortWorkspaceTasks(tasks);
  assert.deepEqual(
    sorted.map((t) => t.id),
    ['t3', 't2', 't1']
  );
  assert.equal(normalizeOfferVerdict('unknown_val'), 'insufficient_data');
});
