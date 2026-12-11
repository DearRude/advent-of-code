import { readFileSync } from "node:fs";

let input = readFileSync("input.txt", "utf8").trim()
    .split("\n").map(line => line.trim().slice(6));

let acc = 2026;

for (let line of input) {
    console.log(acc);
    const [isIf, isLessThan, ifValue] = getIf(line);
    if ((isIf && isLessThan && acc >= ifValue) || (isIf && !isLessThan && acc <= ifValue)) {
        continue;
    }
    const lineParams = line.split(" ");
    if (lineParams[0] === "acc") {
        acc += Number(lineParams[2]);
    } else {
        acc = Number(lineParams[0]) - acc;
    }
}
console.log(acc);

// [isIf, isLessThan, value]
function getIf(line: string): [boolean, boolean, number] {
    if (!line.includes("if")) return [false, false, 0];
    const p = line.split(" ");
    return [true, p.at(-2) === "<", Number(p.at(-1))];
}