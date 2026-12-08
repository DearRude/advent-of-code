import { readFileSync } from "node:fs";

const input = readFileSync("input.txt", "utf8")
    .trim()
    .split("\n").map(line => line.trim())

const seed = input[0].split(": ")[1];
const start = Number(input[1].split(": ")[1]);
const length = Number(input[2].split(": ")[1]);

let array = new Uint8Array(start + length)
array.set(new TextEncoder().encode(seed));

let end = seed.length;
for (let i = 0; end < start + length; i++) {
    doStep(i);
}

console.log(new TextDecoder().decode(array).slice(start - 1, start + length - 1));

function doStep(n: number) {
    for (let i = 0; i <= n; i++) {
        array[end + n - i] = array[n + i];
    }
    end += n + 1;
}
