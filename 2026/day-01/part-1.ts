import { readFileSync } from "node:fs";

const numbers = readFileSync("input.txt", "utf8")
    .trim()
    .split("\n")
    .map(Number);

const freq = numbers.reduce(
    (fq, num) => fq.set(num, (fq.get(num) ?? 0) + 1),
    new Map<number, number>()
);

const answer = Array.from(freq)
    .sort(([, a], [, b]) => b - a)
    .slice(0, 3)
    .reduce((mul, [num]) => mul * num, 1);

console.log(answer);