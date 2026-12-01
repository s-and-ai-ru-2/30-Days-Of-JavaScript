import { test } from 'node:test'
import assert from 'node:assert/strict'
import { createRequire } from 'node:module'

const require = createRequire(import.meta.url)
const {
  groupTags,
  groupTagsReference,
  EXPECTED_RESULT_TABLE
} = require('./example.js')

test('[JS, js, Python] gives counts js:2, python:1 and two unique tags', () => {
  const result = groupTags(['JS', 'js', 'Python'])
  assert.ok(result.countsMap instanceof Map)
  assert.ok(result.uniqueTagsSet instanceof Set)
  assert.equal(result.countsMap.get('js'), 2)
  assert.equal(result.countsMap.get('python'), 1)
  assert.equal(result.uniqueCount, 2)
  assert.deepEqual(result.counts, { js: 2, python: 1 })
  assert.deepEqual(result.uniqueTags, ['js', 'python'])
})

test('matches independent expected-result table for every fixture', () => {
  for (const row of EXPECTED_RESULT_TABLE) {
    const actual = groupTags(row.input)
    assert.deepEqual(actual.counts, row.expectedCounts, `${row.name}: counts`)
    assert.deepEqual(actual.uniqueTags, row.expectedUniqueTags, `${row.name}: uniqueTags`)
    assert.equal(actual.uniqueCount, row.expectedUniqueCount, `${row.name}: uniqueCount`)
  }
})

test('Map/Set implementation agrees with independent simpler reference implementation', () => {
  const extraInputs = [
    ['JS', 'js', 'Python'],
    ['css', 'CSS', 'Css', 'html'],
    ['  TypeScript ', 'typescript', 'JS', 'js', '   '],
    []
  ]

  for (const input of extraInputs) {
    const actual = groupTags(input)
    const reference = groupTagsReference(input)
    assert.deepEqual(actual.counts, reference.counts)
    assert.deepEqual(actual.uniqueTags, reference.uniqueTags)
    assert.equal(actual.uniqueCount, reference.uniqueCount)
  }
})

test('rejects non-array input with TypeError', () => {
  assert.throws(() => groupTags('JS,js'), TypeError)
})
