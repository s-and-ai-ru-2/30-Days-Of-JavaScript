// Applied lab R54-T040 (Day 13: Console object methods) — diagnostic separation.
// Added activity; not one of the original numbered exercises.
//
// Contract:
//   - Debug output goes through an injected logger, never straight to console.
//   - A logger spy receives one structured event per call.
//   - With the logger disabled (null / omitted) the result is exactly the same.
//
// Computation: orders of 100 or more get 10% off.

const DISCOUNT_THRESHOLD = 100
const DISCOUNT_RATE = 0.1

function checkoutTotal(total, { logger = null } = {}) {
  if (typeof total !== 'number' || !Number.isFinite(total) || total < 0) {
    throw new RangeError('total must be a non-negative number')
  }
  const eligible = total >= DISCOUNT_THRESHOLD // the decisive condition
  const result = eligible ? Math.round(total * (1 - DISCOUNT_RATE) * 100) / 100 : total

  if (logger) {
    logger.debug({ event: 'checkout.discount', total, eligible, result })
  }
  return result
}

module.exports = { checkoutTotal, DISCOUNT_THRESHOLD }

if (require.main === module) {
  // console has a debug() method, so it can be passed in as the logger.
  console.log(checkoutTotal(150, { logger: console })) // logs the event, then 135
  console.log(checkoutTotal(150)) // logger disabled: still 135, nothing logged
  console.log(checkoutTotal(99.99, { logger: console })) // not eligible: 99.99
}
