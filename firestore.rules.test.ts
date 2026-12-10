import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { validateDecisionFields, validateTaskFields } from './src/lib/decisionLogic';

const rulesContent = fs.readFileSync(path.resolve(process.cwd(), 'firestore.rules'), 'utf8');

test('firestore.rules enforces default-deny catch-all, owner isolation, and verified email writes', () => {
  assert.match(rulesContent, /rules_version\s*=\s*'2'/);
  assert.match(rulesContent, /match \/\{document=\*\*\} \{\s*allow read, write: if false;\s*\}/);
  assert.match(rulesContent, /allow list:\s*if false;/);
  assert.match(rulesContent, /request\.auth\.token\.email_verified == true/);
  assert.match(rulesContent, /request\.auth\.token\.firebase\.sign_in_provider == 'phone'/);
  assert.match(rulesContent, /allow list:\s*if isOwner\(userId\);/);
  assert.match(rulesContent, /incoming\(\)\.createdAt == request\.time/);
  assert.match(rulesContent, /incoming\(\)\.updatedAt == request\.time/);
});

test('Dirty Dozen payload guards reject oversized IDs, invalid enums, and bloated data maps', () => {
  const oversizedId = validateDecisionFields({
    id: 'x'.repeat(129),
    ownerId: 'user_1',
    kind: 'chat',
    title: 'Valid title',
    summary: 'Valid summary',
    language: 'en',
    isFavorite: false,
    data: {},
  });
  assert.equal(oversizedId.valid, false);

  const invalidKind = validateDecisionFields({
    id: 'dec_1',
    ownerId: 'user_1',
    kind: 'arbitrary_exec' as never,
    title: 'Valid title',
    summary: 'Valid summary',
    language: 'en',
    isFavorite: false,
    data: {},
  });
  assert.equal(invalidKind.valid, false);

  const oversizedNotes = validateTaskFields({
    id: 'task_1',
    ownerId: 'user_1',
    title: 'Valid task',
    notes: 'n'.repeat(1001),
    priority: 'medium',
    category: 'Daily',
    completed: false,
    dueDate: '',
  });
  assert.equal(oversizedNotes.valid, false);
});
