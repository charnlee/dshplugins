import assert from 'node:assert/strict'
import test from 'node:test'
import { formatJson, textStats, transformText } from './core.js'

test('textStats handles Unicode, lines and UTF-8 bytes', () => {
  assert.deepEqual(textStats('你好 world\n第二行'), {
    characters: 12,
    charactersNoWhitespace: 10,
    words: 3,
    lines: 2,
    bytesUtf8: 22,
  })
})

test('transformText supports naming formats', () => {
  assert.equal(transformText('DeepSeek harness Plugin', 'kebab'), 'deep-seek-harness-plugin')
  assert.equal(transformText('hello-world plugin', 'camel'), 'helloWorldPlugin')
  assert.equal(transformText('hello_world', 'title'), 'Hello World')
})

test('formatJson formats and recursively sorts object keys', () => {
  assert.equal(formatJson('{"z":1,"a":{"d":2,"b":3}}', 2, true), [
    '{',
    '  "a": {',
    '    "b": 3,',
    '    "d": 2',
    '  },',
    '  "z": 1',
    '}',
  ].join('\n'))
  assert.throws(() => formatJson('{oops}'), SyntaxError)
})
