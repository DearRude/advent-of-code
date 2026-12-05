import { readFileSync } from "node:fs";

const input = readFileSync("input.txt", "utf8")
    .trim()
    .split(" ").map(ins => ins.slice(1, -1))

const n = input.length;
let founds = new Array(9999).fill(false);

let num = 0;
let iter = 0
const end = Date.now() + 5_000;
while (Date.now() < end) {
    let newNum = doInstruction(input[iter], num);
    iter = (iter + Math.floor(Math.random() * n)) % n;
    if (newNum > 9999 || newNum == num) {
        continue;
    }
    num = newNum;
    if (!founds[num]) {
        console.log(num);
    }
    founds[num] = true;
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

console.log(founds.reduce((sum, found, i) => sum + (found ? i : 0), 0));