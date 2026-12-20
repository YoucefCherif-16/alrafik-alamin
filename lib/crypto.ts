import { createCipheriv, createDecipheriv, randomBytes } from 'crypto'

function key() {
  const k = process.env.ENCRYPTION_KEY
  if (!k) throw new Error('ENCRYPTION_KEY manquante dans .env')
  const b = Buffer.from(k, 'base64')
  if (b.length !== 32) throw new Error('ENCRYPTION_KEY invalide (32 octets en base64)')
  return b
}

// AES-256-GCM : iv.tag.contenu (base64)
export function encrypt(text: string) {
  const iv = randomBytes(12)
  const c = createCipheriv('aes-256-gcm', key(), iv)
  const enc = Buffer.concat([c.update(text, 'utf8'), c.final()])
  const tag = c.getAuthTag()
  return [iv, tag, enc].map((b) => b.toString('base64')).join('.')
}

export function decrypt(payload: string) {
  try {
    const [iv, tag, enc] = payload.split('.').map((s) => Buffer.from(s, 'base64'))
    const d = createDecipheriv('aes-256-gcm', key(), iv)
    d.setAuthTag(tag)
    return Buffer.concat([d.update(enc), d.final()]).toString('utf8')
  } catch {
    return '—'
  }
}