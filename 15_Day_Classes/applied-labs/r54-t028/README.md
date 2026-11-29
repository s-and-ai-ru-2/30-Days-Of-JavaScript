
# Independent Counter Class

Task ID: R54-T028

Day 15: JavaScript Classes

## Objective

Implement a reusable counter class supporting
increment, reset and independent object instances.

## Public API

- Counter(): Creates a counter initialized to zero.
- increment(): Increases the count by one.
- reset(): Resets the count to zero.
- getCount(): Returns the current count.

## Expected Results

| Operation | Counter A | Counter B |
|---|---|---|
| Initial state | 0 | 0 |
| Increment A twice | 2 | 0 |
| Reset A | 0 | 0 |

## Implementation

Each Counter instance stores its own count using
an instance property initialized by the constructor.

Operations on one instance do not change another
instance's count.

## Requirements

Node.js with the built-in node:test module.

No external dependencies are required.

## Run the Example

From the lab directory:

    node demo.mjs

## Automated Testing

From the lab directory:

    node --test example.test.mjs

The tests cover initialization, incrementing,
independent instances, reset behaviour and
incrementing after reset.

## Mutation Testing

A temporary one-line mutation was introduced.

Original:

    this.count += 1;

Mutant:

    this.count += 2;

The focused increment regression test detected
the incorrect result and returned a nonzero exit
code.

The original implementation was restored, and
all six automated tests passed again.

## Evidence

Test results, mutation results, demonstration
output and environment versions are available
in work/R54-T028/ at the repository root.

## Complexity

Increment, reset and getCount operations each
require O(1) time.

Each counter requires O(1) space.