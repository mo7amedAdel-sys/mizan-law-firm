/**
 * Minimal in-memory rate limiter.
 * The Map is process-local and provides no distributed protection.
 *
 * This is sufficient for a single-instance deployment. If you deploy to a
 * multi-instance / serverless environment (e.g. Vercel with multiple
 * regions), replace this with a shared store such as Upstash Redis so
 * limits are enforced consistently across instances.
 */

type Bucket = { count: number; resetAt: number }
const buckets = new Map<string, Bucket>()

export function rateLimit(key: string, limit: number, windowMs: number): { ok: boolean; remaining: number } {
  const now = Date.now()
  const bucket = buckets.get(key)

  if (!bucket || now > bucket.resetAt) {
    buckets.set(key, { count: 1, resetAt: now + windowMs })
    return { ok: true, remaining: limit - 1 }
  }

  if (bucket.count >= limit) {
    return { ok: false, remaining: 0 }
  }

  bucket.count += 1
  return { ok: true, remaining: limit - bucket.count }
}

export function getClientKey(req: Request) {
  const fwd = req.headers.get('x-forwarded-for')
  return fwd?.split(',')[0]?.trim() || 'unknown'
}
