import { readFileSync } from "node:fs";

const input = readFileSync("input.txt", "utf8")
    .trim()
    .split("\n").map(line => line.trim())

const seed = input[0].split(": ")[1];
const start = Number(input[1].split(": ")[1]) + 100_000_000_000_000;
const length = Number(input[2].split(": ")[1]);

function findFirstIndex(i: number) {
    let res = i
    while (res >= seed.length) {
        res = prevIndex(res + 1 - seed.length) - 1;
    }
    return res;
}

let password = "";
for (let i = 0; i < length; i++) {
    password += seed[findFirstIndex(start - 1 + i)];
}
console.log(password);
function prevIndex(i: number) {
    return (rightBoundInclusive(i) - i) + lastNumberForSum(i);
}

function lastNumberForSum(target: number) {
    return Math.ceil((-1 + Math.sqrt(1 + 8 * target)) / 2);
}

function rightBoundInclusive(target: number) {
    const n = lastNumberForSum(target);
    return (n * (n + 1)) / 2;
}
