import { defineTool } from '@deepseek-ai/dsh-tools'
import { base64Codec, hashText, inspectUrl, urlCodec } from './core.js'

export { base64Codec, hashText, inspectUrl, urlCodec } from './core.js'
export const name = 'dshhub-encoding-toolkit'
export const inject = ['tools']

const textOutput = {
  schema: { type: 'string' },
  render: (_args, value) => [{ type: 'text', text: value }],
}

export function apply(ctx) {
  ctx.tools.register(defineTool({
    name: 'text_hash',
    description: '计算 UTF-8 文本的 SHA-256、SHA-512、SHA-1 或 MD5 摘要。SHA-1/MD5 仅用于兼容校验，不能用于安全签名。',
    parameters: {
      text: { type: 'string', required: true, description: '需要计算摘要的文本。' },
      algorithm: { type: 'string', required: true, enum: ['sha256', 'sha512', 'sha1', 'md5'], description: '哈希算法。' },
      outputEncoding: { type: 'string', enum: ['hex', 'base64'], description: '输出编码，默认 hex。' },
    },
    output: textOutput,
    execute: async args => hashText(args.text, args.algorithm, args.outputEncoding ?? 'hex'),
    presentCall: args => ({ card: 'generic', title: `计算 ${args.algorithm.toUpperCase()}`, kind: 'other' }),
  }))

  ctx.tools.register(defineTool({
    name: 'base64_codec',
    description: '在 UTF-8 文本和标准 Base64 或 URL-safe Base64 之间编码、解码；无效输入会明确报错。',
    parameters: {
      input: { type: 'string', required: true, description: '要编码的 UTF-8 文本或要解码的 Base64。' },
      operation: { type: 'string', required: true, enum: ['encode', 'decode'], description: '编码或解码。' },
      urlSafe: { type: 'boolean', description: '是否使用 URL-safe Base64，默认 false。' },
    },
    output: textOutput,
    execute: async args => base64Codec(args.input, args.operation, args.urlSafe ?? false),
    presentCall: args => ({ card: 'generic', title: `Base64 ${args.operation === 'encode' ? '编码' : '解码'}`, kind: 'other' }),
  }))

  ctx.tools.register(defineTool({
    name: 'url_codec',
    description: '执行 URI 或 URI 组件的百分号编码与解码，适合构造查询参数和排查编码问题。',
    parameters: {
      input: { type: 'string', required: true, description: '需要处理的文本或 URL。' },
      operation: {
        type: 'string', required: true,
        enum: ['encode_component', 'decode_component', 'encode_uri', 'decode_uri'],
        description: '编码/解码完整 URI 或单个 URI 组件。',
      },
    },
    output: textOutput,
    execute: async args => urlCodec(args.input, args.operation),
    presentCall: args => ({ card: 'generic', title: `URL ${args.operation}`, kind: 'other' }),
  }))

  ctx.tools.register(defineTool({
    name: 'url_inspect',
    description: '解析绝对 URL 的协议、主机、端口、路径、重复查询参数和片段；不会访问该地址，也不会返回密码。',
    parameters: {
      url: { type: 'string', required: true, description: '需要解析的绝对 URL。' },
    },
    output: {
      schema: {
        type: 'object', additionalProperties: false,
        properties: {
          href: { type: 'string', required: true },
          protocol: { type: 'string', required: true },
          username: { type: 'string', required: true },
          passwordPresent: { type: 'boolean', required: true },
          hostname: { type: 'string', required: true },
          port: { type: 'string', required: true },
          pathname: { type: 'string', required: true },
          query: {
            type: 'array', required: true,
            items: {
              type: 'object', additionalProperties: false,
              properties: { key: { type: 'string', required: true }, value: { type: 'string', required: true } },
            },
          },
          hash: { type: 'string', required: true },
        },
      },
      render: (_args, value) => [{ type: 'text', text: `${value.protocol}//${value.hostname}${value.port ? `:${value.port}` : ''}${value.pathname}；查询参数 ${value.query.length} 个。` }],
    },
    execute: async args => inspectUrl(args.url),
    presentCall: () => ({ card: 'generic', title: '解析 URL', kind: 'other' }),
  }))
}
