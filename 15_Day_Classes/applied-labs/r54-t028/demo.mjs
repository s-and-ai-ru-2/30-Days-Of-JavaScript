
import { Counter } from "./example.js";

const a = new Counter();
const b = new Counter();

console.log("Initial A:", a.getCount());
console.log("Initial B:", b.getCount());

a.increment();
a.increment();

console.log("After incrementing A twice:");
console.log("Counter A:", a.getCount());
console.log("Counter B:", b.getCount());

a.reset();

console.log("After resetting A:");
console.log("Counter A:", a.getCount());
console.log("Counter B:", b.getCount());
