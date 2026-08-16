/** Time and timezone utilities for DeepSeek Harness. */

import { defineTool } from '@deepseek-ai/dsh-tools'
import { timeDifference, timeInZone } from './core.js'

export { timeDifference, timeInZone, validateTimeZone } from './core.js'

export const name = 'dshhub-time-toolkit'
export const inject = ['tools']

const zonedOutput = {
  schema: {
    type: 'object',
    additionalProperties: false,
    properties: {
      isoInstant: { type: 'string', required: true },
      localDateTime: { type: 'string', required: true },
      timeZone: { type: 'string', required: true },
      unixMilliseconds: { type: 'integer', required: true },
    },
  },
  render: (_args, value) => [{
    type: 'text',
    text: `${value.localDateTime} (${value.timeZone})；对应 UTC ${value.isoInstant}。`,
  }],
}

export function apply(ctx) {
  ctx.tools.register(defineTool({
    name: 'time_now',
    description: '获取指定 IANA 时区的当前时间，并同时返回 UTC 时间和 Unix 毫秒时间戳。',
    parameters: {
      timeZone: { type: 'string', required: true, description: 'IANA 时区，例如 Asia/Shanghai 或 America/New_York。' },
    },
    output: zonedOutput,
    execute: async args => timeInZone(Date.now(), args.timeZone),
    presentCall: args => ({ card: 'generic', title: `查询时间：${args.timeZone}`, kind: 'other' }),
  }))

  ctx.tools.register(defineTool({
    name: 'time_convert',
    description: '把带 Z 或 UTC 偏移量的 ISO 8601 时间转换到指定 IANA 时区。',
    parameters: {
      timestamp: {
        type: 'string',
        required: true,
        description: '带时区的 ISO 8601 时间，例如 2026-08-17T10:30:00+08:00。',
      },
      timeZone: { type: 'string', required: true, description: '目标 IANA 时区。' },
    },
    output: zonedOutput,
    execute: async args => timeInZone(args.timestamp, args.timeZone),
    presentCall: args => ({ card: 'generic', title: `转换时间到 ${args.timeZone}`, kind: 'other', rawInput: args.timestamp }),
  }))

  ctx.tools.register(defineTool({
    name: 'time_difference',
    description: '计算两个绝对时间点之间的精确差值；一天固定按 24 小时计算。',
    parameters: {
      start: { type: 'string', required: true, description: '起始 ISO 8601 时间，必须带 Z 或 UTC 偏移。' },
      end: { type: 'string', required: true, description: '结束 ISO 8601 时间，必须带 Z 或 UTC 偏移。' },
      unit: {
        type: 'string',
        required: true,
        enum: ['milliseconds', 'seconds', 'minutes', 'hours', 'days'],
        description: '返回数值的单位。',
      },
    },
    output: {
      schema: {
        type: 'object',
        additionalProperties: false,
        properties: {
          value: { type: 'number', required: true },
          unit: { type: 'string', required: true },
          milliseconds: { type: 'integer', required: true },
          direction: { type: 'string', required: true, enum: ['before', 'equal', 'after'] },
        },
      },
      render: (_args, value) => [{
        type: 'text',
        text: `时间差为 ${value.value} ${value.unit}（${value.milliseconds} 毫秒，结束时间 ${value.direction === 'after' ? '晚于' : value.direction === 'before' ? '早于' : '等于'}起始时间）。`,
      }],
    },
    execute: async args => timeDifference(args.start, args.end, args.unit),
    presentCall: () => ({ card: 'generic', title: '计算时间差', kind: 'other' }),
  }))
}
