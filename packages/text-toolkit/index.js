/**
 * Safe, deterministic text utilities for DeepSeek Harness.
 * Named exports preserve Cordis loader metadata.
 */

import { defineTool } from '@deepseek-ai/dsh-tools'
import { formatJson, textStats, transformText } from './core.js'

export { formatJson, textStats, transformText } from './core.js'

export const name = 'dshhub-text-toolkit'
export const inject = ['tools']

const textOutput = {
  schema: { type: 'string' },
  render: (_args, value) => [{ type: 'text', text: value }],
}

export function apply(ctx) {
  ctx.tools.register(defineTool({
    name: 'text_stats',
    description: '统计文本的字符数、非空白字符数、单词数、行数和 UTF-8 字节数。',
    parameters: {
      text: { type: 'string', required: true, description: '需要统计的文本，最多 200000 个字符。' },
    },
    output: {
      schema: {
        type: 'object',
        additionalProperties: false,
        properties: {
          characters: { type: 'integer', required: true },
          charactersNoWhitespace: { type: 'integer', required: true },
          words: { type: 'integer', required: true },
          lines: { type: 'integer', required: true },
          bytesUtf8: { type: 'integer', required: true },
        },
      },
      render: (_args, value) => [{
        type: 'text',
        text: `字符 ${value.characters}，非空白字符 ${value.charactersNoWhitespace}，单词 ${value.words}，行 ${value.lines}，UTF-8 字节 ${value.bytesUtf8}。`,
      }],
    },
    execute: async args => textStats(args.text),
    presentCall: args => ({ card: 'generic', title: '统计文本', kind: 'other', rawInput: args.text }),
  }))

  ctx.tools.register(defineTool({
    name: 'text_transform',
    description: '把文本转换成大写、小写、标题、camelCase、snake_case 或 kebab-case。',
    parameters: {
      text: { type: 'string', required: true, description: '需要转换的文本。' },
      mode: {
        type: 'string',
        required: true,
        enum: ['upper', 'lower', 'title', 'camel', 'snake', 'kebab'],
        description: '目标格式。',
      },
    },
    output: textOutput,
    execute: async args => transformText(args.text, args.mode),
    presentCall: args => ({ card: 'generic', title: `转换文本：${args.mode}`, kind: 'other', rawInput: args.text }),
  }))

  ctx.tools.register(defineTool({
    name: 'json_format',
    description: '校验并格式化 JSON；可指定缩进并递归排序对象键。',
    parameters: {
      json: { type: 'string', required: true, description: '合法的 JSON 文本。' },
      indent: { type: 'integer', description: '缩进空格数，0 到 8，默认 2。' },
      sortKeys: { type: 'boolean', description: '是否递归按字典序排列对象键，默认 false。' },
    },
    output: textOutput,
    execute: async args => formatJson(args.json, args.indent ?? 2, args.sortKeys ?? false),
    presentCall: () => ({ card: 'generic', title: '格式化 JSON', kind: 'other' }),
  }))
}
