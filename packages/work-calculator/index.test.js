import assert from 'node:assert/strict'
import test from 'node:test'
import { calculateExpression, calculateFinance, calculatePercentage, convertUnit } from './core.js'

test('calculateExpression follows precedence and supports whitelisted functions', () => {
  assert.equal(calculateExpression('2 + 3 * 4'), 14)
  assert.equal(calculateExpression('-2^2'), -4)
  assert.equal(calculateExpression('2^-2'), 0.25)
  assert.equal(calculateExpression('round(sqrt(2), 4)'), 1.4142)
  assert.equal(calculateExpression('max(3, 8, 5) + pi'), 8 + Math.PI)
})

test('calculateExpression rejects code and invalid arithmetic', () => {
  assert.throws(() => calculateExpression('process.exit()'), SyntaxError)
  assert.throws(() => calculateExpression('1 / 0'), RangeError)
  assert.throws(() => calculateExpression('unknown(1)'), SyntaxError)
})

test('calculatePercentage covers common workplace percentage questions', () => {
  assert.equal(calculatePercentage('percentage_of', { value: 240, percent: 15 }), 36)
  assert.equal(calculatePercentage('increase_by', { value: 100, percent: 12 }), 112)
  assert.equal(calculatePercentage('what_percentage', { part: 30, total: 120 }), 25)
  assert.equal(calculatePercentage('percentage_change', { from: 80, to: 100 }), 25)
})

test('convertUnit handles exact unit factors and temperatures', () => {
  assert.equal(convertUnit(1, 'mi', 'km'), 1.609344)
  assert.equal(convertUnit(1, 'gib', 'mib'), 1024)
  assert.equal(convertUnit(32, 'f', 'c'), 0)
  assert.throws(() => convertUnit(1, 'kg', 'm'), TypeError)
  assert.throws(() => convertUnit(-1, 'k', 'c'), RangeError)
})

test('calculateFinance computes interest, compound value, and loan payment', () => {
  assert.deepEqual(calculateFinance('simple_interest', { principal: 10000, annualRate: 5, years: 2 }), {
    primaryResult: 1000, totalPaid: 11000, interest: 1000,
  })
  const compound = calculateFinance('compound_future_value', { principal: 10000, annualRate: 6, years: 2, periodsPerYear: 12 })
  assert.ok(Math.abs(compound.totalPaid - 11271.59776205389) < 1e-9)
  const loan = calculateFinance('loan_payment', { principal: 120000, annualRate: 6, years: 10, periodsPerYear: 12 })
  assert.ok(Math.abs(loan.primaryResult - 1332.2460232998142) < 1e-9)
})
