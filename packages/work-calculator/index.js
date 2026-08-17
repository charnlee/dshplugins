import { defineTool } from '@deepseek-ai/dsh-tools'
import { calculateExpression, calculateFinance, calculatePercentage, convertUnit } from './core.js'

export { calculateExpression, calculateFinance, calculatePercentage, convertUnit } from './core.js'
export const name = 'dshhub-work-calculator'
export const inject = ['tools']

const numericOutput = {
  schema: { type: 'number' },
  render: (_args, value) => [{ type: 'text', text: String(value) }],
}

export function apply(ctx) {
  ctx.tools.register(defineTool({
    name: 'calculate_expression',
    description: '使用安全解析器计算数学表达式，不使用 eval。支持 + - * / % ^、括号、pi、e 及常用数学函数。',
    parameters: {
      expression: { type: 'string', required: true, description: '例如 round((1200 * 1.13) / 7, 2) 或 sqrt(2)^2。' },
    },
    output: numericOutput,
    execute: async args => calculateExpression(args.expression),
    presentCall: args => ({ card: 'generic', title: '计算表达式', kind: 'other', rawInput: args.expression }),
  }))

  ctx.tools.register(defineTool({
    name: 'percentage_calculate',
    description: '准确计算百分比、增减百分比、某数占比或两个数之间的百分比变化。只传所选模式需要的字段。',
    parameters: {
      mode: { type: 'string', required: true, enum: ['percentage_of', 'increase_by', 'decrease_by', 'what_percentage', 'percentage_change'], description: '计算模式。' },
      value: { type: 'number', description: 'percentage_of/increase_by/decrease_by 的基数。' },
      percent: { type: 'number', description: '百分数，例如 15 表示 15%。' },
      part: { type: 'number', description: 'what_percentage 的部分。' },
      total: { type: 'number', description: 'what_percentage 的总数。' },
      from: { type: 'number', description: 'percentage_change 的原值。' },
      to: { type: 'number', description: 'percentage_change 的新值。' },
    },
    output: numericOutput,
    execute: async args => calculatePercentage(args.mode, args),
    presentCall: args => ({ card: 'generic', title: `百分比计算：${args.mode}`, kind: 'other' }),
  }))

  ctx.tools.register(defineTool({
    name: 'unit_convert',
    description: '在同类长度、质量、温度、数据容量和时长单位之间换算；数据单位区分十进制 MB/GB 与二进制 MiB/GiB。',
    parameters: {
      value: { type: 'number', required: true, description: '需要换算的数值。' },
      from: { type: 'string', required: true, enum: ['mm', 'cm', 'm', 'km', 'in', 'ft', 'yd', 'mi', 'mg', 'g', 'kg', 'oz', 'lb', 'c', 'f', 'k', 'bit', 'byte', 'kb', 'mb', 'gb', 'kib', 'mib', 'gib', 'ms', 's', 'min', 'h', 'day', 'week'], description: '源单位，小写。' },
      to: { type: 'string', required: true, enum: ['mm', 'cm', 'm', 'km', 'in', 'ft', 'yd', 'mi', 'mg', 'g', 'kg', 'oz', 'lb', 'c', 'f', 'k', 'bit', 'byte', 'kb', 'mb', 'gb', 'kib', 'mib', 'gib', 'ms', 's', 'min', 'h', 'day', 'week'], description: '目标单位，小写。' },
    },
    output: numericOutput,
    execute: async args => convertUnit(args.value, args.from, args.to),
    presentCall: args => ({ card: 'generic', title: `${args.value} ${args.from} → ${args.to}`, kind: 'other' }),
  }))

  ctx.tools.register(defineTool({
    name: 'finance_calculate',
    description: '计算单利、复利终值或等额本息贷款每期付款。利率按年百分数传入；结果不构成财务建议。',
    parameters: {
      mode: { type: 'string', required: true, enum: ['simple_interest', 'compound_future_value', 'loan_payment'], description: '计算类型。' },
      principal: { type: 'number', required: true, description: '本金或贷款金额。' },
      annualRate: { type: 'number', required: true, description: '年利率百分数，例如 4.5 表示 4.5%。' },
      years: { type: 'number', required: true, description: '年数；期数乘积必须为整数。' },
      periodsPerYear: { type: 'integer', description: '每年复利或还款次数，默认 12。' },
    },
    output: {
      schema: {
        type: 'object', additionalProperties: false,
        properties: {
          primaryResult: { type: 'number', required: true },
          totalPaid: { type: 'number', required: true },
          interest: { type: 'number', required: true },
        },
      },
      render: (args, value) => [{ type: 'text', text: `${args.mode}：主要结果 ${value.primaryResult}，总额 ${value.totalPaid}，利息 ${value.interest}。` }],
    },
    execute: async args => calculateFinance(args.mode, args),
    presentCall: args => ({ card: 'generic', title: `财务计算：${args.mode}`, kind: 'other' }),
  }))
}
