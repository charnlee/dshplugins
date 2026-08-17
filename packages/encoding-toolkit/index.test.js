import assert from 'node:assert/strict'
import test from 'node:test'
import { base64Codec, hashText, inspectUrl, urlCodec } from './core.js'

test('hashText produces known SHA-256 and MD5 digests', () => {
  assert.equal(hashText('hello', 'sha256'), '2cf24dba5fb0a30e26e83b2ac5b9e29e1b161e5c1fa7425e73043362938b9824')
  assert.equal(hashText('hello', 'md5'), '5d41402abc4b2a76b9719d911017c592')
})

test('base64Codec round-trips Unicode and URL-safe input', () => {
  const encoded = base64Codec('你好 DSH?', 'encode', true)
  assert.equal(encoded, '5L2g5aW9IERTSD8')
  assert.equal(base64Codec(encoded, 'decode', true), '你好 DSH?')
  assert.throws(() => base64Codec('***', 'decode'), SyntaxError)
})

test('urlCodec distinguishes whole URI and component encoding', () => {
  assert.equal(urlCodec('a/b c', 'encode_component'), 'a%2Fb%20c')
  assert.equal(urlCodec('https://example.com/a b?q=你好', 'encode_uri'), 'https://example.com/a%20b?q=%E4%BD%A0%E5%A5%BD')
  assert.equal(urlCodec('a%2Fb%20c', 'decode_component'), 'a/b c')
})

test('inspectUrl preserves duplicate query parameters without exposing password', () => {
  assert.deepEqual(inspectUrl('https://ada:secret@example.com:8443/a?tag=x&tag=y#top'), {
    href: 'https://ada@example.com:8443/a?tag=x&tag=y#top',
    protocol: 'https:', username: 'ada', passwordPresent: true, hostname: 'example.com', port: '8443',
    pathname: '/a', query: [{ key: 'tag', value: 'x' }, { key: 'tag', value: 'y' }], hash: '#top',
  })
})
