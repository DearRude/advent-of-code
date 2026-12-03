import { readFileSync } from "node:fs";

const input = readFileSync("input.txt", "utf8").trim()

const c: Record<string, number> = {
    "r": 0,
    "o": 1,
    "y": 2,
    "g": 3,
    "b": 4,
    "v": 5,
}

let head = 0
let count = 0
for (const checkpoint of input) {
    count += (c[checkpoint] - head + 6) % 6 || 6
    head = c[checkpoint]
}

console.log(count);