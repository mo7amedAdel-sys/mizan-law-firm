import assert from 'node:assert/strict'
import { once } from 'node:events'
import { randomBytes, randomUUID } from 'node:crypto'
import { cp, mkdtemp, rm, symlink } from 'node:fs/promises'
import { join, relative, sep } from 'node:path'
import { tmpdir } from 'node:os'
import { spawn, type ChildProcess } from 'node:child_process'
import { createServer } from 'node:net'
import { after, before, test } from 'node:test'
import bcrypt from 'bcryptjs'
import { Prisma, PrismaClient } from '@prisma/client'

const PROJECT_ROOT = process.cwd()
const TEST_DATABASE_ENV = 'MIZAN_TEST_DATABASE_URL'
const EXPECTED_DATABASE = 'mizan_auth_it_20261011'
const EXPECTED_USER = 'mizan_auth_it_runner'
const EXPECTED_HOSTS = new Set(['127.0.0.1'])
const EXPECTED_PORT = '5432'
const SESSION_COOKIE_NAME = 'admin_session'
const HTTP_TIMEOUT_MS = 10_000
const SERVER_PROBE_TIMEOUT_MS = 1_000
const MIGRATIONS = [
  '20261010000000_baseline_existing_schema',
  '20261011000000_add_admin_session_version',
] as const

type DatabaseIdentity = {
  database_name: string
  user_name: string
  schema_name: string
}

type SchemaColumn = {
  table_name: string
  column_name: string
}

type MigrationState = {
  migration_name: string
  applied: boolean
}

type Fixture = {
  ownerEmail: string
  ownerPassword: string
  editorEmail: string
  editorPassword: string
  articleId: string
}

let prisma: PrismaClient | undefined
let baseUrl = ''
let fixture: Fixture | undefined
let serverProcess: ChildProcess | undefined
let temporaryProject: string | undefined
const createdAdminIds: string[] = []
const createdArticleIds: string[] = []

function requiredEnvironment(name: string) {
  const value = process.env[name]?.trim()
  if (!value) throw new Error(name + ' must be set for the isolated integration test.')
  return value
}

function validateTestDatabaseUrl(value: string) {
  let parsed: URL
  try {
    parsed = new URL(value)
  } catch {
    throw new Error('MIZAN_TEST_DATABASE_URL must be a valid PostgreSQL URL.')
  }

  let databaseName: string
  let username: string
  try {
    databaseName = decodeURIComponent(parsed.pathname.replace(/^\/+/, ''))
    username = decodeURIComponent(parsed.username)
  } catch {
    throw new Error('MIZAN_TEST_DATABASE_URL contains invalid encoded components.')
  }

  const host = parsed.hostname.replace(/^\[|\]$/g, '')
  const schema = parsed.searchParams.get('schema')
  const schemas = parsed.searchParams.getAll('schema')

  if (databaseName === 'lawfirm') {
    throw new Error('MIZAN_TEST_DATABASE_URL is not approved for the isolated Mizan test database.')
  }

  if (
    !['postgres:', 'postgresql:'].includes(parsed.protocol) ||
    !EXPECTED_HOSTS.has(host) ||
    parsed.port !== EXPECTED_PORT ||
    username !== EXPECTED_USER ||
    databaseName !== EXPECTED_DATABASE ||
    parsed.password.length === 0 ||
    schemas.length > 1 ||
    (schema !== null && schema !== 'public') ||
    parsed.searchParams.has('options')
  ) {
    throw new Error('MIZAN_TEST_DATABASE_URL is not approved for the isolated Mizan test database.')
  }
}

async function assertTestDatabaseIdentity(client: PrismaClient) {
  let identity: DatabaseIdentity[]
  try {
    identity = await client.$queryRaw<DatabaseIdentity[]>(Prisma.sql`
      SELECT
        current_database() AS database_name,
        current_user AS user_name,
        current_schema() AS schema_name
    `)
  } catch {
    throw new Error('The isolated test database identity check failed.')
  }

  const current = identity[0]
  if (
    !current ||
    current.database_name !== EXPECTED_DATABASE ||
    current.user_name !== EXPECTED_USER ||
    current.schema_name !== 'public'
  ) {
    throw new Error('The configured database is not the approved isolated Mizan test database and user.')
  }
}

async function assertTestSchema(client: PrismaClient) {
  let columns: SchemaColumn[]
  let migrationStates: MigrationState[]

  try {
    columns = await client.$queryRaw<SchemaColumn[]>(Prisma.sql`
      SELECT table_name, column_name
      FROM information_schema.columns
      WHERE table_schema = current_schema()
        AND (
          (table_name = 'Admin' AND column_name IN ('id', 'email', 'passwordHash', 'role', 'sessionVersion'))
          OR
          (table_name = 'Article' AND column_name IN (
            'id', 'slug', 'title', 'excerpt', 'content', 'status', 'readingTime', 'authorId'
          ))
        )
    `)

    migrationStates = await client.$queryRaw<MigrationState[]>(Prisma.sql`
      SELECT
        migration_name,
        finished_at IS NOT NULL AND rolled_back_at IS NULL AS applied
      FROM "_prisma_migrations"
      WHERE migration_name IN (
        '20261010000000_baseline_existing_schema',
        '20261011000000_add_admin_session_version'
      )
    `)
  } catch {
    throw new Error('The isolated database schema or migration history could not be verified.')
  }

  const requiredColumns = [
    'Admin.id',
    'Admin.email',
    'Admin.passwordHash',
    'Admin.role',
    'Admin.sessionVersion',
    'Article.id',
    'Article.slug',
    'Article.title',
    'Article.excerpt',
    'Article.content',
    'Article.status',
    'Article.readingTime',
    'Article.authorId',
  ]
  const availableColumns = new Set(columns.map((column) => column.table_name + '.' + column.column_name))
  const hasRequiredColumns = requiredColumns.every((column) => availableColumns.has(column))
  const appliedMigrations = new Map(
    migrationStates.map((migration) => [migration.migration_name, migration.applied]),
  )
  const hasRequiredMigrations = MIGRATIONS.every((migration) => appliedMigrations.get(migration) === true)

  if (!hasRequiredColumns || !hasRequiredMigrations) {
    throw new Error('The isolated database schema is incomplete or has unapplied required migrations.')
  }
}

async function createFixture(client: PrismaClient): Promise<Fixture> {
  const suffix = randomUUID().replaceAll('-', '')
  const ownerEmail = 'mizan-it-owner-' + suffix + '@invalid.test'
  const editorEmail = 'mizan-it-editor-' + suffix + '@invalid.test'
  const ownerPassword = randomUUID()
  const editorPassword = randomUUID()

  try {
    const owner = await client.admin.create({
      data: {
        name: 'Mizan integration owner',
        email: ownerEmail,
        passwordHash: await bcrypt.hash(ownerPassword, 12),
        role: 'OWNER',
        sessionVersion: 0,
      },
    })
    createdAdminIds.push(owner.id)

    const editor = await client.admin.create({
      data: {
        name: 'Mizan integration editor',
        email: editorEmail,
        passwordHash: await bcrypt.hash(editorPassword, 12),
        role: 'EDITOR',
        sessionVersion: 0,
      },
    })
    createdAdminIds.push(editor.id)

    const article = await client.article.create({
      data: {
        slug: 'mizan-auth-it-' + suffix,
        title: 'Mizan integration test article',
        excerpt: 'Synthetic content for the isolated integration test.',
        content: 'Synthetic content for the isolated integration test only.',
        status: 'DRAFT',
        readingTime: 1,
        authorId: owner.id,
      },
    })
    createdArticleIds.push(article.id)

    return { ownerEmail, ownerPassword, editorEmail, editorPassword, articleId: article.id }
  } catch {
    throw new Error('The isolated integration fixtures could not be created.')
  }
}

function sessionCookie(response: Response) {
  const headers = response.headers as Headers & { getSetCookie?: () => string[] }
  const setCookieHeaders = headers.getSetCookie?.() ?? [response.headers.get('set-cookie') || '']
  const sessionHeader = setCookieHeaders.find((value) => value.startsWith(SESSION_COOKIE_NAME + '='))
  const match = sessionHeader?.match(new RegExp('^' + SESSION_COOKIE_NAME + '=([^;]+)'))

  if (!match) throw new Error('The login response did not provide an admin session cookie.')
  return SESSION_COOKIE_NAME + '=' + match[1]
}

async function request(path: string, init: RequestInit = {}, cookie?: string) {
  if (!serverProcess || serverProcess.exitCode !== null) {
    throw new Error('The isolated Next.js test server is not running.')
  }

  const headers = new Headers(init.headers)
  if (cookie) headers.set('cookie', cookie)

  const controller = new AbortController()
  const timeout = setTimeout(() => controller.abort(), HTTP_TIMEOUT_MS)
  try {
    return await fetch(baseUrl + path, { ...init, headers, signal: controller.signal })
  } finally {
    clearTimeout(timeout)
  }
}

async function login(email: string, password: string) {
  const response = await request('/api/admin/login', {
    method: 'POST',
    headers: { 'content-type': 'application/json' },
    body: JSON.stringify({ email, password }),
  })

  assert.equal(response.status, 200)
  return sessionCookie(response)
}

function delay(milliseconds: number) {
  return new Promise<void>((resolve) => setTimeout(resolve, milliseconds))
}

async function getAvailablePort() {
  const server = createServer()

  return new Promise<number>((resolve, reject) => {
    server.once('error', reject)
    server.listen(0, '127.0.0.1', () => {
      const address = server.address()
      const port = typeof address === 'object' && address ? address.port : undefined
      server.close((error) => {
        if (error) {
          reject(error)
        } else if (port) {
          resolve(port)
        } else {
          reject(new Error('A local test port could not be allocated.'))
        }
      })
    })
  })
}

async function probe(url: string) {
  const controller = new AbortController()
  const timeout = setTimeout(() => controller.abort(), SERVER_PROBE_TIMEOUT_MS)

  try {
    const response = await fetch(url, { signal: controller.signal })
    await response.body?.cancel()
    return response.status
  } finally {
    clearTimeout(timeout)
  }
}

function waitForChildReady(child: ChildProcess, port: number) {
  const stdout = child.stdout
  if (!stdout) return Promise.reject(new Error('The isolated Next.js server has no readiness output.'))

  return new Promise<void>((resolve, reject) => {
    let output = ''

    const cleanup = () => {
      stdout.off('data', onData)
      child.off('error', onError)
      child.off('exit', onExit)
    }
    const finish = (error?: Error) => {
      cleanup()
      if (error) reject(error)
      else resolve()
    }
    const onData = (chunk: Buffer | string) => {
      output = (output + chunk.toString()).slice(-64 * 1024)
      const portMarkers = [
        'http://127.0.0.1:' + port,
        'http://localhost:' + port,
      ]
      const hasExactPortMarker = (marker: string) => {
        const markerIndex = output.indexOf(marker)
        if (markerIndex < 0) return false
        const nextCharacter = output[markerIndex + marker.length]
        return !nextCharacter || !/[0-9]/.test(nextCharacter)
      }
      if (portMarkers.some(hasExactPortMarker)) finish()
    }
    const onError = () => finish(new Error('The isolated Next.js test server failed to start.'))
    const onExit = () => finish(new Error('The isolated Next.js test server stopped before becoming ready.'))

    stdout.on('data', onData)
    child.once('error', onError)
    child.once('exit', onExit)
  })
}

function copyFilter(source: string) {
  const relativePath = relative(PROJECT_ROOT, source)
  if (!relativePath) return true

  const segments = relativePath.split(sep)
  return !segments.some(
    (segment) =>
      segment === '.next' ||
      segment === 'node_modules' ||
      segment === '.env' ||
      segment.startsWith('.env.'),
  )
}

function isolatedServerEnvironment(databaseUrl: string, port: number): NodeJS.ProcessEnv {
  const environment: NodeJS.ProcessEnv = { NODE_ENV: 'development' }
  for (const name of ['PATH', 'PATHEXT', 'SystemRoot', 'WINDIR', 'TEMP', 'TMP']) {
    const value = process.env[name]
    if (value) environment[name] = value
  }

  return {
    ...environment,
    NODE_ENV: 'development',
    DATABASE_URL: databaseUrl,
    AUTH_SECRET: randomBytes(32).toString('base64url'),
    NEXT_TELEMETRY_DISABLED: '1',
    NODE_PATH: join(PROJECT_ROOT, 'node_modules'),
    PORT: String(port),
  }
}

async function waitForServer(url: string) {
  for (let attempt = 0; attempt < 60; attempt += 1) {
    if (serverProcess?.exitCode !== null && serverProcess?.exitCode !== undefined) {
      throw new Error('The isolated Next.js test server stopped before becoming ready.')
    }

    try {
      const status = await probe(url)
      if (status >= 200 && status < 400) return
    } catch {
      // The development server can reject probes while compiling the first request.
    }

    await delay(500)
  }

  throw new Error('The isolated Next.js test server did not become ready in time.')
}

async function startIsolatedServer(databaseUrl: string) {
  const temporaryPath = await mkdtemp(join(tmpdir(), 'mizan-auth-it-'))
  temporaryProject = temporaryPath

  try {
    await cp(PROJECT_ROOT, temporaryPath, { recursive: true, filter: copyFilter })
    await symlink(
      join(PROJECT_ROOT, 'node_modules'),
      join(temporaryPath, 'node_modules'),
      process.platform === 'win32' ? 'junction' : 'dir',
    )

    const port = await getAvailablePort()
    const nextBin = join(PROJECT_ROOT, 'node_modules', 'next', 'dist', 'bin', 'next')
    const child = spawn(
      process.execPath,
      [nextBin, 'dev', '--hostname', '127.0.0.1', '--port', String(port)],
      {
        cwd: temporaryPath,
        env: isolatedServerEnvironment(databaseUrl, port),
        stdio: ['ignore', 'pipe', 'pipe'],
        windowsHide: true,
      },
    )
    serverProcess = child
    child.stderr?.resume()
    baseUrl = 'http://127.0.0.1:' + port

    await waitForChildReady(child, port)
    child.stdout?.resume()
    await waitForServer(baseUrl + '/')
  } catch {
    await stopIsolatedServer().catch(() => undefined)
    if (temporaryProject) {
      await rm(temporaryProject, { recursive: true, force: true }).catch(() => undefined)
      temporaryProject = undefined
    }
    throw new Error('The isolated Next.js test server could not be started safely.')
  }
}

async function stopIsolatedServer() {
  const child = serverProcess
  serverProcess = undefined
  if (!child || child.exitCode !== null || child.pid === undefined) return

  if (process.platform === 'win32') {
    const killer = spawn('taskkill.exe', ['/PID', String(child.pid), '/T', '/F'], {
      stdio: 'ignore',
      windowsHide: true,
    })
    await once(killer, 'exit').catch(() => undefined)
    if (child.exitCode === null) {
      await Promise.race([once(child, 'exit').catch(() => undefined), delay(2_000)])
    }
    return
  }

  child.kill('SIGTERM')
  await Promise.race([once(child, 'exit').catch(() => undefined), delay(2_000)])
}

before(async () => {
  const databaseUrl = requiredEnvironment(TEST_DATABASE_ENV)
  validateTestDatabaseUrl(databaseUrl)

  prisma = new PrismaClient({ datasources: { db: { url: databaseUrl } } })
  await assertTestDatabaseIdentity(prisma)
  await assertTestSchema(prisma)
  fixture = await createFixture(prisma)
  await startIsolatedServer(databaseUrl)
})

after(async () => {
  await stopIsolatedServer()

  try {
    if (prisma) {
      await assertTestDatabaseIdentity(prisma)

      if (createdArticleIds.length > 0) {
        await prisma.article.deleteMany({ where: { id: { in: createdArticleIds } } })
      }
      if (createdAdminIds.length > 0) {
        await prisma.admin.deleteMany({ where: { id: { in: createdAdminIds } } })
      }
    }
  } catch {
    throw new Error('The isolated integration fixtures could not be cleaned up safely.')
  } finally {
    await prisma?.$disconnect().catch(() => undefined)
    prisma = undefined

    if (temporaryProject) {
      await rm(temporaryProject, { recursive: true, force: true }).catch(() => undefined)
      temporaryProject = undefined
    }
  }
})

test('verifies login, logout revocation, and OWNER/EDITOR article permissions over HTTP', async () => {
  assert.ok(prisma)
  assert.ok(fixture)

  const unauthenticated = await request('/api/admin/analytics')
  assert.equal(unauthenticated.status, 401)

  const ownerCookie = await login(fixture.ownerEmail, fixture.ownerPassword)
  const allowed = await request('/api/admin/analytics', {}, ownerCookie)
  assert.equal(allowed.status, 200)

  const logout = await request('/api/admin/logout', { method: 'POST' }, ownerCookie)
  assert.equal(logout.status, 200)

  const revoked = await request('/api/admin/analytics', {}, ownerCookie)
  assert.equal(revoked.status, 401)

  const freshOwnerCookie = await login(fixture.ownerEmail, fixture.ownerPassword)
  const freshSession = await request('/api/admin/analytics', {}, freshOwnerCookie)
  assert.equal(freshSession.status, 200)

  const editorCookie = await login(fixture.editorEmail, fixture.editorPassword)
  const editorDelete = await request(
    '/api/articles/' + fixture.articleId,
    { method: 'DELETE' },
    editorCookie,
  )
  assert.equal(editorDelete.status, 403)

  const afterEditorAttempt = await prisma.article.findUnique({ where: { id: fixture.articleId } })
  assert.ok(afterEditorAttempt)

  const ownerDelete = await request(
    '/api/articles/' + fixture.articleId,
    { method: 'DELETE' },
    freshOwnerCookie,
  )
  assert.equal(ownerDelete.status, 200)

  const afterOwnerDelete = await prisma.article.findUnique({ where: { id: fixture.articleId } })
  assert.equal(afterOwnerDelete, null)
})
