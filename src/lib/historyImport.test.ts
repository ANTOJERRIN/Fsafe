import { test } from 'node:test';
import assert from 'node:assert/strict';
import { prepareHistoryImport } from './historyImport';
import type { ActivityRecord, QuizAttempt } from '../types/safety';

const activity: ActivityRecord = { id: 'local-1', module: 'sms', title: 'PRIVATE TITLE', summary: 'PRIVATE MESSAGE', riskLevel: 'High', timestamp: '2026-12-08T00:00:00Z' };
const quiz: QuizAttempt = { id: 'local-1', category: 'Phishing', difficulty: 'Beginner', score: 3, total: 5, percentage: 60, timestamp: activity.timestamp };

test('import excludes demo records and private text while preserving dates and scores', async () => {
  const rows = await prepareHistoryImport('user-a', [activity, { ...activity, id: 'demo', isDemo: true }], [quiz, { ...quiz, id: 'demo', isDemo: true }]);
  assert.equal(rows.activityRows.length, 1);
  assert.equal(rows.quizRows.length, 1);
  assert.equal(rows.activityRows[0].created_at, activity.timestamp);
  assert.equal(rows.quizRows[0].score, 3);
  assert.equal(rows.quizRows[0].total, 5);
  assert.equal(JSON.stringify(rows).includes('PRIVATE'), false);
});

test('retries use identical UUIDs, isolated by account and record type', async () => {
  const first = await prepareHistoryImport('user-a', [activity], [quiz]);
  const retry = await prepareHistoryImport('user-a', [activity], [quiz]);
  const other = await prepareHistoryImport('user-b', [activity], [quiz]);
  assert.deepEqual(first, retry);
  assert.notEqual(first.activityRows[0].id, other.activityRows[0].id);
  assert.notEqual(first.activityRows[0].id, first.quizRows[0].id);
  assert.match(first.activityRows[0].id, /^[0-9a-f]{8}-[0-9a-f]{4}-5[0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/);
});
