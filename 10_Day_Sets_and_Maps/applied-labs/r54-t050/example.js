// Applied lab R54-T050 (Day 10: Sets and Maps) — set and map grouping.
// Added activity; not one of the original numbered exercises.
//
// Contract:
//   - Group case-normalized tags using Map and report unique tags using Set.
//   - Input ['JS', 'js', 'Python'] -> counts { js: 2, python: 1 } and 2 unique tags.
//   - Contribution focus: Provide an independent expected-result table and simpler
//     reference implementation for the defined behavior; compare against it.

/**
 * Primary implementation using Map (case-normalized counts) and Set (unique tags).
 */
function groupTags(tags) {
  if (!Array.isArray(tags)) {
    throw new TypeError('tags must be an array')
  }

  const countsMap = new Map()
  const uniqueTagsSet = new Set()

  for (const rawTag of tags) {
    if (typeof rawTag !== 'string') continue
    const normalized = rawTag.trim().toLowerCase()
    if (normalized === '') continue

    uniqueTagsSet.add(normalized)
    countsMap.set(normalized, (countsMap.get(normalized) ?? 0) + 1)
  }

  return {
    countsMap,
    uniqueTagsSet,
    counts: Object.fromEntries(countsMap),
    uniqueTags: [...uniqueTagsSet],
    uniqueCount: uniqueTagsSet.size
  }
}

/**
 * Simpler reference implementation using plain sorted array & object accumulation
 * (without Map or Set) used as an independent oracle in tests.
 */
function groupTagsReference(tags) {
  const cleaned = tags
    .filter((tag) => typeof tag === 'string')
    .map((tag) => tag.trim().toLowerCase())
    .filter((tag) => tag.length > 0)

  const counts = {}
  const uniqueTags = []
  for (const tag of cleaned) {
    if (!Object.prototype.hasOwnProperty.call(counts, tag)) {
      counts[tag] = 0
      uniqueTags.push(tag)
    }
    counts[tag] += 1
  }

  return {
    counts,
    uniqueTags,
    uniqueCount: uniqueTags.length
  }
}

const EXPECTED_RESULT_TABLE = Object.freeze([
  {
    name: 'contract fixture [JS, js, Python]',
    input: ['JS', 'js', 'Python'],
    expectedCounts: { js: 2, python: 1 },
    expectedUniqueTags: ['js', 'python'],
    expectedUniqueCount: 2
  },
  {
    name: 'trimmed mixed-case duplicates',
    input: ['  React ', 'REACT', 'node', 'Node  ', ''],
    expectedCounts: { react: 2, node: 2 },
    expectedUniqueTags: ['react', 'node'],
    expectedUniqueCount: 2
  },
  {
    name: 'empty list',
    input: [],
    expectedCounts: {},
    expectedUniqueTags: [],
    expectedUniqueCount: 0
  }
])

module.exports = {
  groupTags,
  groupTagsReference,
  EXPECTED_RESULT_TABLE
}

if (require.main === module) {
  const result = groupTags(['JS', 'js', 'Python'])
  console.log('counts:', result.counts)
  console.log('uniqueTags:', result.uniqueTags, 'uniqueCount:', result.uniqueCount)
  console.log('Map entries:', [...result.countsMap.entries()])
  console.log('Set values:', [...result.uniqueTagsSet.values()])
}
