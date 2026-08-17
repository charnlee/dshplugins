const MAX_INPUT_LENGTH = 1_000_000
const MAX_ROWS = 10_000
const MAX_COLUMNS = 200
const DELIMITERS = new Set([',', ';', '\t', '|'])

function validateDelimiter(delimiter) {
  if (!DELIMITERS.has(delimiter)) {
    throw new TypeError('delimiter must be one of comma, semicolon, tab, or pipe')
  }
  return delimiter
}

function requireSizedText(value, field) {
  if (typeof value !== 'string') throw new TypeError(`${field} must be a string`)
  if (value.length > MAX_INPUT_LENGTH) {
    throw new RangeError(`${field} exceeds the ${MAX_INPUT_LENGTH} character limit`)
  }
  return value
}

/** RFC 4180-style parser with configurable delimiter and strict quote handling. */
export function parseCsv(input, delimiter = ',') {
  const text = requireSizedText(input, 'csv')
  validateDelimiter(delimiter)
  if (text.length === 0) return []

  const rows = []
  let row = []
  let field = ''
  let quoted = false
  let afterQuote = false

  const pushField = () => {
    row.push(field)
    field = ''
    afterQuote = false
    if (row.length > MAX_COLUMNS) throw new RangeError(`CSV exceeds the ${MAX_COLUMNS} column limit`)
  }
  const pushRow = () => {
    pushField()
    rows.push(row)
    row = []
    if (rows.length > MAX_ROWS) throw new RangeError(`CSV exceeds the ${MAX_ROWS} row limit`)
  }

  for (let index = 0; index < text.length; index++) {
    const char = text[index]
    if (quoted) {
      if (char === '"') {
        if (text[index + 1] === '"') {
          field += '"'
          index++
        } else {
          quoted = false
          afterQuote = true
        }
      } else {
        field += char
      }
      continue
    }
    if (afterQuote && char !== delimiter && char !== '\r' && char !== '\n') {
      throw new SyntaxError(`unexpected character after closing quote at position ${index}`)
    }
    if (char === '"') {
      if (field.length !== 0) throw new SyntaxError(`unexpected quote at position ${index}`)
      quoted = true
    } else if (char === delimiter) {
      pushField()
    } else if (char === '\r' || char === '\n') {
      if (char === '\r' && text[index + 1] === '\n') index++
      pushRow()
    } else {
      field += char
    }
  }
  if (quoted) throw new SyntaxError('unterminated quoted CSV field')
  if (field.length > 0 || row.length > 0 || text.endsWith(delimiter)) pushRow()
  return rows
}

function deduplicateHeaders(headers) {
  const counts = new Map()
  return headers.map((raw, index) => {
    const base = raw.trim() || `column_${index + 1}`
    const count = (counts.get(base) ?? 0) + 1
    counts.set(base, count)
    return count === 1 ? base : `${base}_${count}`
  })
}

export function inspectCsv(input, delimiter = ',', hasHeader = true) {
  const rows = parseCsv(input, delimiter)
  if (rows.length === 0) {
    return { headers: [], rowCount: 0, columnCount: 0, consistent: true, inconsistentRows: [] }
  }
  const expected = rows[0].length
  const inconsistentRows = []
  for (let index = 1; index < rows.length; index++) {
    if (rows[index].length !== expected && inconsistentRows.length < 100) {
      inconsistentRows.push(index + 1)
    }
  }
  return {
    headers: hasHeader ? deduplicateHeaders(rows[0]) : Array.from({ length: expected }, (_, i) => `column_${i + 1}`),
    rowCount: Math.max(0, rows.length - (hasHeader ? 1 : 0)),
    columnCount: expected,
    consistent: inconsistentRows.length === 0,
    inconsistentRows,
  }
}

export function csvToJson(input, delimiter = ',', hasHeader = true, indent = 2) {
  if (!Number.isInteger(indent) || indent < 0 || indent > 8) {
    throw new RangeError('indent must be an integer between 0 and 8')
  }
  const rows = parseCsv(input, delimiter)
  if (rows.length === 0) return '[]'
  const width = rows[0].length
  const headers = hasHeader
    ? deduplicateHeaders(rows[0])
    : Array.from({ length: width }, (_, index) => `column_${index + 1}`)
  const data = rows.slice(hasHeader ? 1 : 0).map((row, index) => {
    if (row.length !== width) {
      throw new RangeError(`row ${index + (hasHeader ? 2 : 1)} has ${row.length} columns; expected ${width}`)
    }
    return Object.fromEntries(headers.map((header, column) => [header, row[column]]))
  })
  return JSON.stringify(data, null, indent)
}

function escapeCsv(value, delimiter) {
  const text = value === null || value === undefined
    ? ''
    : typeof value === 'object' ? JSON.stringify(value) : String(value)
  return /["\r\n]/u.test(text) || text.includes(delimiter)
    ? `"${text.replaceAll('"', '""')}"`
    : text
}

export function jsonToCsv(input, delimiter = ',') {
  const text = requireSizedText(input, 'json')
  validateDelimiter(delimiter)
  const value = JSON.parse(text)
  if (!Array.isArray(value)) throw new TypeError('JSON root must be an array of objects')
  if (value.length > MAX_ROWS) throw new RangeError(`JSON exceeds the ${MAX_ROWS} row limit`)
  if (value.length === 0) return ''
  if (value.some(item => item === null || Array.isArray(item) || typeof item !== 'object')) {
    throw new TypeError('every JSON array item must be an object')
  }
  const headers = [...new Set(value.flatMap(item => Object.keys(item)))]
  if (headers.length > MAX_COLUMNS) throw new RangeError(`JSON exceeds the ${MAX_COLUMNS} column limit`)
  const lines = [headers.map(header => escapeCsv(header, delimiter)).join(delimiter)]
  for (const item of value) {
    lines.push(headers.map(header => escapeCsv(item[header], delimiter)).join(delimiter))
  }
  return lines.join('\n')
}
