import { defineTool } from '@deepseek-ai/dsh-tools'
import { csvToJson, inspectCsv, jsonToCsv } from './core.js'

export { csvToJson, inspectCsv, jsonToCsv, parseCsv } from './core.js'
export const name = 'dshhub-csv-toolkit'
export const inject = ['tools']

const delimiterParameter = {
  type: 'string',
  enum: [',', ';', '\t', '|'],
  description: '分隔符：逗号、分号、制表符或竖线；默认逗号。',
}
const textOutput = {
  schema: { type: 'string' },
  render: (_args, value) => [{ type: 'text', text: value }],
}

export function apply(ctx) {
  ctx.tools.register(defineTool({
    name: 'csv_inspect',
    description: '检查 CSV 的表头、数据行数、列数和列数不一致的行；不会修改数据。',
    parameters: {
      csv: { type: 'string', required: true, description: 'CSV 文本，最多 1000000 个字符、10000 行、200 列。' },
      delimiter: delimiterParameter,
      hasHeader: { type: 'boolean', description: '第一行是否为表头，默认 true。' },
    },
    output: {
      schema: {
        type: 'object',
        additionalProperties: false,
        properties: {
          headers: { type: 'array', required: true, items: { type: 'string' } },
          rowCount: { type: 'integer', required: true },
          columnCount: { type: 'integer', required: true },
          consistent: { type: 'boolean', required: true },
          inconsistentRows: { type: 'array', required: true, items: { type: 'integer' } },
        },
      },
      render: (_args, value) => [{ type: 'text', text: `CSV：${value.rowCount} 行数据，${value.columnCount} 列；列数${value.consistent ? '一致' : `不一致（行 ${value.inconsistentRows.join(', ')}）`}。` }],
    },
    execute: async args => inspectCsv(args.csv, args.delimiter ?? ',', args.hasHeader ?? true),
    presentCall: () => ({ card: 'generic', title: '检查 CSV', kind: 'other' }),
  }))

  ctx.tools.register(defineTool({
    name: 'csv_to_json',
    description: '把 CSV 可靠地转换成 JSON 对象数组，支持引号、字段内换行和重复表头去重。',
    parameters: {
      csv: { type: 'string', required: true, description: '需要转换的 CSV 文本。' },
      delimiter: delimiterParameter,
      hasHeader: { type: 'boolean', description: '第一行是否为表头，默认 true。' },
      indent: { type: 'integer', description: 'JSON 缩进空格数，0 到 8，默认 2。' },
    },
    output: textOutput,
    execute: async args => csvToJson(args.csv, args.delimiter ?? ',', args.hasHeader ?? true, args.indent ?? 2),
    presentCall: () => ({ card: 'generic', title: 'CSV 转 JSON', kind: 'other' }),
  }))

  ctx.tools.register(defineTool({
    name: 'json_to_csv',
    description: '把 JSON 对象数组转换成 CSV，并正确转义逗号、引号和换行。',
    parameters: {
      json: { type: 'string', required: true, description: '根节点为对象数组的 JSON 文本。' },
      delimiter: delimiterParameter,
    },
    output: textOutput,
    execute: async args => jsonToCsv(args.json, args.delimiter ?? ','),
    presentCall: () => ({ card: 'generic', title: 'JSON 转 CSV', kind: 'other' }),
  }))
}
