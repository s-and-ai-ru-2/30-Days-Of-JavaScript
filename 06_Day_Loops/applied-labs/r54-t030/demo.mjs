
import { countConsecutive } from "./example.js";

const inputs = [
    "aaabbc",
    "",
    "aabaa",
    "aaaa",
    "abc",
    "a"
];

for (const input of inputs) {
    console.log(
        JSON.stringify({
            input: input,
            output: countConsecutive(input)
        })
    );
}
