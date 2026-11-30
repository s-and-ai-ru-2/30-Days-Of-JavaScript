// Applied lab R54-T037 (Day 6: Loops) — iteration summary.
// Added activity; not one of the original numbered exercises.
//
// Contract:
//   countRuns('aaabbc') -> [{symbol:'a',count:3},{symbol:'b',count:2},{symbol:'c',count:1}]
//   countRuns('')       -> []

// Counts consecutive runs with an explicit for loop.
// If `trace` is an array, one entry per loop step is pushed onto it so the
// intermediate state can be shown in the worked explanation.
function countRuns(text, trace) {
  const runs = []
  let current = null // the run we are building: { symbol, count }

  for (let i = 0; i < text.length; i++) {
    const ch = text[i]
    let action
    if (current !== null && ch === current.symbol) {
      current.count++
      action = 'same symbol: count + 1'
    } else if (current === null) {
      current = { symbol: ch, count: 1 }
      action = 'first symbol: start run'
    } else {
      runs.push(current)
      current = { symbol: ch, count: 1 }
      action = 'new symbol: close run, start new'
    }
    if (Array.isArray(trace)) {
      trace.push({ i, ch, action, current: { ...current }, runs: runs.map(r => ({ ...r })) })
    }
  }

  if (current !== null) runs.push(current) // close the last run after the loop
  return runs
}

module.exports = { countRuns }

if (require.main === module) {
  const trace = []
  const result = countRuns('aaabbc', trace)
  for (const step of trace) {
    console.log(`i=${step.i} ch=${step.ch} ${step.action} current=${JSON.stringify(step.current)}`)
  }
  console.log(JSON.stringify(result))
  console.log(JSON.stringify(countRuns('')))
}
