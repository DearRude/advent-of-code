import { readFileSync } from "node:fs";

const input = readFileSync("input.txt", "utf8")
    .trim()
    .split(" ").map(ins => ins.slice(1, -1))

let combinations = new Set<number>([0]);

function expand(values: Set<number>): Set<number> {
    const next = new Set(values);
    for (const value of values) {
        for (const instruction of input) {
            next.add(doInstruction(instruction, value));
        }
    }
    return next;
}

for (let step = 0; step < 3; step++) {
    combinations = expand(combinations);
}

function doInstruction(ins: string, num: number) {
    if (ins === "bksp") { return Math.floor(num / 10) }
    if (ins === "oct") { return Number.parseInt(num.toString(8)) }
    if (ins.startsWith("*")) { return num * Number.parseInt(ins.slice(1)) }
    if (ins.startsWith("/")) { return Math.floor(num / Number.parseInt(ins.slice(1))) }
    if (ins.includes("->")) {
        let [from, to] = ins.split("->");
        return Number.parseInt(num.toString().replace(new RegExp(from, "g"), to))
    }
    else { return num * 10 + Number.parseInt(ins) }
}

console.log(Array.from(combinations).reduce((a, b) => a + b, 0));
