const hits = new Map<string, number[]>()

// حدّ بسيط في الذاكرة (يكفي كحماية أساسية)
export function rateLimit(key: string, max: number, windowMs: number) {
  const now = Date.now()
  const arr = (hits.get(key) || []).filter((t) => now - t < windowMs)
  if (arr.length >= max) {
    hits.set(key, arr)
    return false
  }
  arr.push(now)
  hits.set(key, arr)
  return true
}

export function clientIp(req: Request) {
  return req.headers.get('x-forwarded-for')?.split(',')[0].trim() || 'local'
}