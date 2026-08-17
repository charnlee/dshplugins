import { createHash } from 'node:crypto'

const MAX_TEXT_LENGTH = 5_000_000
const HASH_ALGORITHMS = new Set(['sha256', 'sha512', 'sha1', 'md5'])

function requireText(value, field = 'text') {
  if (typeof value !== 'string') throw new TypeError(`${field} must be a string`)
  if (value.length > MAX_TEXT_LENGTH) {
    throw new RangeError(`${field} exceeds the ${MAX_TEXT_LENGTH} character limit`)
  }
  return value
}

export function hashText(input, algorithm = 'sha256', outputEncoding = 'hex') {
  const text = requireText(input)
  if (!HASH_ALGORITHMS.has(algorithm)) throw new TypeError(`unsupported hash algorithm: ${algorithm}`)
  if (outputEncoding !== 'hex' && outputEncoding !== 'base64') {
    throw new TypeError('outputEncoding must be hex or base64')
  }
  return createHash(algorithm).update(text, 'utf8').digest(outputEncoding)
}

function toUrlSafe(base64) {
  return base64.replaceAll('+', '-').replaceAll('/', '_').replace(/=+$/u, '')
}

function normalizedBase64(input, urlSafe) {
  const compact = requireText(input, 'input').replace(/\s+/gu, '')
  const standard = urlSafe ? compact.replaceAll('-', '+').replaceAll('_', '/') : compact
  if (!/^[A-Za-z0-9+/]*={0,2}$/u.test(standard) || standard.length % 4 === 1) {
    throw new SyntaxError('invalid Base64 input')
  }
  const withoutPadding = standard.replace(/=+$/u, '')
  return withoutPadding + '='.repeat((4 - withoutPadding.length % 4) % 4)
}

export function base64Codec(input, operation, urlSafe = false) {
  const text = requireText(input, 'input')
  if (operation === 'encode') {
    const encoded = Buffer.from(text, 'utf8').toString('base64')
    return urlSafe ? toUrlSafe(encoded) : encoded
  }
  if (operation !== 'decode') throw new TypeError('operation must be encode or decode')
  const normalized = normalizedBase64(text, urlSafe)
  const bytes = Buffer.from(normalized, 'base64')
  const canonical = bytes.toString('base64')
  if (canonical.replace(/=+$/u, '') !== normalized.replace(/=+$/u, '')) {
    throw new SyntaxError('invalid Base64 input')
  }
  try {
    return new TextDecoder('utf-8', { fatal: true }).decode(bytes)
  } catch (error) {
    throw new TypeError('decoded bytes are not valid UTF-8 text', { cause: error })
  }
}

export function urlCodec(input, operation) {
  const text = requireText(input, 'input')
  try {
    if (operation === 'encode_component') return encodeURIComponent(text)
    if (operation === 'decode_component') return decodeURIComponent(text)
    if (operation === 'encode_uri') return encodeURI(text)
    if (operation === 'decode_uri') return decodeURI(text)
  } catch (error) {
    throw new SyntaxError(`invalid URL encoding: ${error.message}`, { cause: error })
  }
  throw new TypeError(`unsupported URL operation: ${String(operation)}`)
}

export function inspectUrl(input) {
  const text = requireText(input, 'url')
  let url
  try {
    url = new URL(text)
  } catch (error) {
    throw new SyntaxError('url must be an absolute URL', { cause: error })
  }
  const safeUrl = new URL(url.href)
  safeUrl.password = ''
  return {
    href: safeUrl.href,
    protocol: url.protocol,
    username: url.username,
    passwordPresent: url.password.length > 0,
    hostname: url.hostname,
    port: url.port,
    pathname: url.pathname,
    query: [...url.searchParams].map(([key, value]) => ({ key, value })),
    hash: url.hash,
  }
}
