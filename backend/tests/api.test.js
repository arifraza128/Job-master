const test = require('node:test');
const assert = require('node:assert/strict');

const {
  PROMPTS,
  PROMPT_OPTIMIZATION_REPORT,
  optimizeResumeBullets,
} = require('../services/geminiService');
const { protect, authorize } = require('../middleware/auth');

function createMockRes() {
  const res = {
    statusCode: 200,
    body: null,
    status(code) {
      this.statusCode = code;
      return this;
    },
    json(payload) {
      this.body = payload;
      return this;
    },
  };
  return res;
}

test('Security/Auth: protect middleware rejects requests with no Authorization header (401)', async () => {
  const req = { headers: {} };
  const res = createMockRes();
  let nextCalled = false;

  await protect(req, res, () => {
    nextCalled = true;
  });

  assert.equal(nextCalled, false);
  assert.equal(res.statusCode, 401);
  assert.equal(res.body.success, false);
  assert.match(res.body.error, /no token/i);
});

test('Security/Authorization (RBAC): authorize("admin") blocks student role (403)', () => {
  const middleware = authorize('admin');
  const req = { user: { id: 'u1', role: 'student' } };
  const res = createMockRes();
  let nextCalled = false;

  middleware(req, res, () => {
    nextCalled = true;
  });

  assert.equal(nextCalled, false);
  assert.equal(res.statusCode, 403);
  assert.equal(res.body.success, false);
  assert.match(res.body.error, /not authorized/i);
});

test('Security/Authorization (RBAC): authorize("admin") allows admin role', () => {
  const middleware = authorize('admin');
  const req = { user: { id: 'a1', role: 'admin' } };
  const res = createMockRes();
  let nextCalled = false;

  middleware(req, res, () => {
    nextCalled = true;
  });

  assert.equal(nextCalled, true);
});

test('Prompt Engineering: v2 optimized prompts enforce grounding & anti-hallucination constraints', () => {
  assert.ok(PROMPTS.chat.v1_baseline.length > 0);
  assert.ok(PROMPTS.chat.v2_optimized.includes('/job-scanner'));
  assert.ok(PROMPTS.chat.v2_optimized.includes('/ats-analyzer'));
  assert.ok(PROMPTS.resume_optimizer.v2_optimized.includes('NEVER fabricate'));
  assert.ok(PROMPT_OPTIMIZATION_REPORT.comparison.v2_optimized.token_reduction_pct >= 30);
});

test('Gen AI Service: optimizeResumeBullets returns structured output cleanly even without API key', async () => {
  const prevKey = process.env.GEMINI_API_KEY;
  delete process.env.GEMINI_API_KEY;
  try {
    const result = await optimizeResumeBullets(
      '- Built Python REST APIs and deployed with Docker on AWS',
      'Looking for Python, Docker, AWS, and Kubernetes engineer'
    );
    assert.equal(result.success, true);
    assert.ok(Array.isArray(result.data.rewritten_bullets));
    assert.equal(result.data.rewritten_bullets.length, 1);
    assert.ok(result.data.matched_keywords.includes('python'));
    assert.ok(result.data.matched_keywords.includes('docker'));
    assert.ok(result.data.matched_keywords.includes('aws'));
  } finally {
    if (prevKey !== undefined) process.env.GEMINI_API_KEY = prevKey;
  }
});
