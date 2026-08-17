const MAX_EXPRESSION_LENGTH = 2_000
const MAX_TOKENS = 500

function finite(value, context = 'result') {
  if (!Number.isFinite(value)) throw new RangeError(`${context} is not a finite number`)
  return value
}

function tokenize(expression) {
  if (typeof expression !== 'string' || expression.trim() === '') {
    throw new TypeError('expression must be a non-empty string')
  }
  if (expression.length > MAX_EXPRESSION_LENGTH) throw new RangeError('expression is too long')
  const tokens = []
  let index = 0
  while (index < expression.length) {
    const rest = expression.slice(index)
    const whitespace = rest.match(/^\s+/u)
    if (whitespace) {
      index += whitespace[0].length
      continue
    }
    const number = rest.match(/^(?:\d+(?:\.\d*)?|\.\d+)(?:e[+-]?\d+)?/iu)
    if (number) {
      tokens.push({ type: 'number', value: Number(number[0]) })
      index += number[0].length
    } else {
      const identifier = rest.match(/^[A-Za-z_][A-Za-z0-9_]*/u)
      if (identifier) {
        tokens.push({ type: 'identifier', value: identifier[0].toLowerCase() })
        index += identifier[0].length
      } else if ('+-*/%^(),'.includes(expression[index])) {
        tokens.push({ type: expression[index], value: expression[index] })
        index++
      } else {
        throw new SyntaxError(`unexpected character ${JSON.stringify(expression[index])} at position ${index}`)
      }
    }
    if (tokens.length > MAX_TOKENS) throw new RangeError('expression has too many tokens')
  }
  tokens.push({ type: 'eof', value: '' })
  return tokens
}

const FUNCTIONS = {
  abs: { min: 1, max: 1, call: Math.abs },
  sqrt: { min: 1, max: 1, call: Math.sqrt },
  floor: { min: 1, max: 1, call: Math.floor },
  ceil: { min: 1, max: 1, call: Math.ceil },
  trunc: { min: 1, max: 1, call: Math.trunc },
  exp: { min: 1, max: 1, call: Math.exp },
  ln: { min: 1, max: 1, call: Math.log },
  log10: { min: 1, max: 1, call: Math.log10 },
  sin: { min: 1, max: 1, call: Math.sin },
  cos: { min: 1, max: 1, call: Math.cos },
  tan: { min: 1, max: 1, call: Math.tan },
  min: { min: 1, max: 20, call: Math.min },
  max: { min: 1, max: 20, call: Math.max },
  pow: { min: 2, max: 2, call: Math.pow },
  round: {
    min: 1,
    max: 2,
    call(value, digits = 0) {
      if (!Number.isInteger(digits) || digits < 0 || digits > 12) throw new RangeError('round digits must be an integer from 0 to 12')
      const factor = 10 ** digits
      return Math.round((value + Number.EPSILON) * factor) / factor
    },
  },
}

class Parser {
  constructor(tokens) {
    this.tokens = tokens
    this.position = 0
  }

  current() { return this.tokens[this.position] }
  take(type) {
    if (this.current().type !== type) throw new SyntaxError(`expected ${type}, got ${this.current().type}`)
    return this.tokens[this.position++]
  }

  parse() {
    const value = this.additive()
    this.take('eof')
    return finite(value)
  }

  additive() {
    let value = this.multiplicative()
    while (this.current().type === '+' || this.current().type === '-') {
      const operator = this.tokens[this.position++].type
      const right = this.multiplicative()
      value = finite(operator === '+' ? value + right : value - right)
    }
    return value
  }

  multiplicative() {
    let value = this.unary()
    while (['*', '/', '%'].includes(this.current().type)) {
      const operator = this.tokens[this.position++].type
      const right = this.unary()
      if ((operator === '/' || operator === '%') && right === 0) throw new RangeError('division by zero')
      value = finite(operator === '*' ? value * right : operator === '/' ? value / right : value % right)
    }
    return value
  }

  unary() {
    if (this.current().type === '+') {
      this.position++
      return this.unary()
    }
    if (this.current().type === '-') {
      this.position++
      return finite(-this.unary())
    }
    return this.power()
  }

  power() {
    const left = this.primary()
    if (this.current().type !== '^') return left
    this.position++
    return finite(left ** this.unary())
  }

  primary() {
    const token = this.current()
    if (token.type === 'number') {
      this.position++
      return finite(token.value, 'number')
    }
    if (token.type === '(') {
      this.position++
      const value = this.additive()
      this.take(')')
      return value
    }
    if (token.type !== 'identifier') throw new SyntaxError(`expected number, function, or parenthesis; got ${token.type}`)
    this.position++
    if (token.value === 'pi') return Math.PI
    if (token.value === 'e') return Math.E
    const fn = FUNCTIONS[token.value]
    if (!fn) throw new SyntaxError(`unknown function or constant: ${token.value}`)
    this.take('(')
    const args = []
    if (this.current().type !== ')') {
      do {
        args.push(this.additive())
        if (this.current().type !== ',') break
        this.position++
      } while (true)
    }
    this.take(')')
    if (args.length < fn.min || args.length > fn.max) {
      throw new TypeError(`${token.value} expects ${fn.min === fn.max ? fn.min : `${fn.min}-${fn.max}`} arguments`)
    }
    return finite(fn.call(...args), token.value)
  }
}

export function calculateExpression(expression) {
  return new Parser(tokenize(expression)).parse()
}

export function calculatePercentage(mode, values) {
  const { value, percent, part, total, from, to } = values
  const number = (input, field) => finite(input, field)
  const clean = input => Number.parseFloat(finite(input).toPrecision(15))
  if (mode === 'percentage_of') return clean(number(value, 'value') * number(percent, 'percent') / 100)
  if (mode === 'increase_by') return clean(number(value, 'value') * (1 + number(percent, 'percent') / 100))
  if (mode === 'decrease_by') return clean(number(value, 'value') * (1 - number(percent, 'percent') / 100))
  if (mode === 'what_percentage') {
    if (number(total, 'total') === 0) throw new RangeError('total cannot be zero')
    return clean(number(part, 'part') / total * 100)
  }
  if (mode === 'percentage_change') {
    if (number(from, 'from') === 0) throw new RangeError('from cannot be zero')
    return clean((number(to, 'to') - from) / Math.abs(from) * 100)
  }
  throw new TypeError(`unsupported percentage mode: ${String(mode)}`)
}

const UNIT_GROUPS = {
  length: { mm: 0.001, cm: 0.01, m: 1, km: 1000, in: 0.0254, ft: 0.3048, yd: 0.9144, mi: 1609.344 },
  mass: { mg: 0.000001, g: 0.001, kg: 1, oz: 0.028349523125, lb: 0.45359237 },
  data: { bit: 0.125, byte: 1, kb: 1000, mb: 1e6, gb: 1e9, kib: 1024, mib: 1048576, gib: 1073741824 },
  duration: { ms: 0.001, s: 1, min: 60, h: 3600, day: 86400, week: 604800 },
}

function unitGroup(unit) {
  return Object.entries(UNIT_GROUPS).find(([, units]) => Object.hasOwn(units, unit))
}

export function convertUnit(value, from, to) {
  finite(value, 'value')
  if (typeof from !== 'string' || typeof to !== 'string') throw new TypeError('from and to must be unit strings')
  if (['c', 'f', 'k'].includes(from) || ['c', 'f', 'k'].includes(to)) {
    if (!['c', 'f', 'k'].includes(from) || !['c', 'f', 'k'].includes(to)) throw new TypeError('cannot convert between temperature and another unit category')
    const celsius = from === 'c' ? value : from === 'f' ? (value - 32) * 5 / 9 : value - 273.15
    if (celsius < -273.15) throw new RangeError('temperature is below absolute zero')
    return finite(to === 'c' ? celsius : to === 'f' ? celsius * 9 / 5 + 32 : celsius + 273.15)
  }
  const source = unitGroup(from)
  const target = unitGroup(to)
  if (!source || !target) throw new TypeError('unknown unit')
  if (source[0] !== target[0]) throw new TypeError(`cannot convert ${source[0]} to ${target[0]}`)
  return finite(value * source[1][from] / target[1][to])
}

function requirePositive(value, field, allowZero = false) {
  finite(value, field)
  if (allowZero ? value < 0 : value <= 0) throw new RangeError(`${field} must be ${allowZero ? 'non-negative' : 'positive'}`)
  return value
}

export function calculateFinance(mode, options) {
  const principal = requirePositive(options.principal, 'principal', true)
  const annualRate = finite(options.annualRate, 'annualRate') / 100
  const years = requirePositive(options.years, 'years')
  if (mode === 'simple_interest') {
    const interest = principal * annualRate * years
    return { primaryResult: interest, totalPaid: principal + interest, interest }
  }
  const periods = options.periodsPerYear ?? 12
  if (!Number.isSafeInteger(periods) || periods < 1 || periods > 366) throw new RangeError('periodsPerYear must be an integer from 1 to 366')
  const count = periods * years
  if (!Number.isSafeInteger(count)) throw new RangeError('years * periodsPerYear must be a safe integer')
  if (mode === 'compound_future_value') {
    if (annualRate <= -1) throw new RangeError('annualRate must be greater than -100%')
    const totalPaid = principal * (1 + annualRate / periods) ** count
    return { primaryResult: finite(totalPaid), totalPaid, interest: totalPaid - principal }
  }
  if (mode === 'loan_payment') {
    if (annualRate < 0) throw new RangeError('loan annualRate cannot be negative')
    const periodicRate = annualRate / periods
    const payment = periodicRate === 0
      ? principal / count
      : principal * periodicRate * (1 + periodicRate) ** count / ((1 + periodicRate) ** count - 1)
    const totalPaid = payment * count
    return { primaryResult: finite(payment), totalPaid, interest: totalPaid - principal }
  }
  throw new TypeError(`unsupported finance mode: ${String(mode)}`)
}
