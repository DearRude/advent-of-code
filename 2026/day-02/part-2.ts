import { readFileSync } from "node:fs";

const input = readFileSync("input.txt", "utf8").trim()

const wheel = "roygbv"

const freq = input.split("").reduce(
    (fq, checkpoint) => fq.set(checkpoint, (fq.get(checkpoint) ?? 0) + 1),
    new Map<string, number>()
);

let count = 0
let head = "r"
for (let i = 0; i < wheel.length; i++) {
    let checkpoint = wheel[(6 - i) % 6] // next checkpoint would be previous one in the wheel
    let num = freq.get(checkpoint) ?? 0
    if (num == 0) { continue }
    count += (wheel.indexOf(checkpoint) - wheel.indexOf(head) + 6) % 6 || 6
    count += (num - 1) * 6
    head = checkpoint
}

console.log(count);