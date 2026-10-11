import assert from 'node:assert/strict'
import { after, beforeEach, mock, test } from 'node:test'
import { SignJWT } from 'jose'

const TEST_SECRET = 'mizan-auth-unit-test-secret-32-bytes'
const TEST_TOKEN_ADMIN_ID = 'unit-test-admin'
const TEST_TOKEN_EMAIL = 'unit-test@example.invalid'
const TEST_SESSION_VERSION = 7

process.env.AUTH_SECRET = TEST_SECRET

let cookieValue: string | undefined
let findUnique: (args: unknown) => Promise<{ sessionVersion: number } | null>

mock.module('next/headers', {
  namedExports: {
    cookies: () => ({
      get: () => (cookieValue ? { value: cookieValue } : undefined),
    }),
  },
})

mock.module('@/lib/db', {
  namedExports: {
    db: {
      admin: {
        findUnique: (args: unknown) => findUnique(args),
      },
      contactMessage: {
        findMany: async () => [],
        count: async () => 0,
      },
      consultation: {
        findMany: async () => [],
        count: async () => 0,
      },
      analyticsEvent: {
        findMany: async () => [],
        groupBy: async () => [],
      },
    },
  },
})

const authModule = import('../lib/auth')
const leadsRoute = import('../app/api/admin/leads/route')
const analyticsRoute = import('../app/api/admin/analytics/route')
const insightsRoute = import('../app/api/admin/insights/route')

async function createTestToken(sessionVersion = TEST_SESSION_VERSION, role: 'OWNER' | 'EDITOR' = 'OWNER') {
  return new SignJWT({
    adminId: TEST_TOKEN_ADMIN_ID,
    email: TEST_TOKEN_EMAIL,
    role,
    sessionVersion,
  })
    .setProtectedHeader({ alg: 'HS256' })
    .setIssuedAt()
    .setExpirationTime('5m')
    .sign(new TextEncoder().encode(TEST_SECRET))
}

beforeEach(() => {
  cookieValue = undefined
  findUnique = async () => ({ sessionVersion: TEST_SESSION_VERSION })
})

after(() => {
  delete process.env.AUTH_SECRET
  mock.restoreAll()
})

test('rejects a missing session cookie', async () => {
  const { getSession } = await authModule
  assert.equal(await getSession(), null)
})

test('rejects an invalid token', async () => {
  const { getSession } = await authModule
  cookieValue = 'synthetic-invalid-token'
  assert.equal(await getSession(), null)
})

test('accepts a valid token when the session version matches', async () => {
  const { getSession } = await authModule
  cookieValue = await createTestToken()

  assert.deepEqual(await getSession(), {
    adminId: TEST_TOKEN_ADMIN_ID,
    email: TEST_TOKEN_EMAIL,
    role: 'OWNER',
    sessionVersion: TEST_SESSION_VERSION,
  })
})

test('rejects a valid token when the session version differs', async () => {
  const { getSession } = await authModule
  cookieValue = await createTestToken()
  findUnique = async () => ({ sessionVersion: TEST_SESSION_VERSION + 1 })

  assert.equal(await getSession(), null)
})

test('fails closed when the database lookup fails', async () => {
  const { getSession } = await authModule
  cookieValue = await createTestToken()
  findUnique = async () => {
    throw new Error('synthetic database failure')
  }

  assert.equal(await getSession(), null)
})

test('rejects a revoked session in all affected admin handlers', async () => {
  cookieValue = await createTestToken()
  findUnique = async () => ({ sessionVersion: TEST_SESSION_VERSION + 1 })

  const [{ GET: getLeads }, { GET: getAnalytics }, { GET: getInsights }] = await Promise.all([
    leadsRoute,
    analyticsRoute,
    insightsRoute,
  ])

  const responses = await Promise.all([
    getLeads(new Request('http://localhost/api/admin/leads')),
    getAnalytics(),
    getInsights(),
  ])

  for (const response of responses) {
    assert.equal(response.status, 401)
    assert.deepEqual(await response.json(), { error: 'غير مصرح.' })
  }
})

test('keeps a valid session working in all affected admin handlers', async () => {
  cookieValue = await createTestToken(TEST_SESSION_VERSION, 'EDITOR')
  findUnique = async () => ({ sessionVersion: TEST_SESSION_VERSION })
  process.env.AI_API_KEY = ''

  const [{ GET: getLeads }, { GET: getAnalytics }, { GET: getInsights }] = await Promise.all([
    leadsRoute,
    analyticsRoute,
    insightsRoute,
  ])

  const [leadsResponse, analyticsResponse, insightsResponse] = await Promise.all([
    getLeads(new Request('http://localhost/api/admin/leads')),
    getAnalytics(),
    getInsights(),
  ])

  assert.equal(leadsResponse.status, 200)
  assert.deepEqual(await leadsResponse.json(), { leads: [] })
  assert.equal(analyticsResponse.status, 200)
  assert.equal(insightsResponse.status, 200)
  assert.deepEqual(await insightsResponse.json(), {
    insight: 'تحليل الذكاء الاصطناعي غير مفعّل. أضف AI_API_KEY في متغيرات البيئة لتفعيل هذه الميزة.',
    generated: false,
  })
})
