import assert from 'node:assert/strict'
import test from 'node:test'
import { timeDifference, timeInZone, validateTimeZone } from './core.js'

test('validateTimeZone accepts IANA zones and rejects invalid values', () => {
  assert.equal(validateTimeZone('Asia/Shanghai'), 'Asia/Shanghai')
  assert.throws(() => validateTimeZone('Mars/Olympus'), RangeError)
})

test('timeInZone converts an instant to Shanghai time', () => {
  assert.deepEqual(timeInZone('2026-08-17T00:00:00Z', 'Asia/Shanghai'), {
    isoInstant: '2026-08-17T00:00:00.000Z',
    localDateTime: '2026-08-17T08:00:00+08:00',
    timeZone: 'Asia/Shanghai',
    unixMilliseconds: 1786924800000,
  })
})

test('timeDifference compares absolute instants', () => {
  assert.deepEqual(
    timeDifference('2026-08-17T08:00:00+08:00', '2026-08-18T00:00:00Z', 'hours'),
    { value: 24, unit: 'hours', milliseconds: 86_400_000, direction: 'after' },
  )
  assert.throws(() => timeDifference('2026-08-17 08:00', '2026-08-18T00:00:00Z'), TypeError)
})
