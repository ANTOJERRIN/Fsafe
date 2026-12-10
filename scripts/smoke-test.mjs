import assert from 'node:assert/strict';

const base = process.env.APP_URL || 'http://localhost:3000';
let passed = 0;
async function check(name, path, body, verify) {
  const response = await fetch(new URL(path, base), {
    ...(body === undefined ? {} : { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(body) }),
    signal: AbortSignal.timeout(30_000),
  });
  await verify(response);
  console.log(`PASS ${name}`);
  passed++;
}
const json = async response => {
  assert.equal(response.status, 200);
  assert.match(response.headers.get('content-type'), /application\/json/);
  return response.json();
};
const analysis = (indicatorField, extraArrays = []) => async response => {
  const result = await json(response);
  assert.ok(['Low', 'Medium', 'High'].includes(result.riskLevel));
  for (const field of [indicatorField, ...extraArrays]) assert.ok(Array.isArray(result[field]), `${field} must be an array`);
  assert.ok(result.explanation);
  assert.ok(Array.isArray(result.recommendedActions));
  assert.ok(['ai-assisted', 'rule-based-fallback'].includes(result.analysisSource));
};
await check('frontend HTML', '/', undefined, async response => {
  assert.equal(response.status, 200);
  assert.match(response.headers.get('content-type'), /text\/html/);
  assert.match(await response.text(), /id="root"/);
});
await check('Express health', '/api/health', undefined, async response => {
  assert.equal((await json(response)).status, 'ok');
});
await check('SMS analysis contract', '/api/analyze/sms', { message: 'Urgent! Share your OTP immediately to unlock your bank account.' }, analysis('indicators'));
await check('email analysis contract', '/api/analyze/email', { senderEmail: 'security@example.com', subject: 'Account verification', content: 'Please send your password immediately to verify your account.', links: '' }, analysis('suspiciousPatterns'));
await check('internship analysis contract', '/api/analyze/internship', { companyName: 'Example Training', role: 'Intern', description: 'Pay a registration fee before you can start your internship.' }, analysis('warningSigns', ['verifiedInfo', 'verificationChecklist']));
await check('quiz generation contract', '/api/quiz/generate', { category: 'Phishing', difficulty: 'Beginner', count: 5 }, async response => {
  const result = await json(response);
  assert.equal(result.questions.length, 5);
  for (const question of result.questions) {
    assert.ok(question.question);
    assert.ok(Array.isArray(question.options));
    assert.equal(question.options.length, 4);
    assert.ok(Number.isInteger(question.correctIndex));
    assert.ok(question.correctIndex >= 0 && question.correctIndex < question.options.length);
    assert.ok(question.explanation);
  }
});
for (const [name, path, body] of [
  ['short SMS', '/api/analyze/sms', { message: 'hey' }],
  ['oversized SMS', '/api/analyze/sms', { message: 'a'.repeat(5001) }],
  ['missing email fields', '/api/analyze/email', {}],
  ['missing internship fields', '/api/analyze/internship', {}],
]) {
  await check(`rejects ${name}`, path, body, async response => {
    assert.equal(response.status, 400);
    assert.ok((await response.json()).error);
  });
}
console.log(`${passed} running-app smoke checks passed. No account records were written.`);
