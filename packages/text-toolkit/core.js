const MAX_INPUT_LENGTH = 200_000

function requireText(value, field = 'text') {
  if (typeof value !== 'string') throw new TypeError(`${field} must be a string`)
  if (value.length > MAX_INPUT_LENGTH) {
    throw new RangeError(`${field} exceeds the ${MAX_INPUT_LENGTH} character limit`)
  }
  return value
}

function wordsOf(text) {
  const matches = text.trim().match(/[\p{L}\p{N}]+(?:['’_-][\p{L}\p{N}]+)*/gu)
  return matches ?? []
}

function segmentsOf(text) {
  return text
    .replace(/([\p{Ll}\p{N}])([\p{Lu}])/gu, '$1 $2')
    .match(/[\p{L}\p{N}]+/gu) ?? []
}

export function textStats(input) {
  const text = requireText(input)
  const lines = text.length === 0 ? 0 : text.split(/\r\n|\r|\n/u).length
  return {
    characters: [...text].length,
    charactersNoWhitespace: [...text].filter(char => !/\s/u.test(char)).length,
    words: wordsOf(text).length,
    lines,
    bytesUtf8: Buffer.byteLength(text, 'utf8'),
  }
}

export function transformText(input, mode) {
  const text = requireText(input)
  if (mode === 'upper') return text.toLocaleUpperCase()
  if (mode === 'lower') return text.toLocaleLowerCase()
  const segments = segmentsOf(text).map(segment => segment.toLocaleLowerCase())
  if (mode === 'kebab') return segments.join('-')
  if (mode === 'snake') return segments.join('_')
  if (mode === 'camel') {
    return segments.map((segment, index) => index === 0
      ? segment
      : segment.charAt(0).toLocaleUpperCase() + segment.slice(1)).join('')
  }
  if (mode === 'title') {
    return segments.map(segment => segment.charAt(0).toLocaleUpperCase() + segment.slice(1)).join(' ')
  }
  throw new TypeError(`unsupported transform mode: ${String(mode)}`)
}

function sortJson(value) {
  if (Array.isArray(value)) return value.map(sortJson)
  if (value !== null && typeof value === 'object') {
    return Object.fromEntries(Object.keys(value).sort().map(key => [key, sortJson(value[key])]))
  }
  return value
}

export function formatJson(input, indent = 2, sortKeys = false) {
  const text = requireText(input, 'json')
  if (!Number.isInteger(indent) || indent < 0 || indent > 8) {
    throw new RangeError('indent must be an integer between 0 and 8')
  }
  const parsed = JSON.parse(text)
  const value = sortKeys ? sortJson(parsed) : parsed
  return JSON.stringify(value, null, indent)
}
