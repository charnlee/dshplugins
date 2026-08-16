const ISO_WITH_ZONE = /^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}(?::\d{2}(?:\.\d{1,9})?)?(?:Z|[+-]\d{2}:\d{2})$/u
const UNITS = {
  milliseconds: 1,
  seconds: 1_000,
  minutes: 60_000,
  hours: 3_600_000,
  days: 86_400_000,
}

export function validateTimeZone(timeZone) {
  if (typeof timeZone !== 'string' || timeZone.length === 0 || timeZone.length > 100) {
    throw new TypeError('timeZone must be a non-empty IANA time zone string')
  }
  try {
    return new Intl.DateTimeFormat('en-US', { timeZone }).resolvedOptions().timeZone
  } catch (error) {
    throw new RangeError(`invalid IANA time zone: ${timeZone}`, { cause: error })
  }
}

function parseInstant(timestamp, field = 'timestamp') {
  if (typeof timestamp !== 'string' || !ISO_WITH_ZONE.test(timestamp)) {
    throw new TypeError(`${field} must be an ISO 8601 timestamp with Z or a numeric UTC offset`)
  }
  const milliseconds = Date.parse(timestamp)
  if (!Number.isFinite(milliseconds)) throw new RangeError(`${field} is not a valid date`)
  return milliseconds
}

export function timeInZone(timestamp, timeZone) {
  const canonicalZone = validateTimeZone(timeZone)
  const milliseconds = typeof timestamp === 'number' ? timestamp : parseInstant(timestamp)
  if (!Number.isFinite(milliseconds)) throw new RangeError('timestamp must be finite')
  const date = new Date(milliseconds)
  const parts = new Intl.DateTimeFormat('en-CA', {
    timeZone: canonicalZone,
    year: 'numeric',
    month: '2-digit',
    day: '2-digit',
    hour: '2-digit',
    minute: '2-digit',
    second: '2-digit',
    hourCycle: 'h23',
    timeZoneName: 'longOffset',
  }).formatToParts(date)
  const map = Object.fromEntries(parts.map(part => [part.type, part.value]))
  const rawOffset = map.timeZoneName === 'GMT' ? '+00:00' : map.timeZoneName.replace(/^GMT/u, '')
  return {
    isoInstant: date.toISOString(),
    localDateTime: `${map.year}-${map.month}-${map.day}T${map.hour}:${map.minute}:${map.second}${rawOffset}`,
    timeZone: canonicalZone,
    unixMilliseconds: milliseconds,
  }
}

export function timeDifference(start, end, unit = 'seconds') {
  const divisor = UNITS[unit]
  if (divisor === undefined) throw new TypeError(`unsupported duration unit: ${String(unit)}`)
  const startMs = parseInstant(start, 'start')
  const endMs = parseInstant(end, 'end')
  const milliseconds = endMs - startMs
  return {
    value: milliseconds / divisor,
    unit,
    milliseconds,
    direction: milliseconds === 0 ? 'equal' : milliseconds > 0 ? 'after' : 'before',
  }
}
