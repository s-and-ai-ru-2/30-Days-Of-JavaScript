
import { formatNumber, formatBatch } from "./example.js";

console.log("Single number formatting:");

console.log(formatNumber(1234.5, "en-US"));
console.log(formatNumber(1234.5, "de-DE"));
console.log(formatNumber(1234567.5, "en-IN"));

console.log("\nInput-scale experiment:");

const sizes = [10, 100, 1000];

for (const size of sizes) {
    const numbers = Array(size).fill(1234.5);

    const experiment = formatBatch(numbers, "en-US");

    const correct = experiment.results.every(
        result => result === "1,234.5"
    );

    console.log({
        inputSize: size,
        operations: experiment.operations,
        correct: correct
    });
}
