import { readFileSync } from "node:fs";

const input = readFileSync("input.txt", "utf8")
    .trim()
    .split("\n")
    .map(line => line.split("").map(c => true ? c == "#" : false));
const n = input.length;

function CountSquaresFromUpperLeft(x: number, y: number) {
    let count = 0;
    for (let distance = 1; x + distance < n && y + distance < n; distance++) {
        if (input[x][y + distance] && input[x + distance][y] && input[x + distance][y + distance]) {
            count++;
        }
    }
    return count;
}

let total = 0;
for (let x = 0; x < n; x++) {
    for (let y = 0; y < n; y++) {
        if (!input[x][y]) { continue }
        total += CountSquaresFromUpperLeft(x, y);
    }
}
console.log(total);
