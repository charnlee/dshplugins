import assert from 'node:assert/strict'
import test from 'node:test'
import { csvToJson, inspectCsv, jsonToCsv, parseCsv } from './core.js'

test('parseCsv handles escaped quotes, delimiters, and newlines inside fields', () => {
  assert.deepEqual(parseCsv('name,note\r\nAda,"hello, ""DSH"""\r\nBob,"two\nlines"'), [
    ['name', 'note'],
    ['Ada', 'hello, "DSH"'],
    ['Bob', 'two\nlines'],
  ])
})

test('inspectCsv reports inconsistent physical rows', () => {
  assert.deepEqual(inspectCsv('a,b\n1,2\n3', ',', true), {
    headers: ['a', 'b'], rowCount: 2, columnCount: 2, consistent: false, inconsistentRows: [3],
  })
})

test('csvToJson deduplicates headers and rejects inconsistent rows', () => {
  assert.equal(csvToJson('name,name\nAda,Lovelace', ',', true, 0), '[{"name":"Ada","name_2":"Lovelace"}]')
  assert.throws(() => csvToJson('a,b\n1'), RangeError)
})

test('jsonToCsv preserves nested values and escapes special characters', () => {
  assert.equal(jsonToCsv('[{"name":"Ada, A.","tags":["math","code"]},{"name":"Bob","active":true}]'), [
    'name,tags,active',
    '"Ada, A.","[""math"",""code""]",',
    'Bob,,true',
  ].join('\n'))
})

test('parser rejects malformed quotes', () => {
  assert.throws(() => parseCsv('a,"unfinished'), SyntaxError)
  assert.throws(() => parseCsv('a,"ok"x'), SyntaxError)
})
