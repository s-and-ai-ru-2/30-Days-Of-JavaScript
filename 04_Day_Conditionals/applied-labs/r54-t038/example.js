// Applied lab R54-T038 (Day 4: Conditionals) — score classification.
// Added activity; not one of the original numbered exercises.
//
// Contract:
//   39 -> 'fail', 40 -> 'pass', 74 -> 'pass', 75 -> 'distinction'
//   scores outside 0..100 (or not a number) are rejected with a RangeError

function classifyScore(score) {
  if (typeof score !== 'number' || Number.isNaN(score) || score < 0 || score > 100) {
    throw new RangeError(`score must be a number from 0 to 100, got ${String(score)}`)
  }
  if (score < 40) {
    return 'fail'
  } else if (score < 75) {
    return 'pass'
  } else {
    return 'distinction'
  }
}

// A long-lived grader: one bad input puts it in an error state, and the next
// valid input recovers it. The grader is never recreated in between.
function createGrader() {
  const state = { status: 'empty', grade: null, error: null, history: [] }

  function submit(score) {
    try {
      state.grade = classifyScore(score)
      state.status = 'ok'
      state.error = null
    } catch (err) {
      state.grade = null
      state.status = 'error'
      state.error = err.message
    }
    state.history.push({ score, status: state.status, grade: state.grade })
    return { status: state.status, grade: state.grade, error: state.error }
  }

  return { submit, getState: () => ({ ...state, history: [...state.history] }) }
}

module.exports = { classifyScore, createGrader }

if (require.main === module) {
  const grader = createGrader()
  console.log('start:', grader.getState().status) // empty
  console.log(105, grader.submit(105)) // status 'error'
  console.log(75, grader.submit(75)) // recovers: status 'ok', grade 'distinction'
  for (const s of [39, 40, 74]) console.log(s, classifyScore(s))
}
