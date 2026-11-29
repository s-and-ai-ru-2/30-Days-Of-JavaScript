
import test from "node:test";
import assert from "node:assert/strict";

import { countConsecutive } from "./example.js";

// Independent expected-result table
const fixtures = [
    {
        name: "Multiple consecutive groups",
        input: "aaabbc",
        expected: [
            { symbol: "a", count: 3 },
            { symbol: "b", count: 2 },
            { symbol: "c", count: 1 }
        ]
    },
    {
        name: "Empty string",
        input: "",
        expected: []
    },
    {
        name: "Separated repeated symbols",
        input: "aabaa",
        expected: [
            { symbol: "a", count: 2 },
            { symbol: "b", count: 1 },
            { symbol: "a", count: 2 }
        ]
    },
    {
        name: "Identical symbols",
        input: "aaaa",
        expected: [
            { symbol: "a", count: 4 }
        ]
    },
    {
        name: "Different symbols",
        input: "abc",
        expected: [
            { symbol: "a", count: 1 },
            { symbol: "b", count: 1 },
            { symbol: "c", count: 1 }
        ]
    },
    {
        name: "Single symbol",
        input: "a",
        expected: [
            { symbol: "a", count: 1 }
        ]
    },
    {
        name: "Numeric characters",
        input: "111223",
        expected: [
            { symbol: "1", count: 3 },
            { symbol: "2", count: 2 },
            { symbol: "3", count: 1 }
        ]
    },
    {
        name: "Case-sensitive symbols",
        input: "aaAA",
        expected: [
            { symbol: "a", count: 2 },
            { symbol: "A", count: 2 }
        ]
    }
];

for (const fixture of fixtures) {
    test(fixture.name, () => {
        const actual = countConsecutive(
            fixture.input
        );

        console.log(JSON.stringify({
            input: fixture.input,
            expected: fixture.expected,
            actual: actual
        }));

        assert.deepEqual(
            actual,
            fixture.expected
        );
    });
}
