export class RateLimitError extends Error {
  readonly retryAfterSeconds: number

  constructor(message: string, retryAfterSeconds: number) {
    super(message)
    this.name = 'RateLimitError'
    this.retryAfterSeconds = retryAfterSeconds
  }
}

export interface RateLimitOptions {
  maxRequests: number
  windowMs: number
  message?: string
}

const STORAGE_PREFIX = 'mira:rl:'
const memoryFallback = new Map<string, number[]>()

export function formatRetryAfter(seconds: number): string {
  if (seconds < 60) {
    return `${seconds} ${seconds === 1 ? 'segundo' : 'segundos'}`
  }
  const minutes = Math.ceil(seconds / 60)
  return `${minutes} ${minutes === 1 ? 'minuto' : 'minutos'}`
}

function readTimestamps(storageKey: string): number[] {
  if (typeof window !== 'undefined') {
    try {
      const raw = window.localStorage.getItem(storageKey)
      if (!raw) return []
      const parsed = JSON.parse(raw) as unknown
      if (Array.isArray(parsed)) {
        return parsed.filter((item): item is number => typeof item === 'number')
      }
      return []
    } catch {
      // Fall back to in-memory store when localStorage is unavailable
    }
  }
  return memoryFallback.get(storageKey) ?? []
}

function writeTimestamps(storageKey: string, timestamps: number[]): void {
  if (typeof window !== 'undefined') {
    try {
      window.localStorage.setItem(storageKey, JSON.stringify(timestamps))
      return
    } catch {
      // Fall back to in-memory store when localStorage is unavailable
    }
  }
  memoryFallback.set(storageKey, timestamps)
}

export function assertRateLimit(key: string, options: RateLimitOptions): void {
  const { maxRequests, windowMs, message } = options
  const storageKey = `${STORAGE_PREFIX}${key}`
  const now = Date.now()
  const cutoff = now - windowMs

  const recent = readTimestamps(storageKey).filter((ts) => ts > cutoff)

  if (recent.length >= maxRequests) {
    const oldest = recent[0] ?? now
    const retryAfterSeconds = Math.max(1, Math.ceil((oldest + windowMs - now) / 1000))
    const waitLabel = formatRetryAfter(retryAfterSeconds)
    throw new RateLimitError(
      message ??
        `Muitas tentativas seguidas. Aguarde ${waitLabel} antes de tentar novamente.`,
      retryAfterSeconds,
    )
  }

  recent.push(now)
  writeTimestamps(storageKey, recent)
}
