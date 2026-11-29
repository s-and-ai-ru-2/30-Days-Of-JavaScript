
import test from "node:test";
import assert from "node:assert/strict";
import { Counter } from "./example.js";

function verify(label, actual, expected) {
    console.log(JSON.stringify({
        label,
        expected,
        actual
    }));

    assert.equal(actual, expected);
}

test("initial count is zero", () => {
    const counter = new Counter();

    verify("Initial count", counter.getCount(), 0);
});

test("increment is exact", () => {
    const counter = new Counter();

    counter.increment();

    verify("First increment", counter.getCount(), 1);

    counter.increment();

    verify("Second increment", counter.getCount(), 2);
});

test("counter instances are independent", () => {
    const a = new Counter();
    const b = new Counter();

    a.increment();
    a.increment();

    verify("Counter A", a.getCount(), 2);
    verify("Counter B", b.getCount(), 0);
});

test("reset returns count to zero", () => {
    const counter = new Counter();

    counter.increment();
    counter.increment();

    counter.reset();

    verify("Reset count", counter.getCount(), 0);
});

test("reset does not affect another instance", () => {
    const a = new Counter();
    const b = new Counter();

    a.increment();

    b.increment();
    b.increment();

    a.reset();

    verify("Counter A after reset", a.getCount(), 0);
    verify("Counter B after reset", b.getCount(), 2);
});

test("increment works after reset", () => {
    const counter = new Counter();

    counter.increment();
    counter.reset();
    counter.increment();

    verify("Increment after reset", counter.getCount(), 1);
});
