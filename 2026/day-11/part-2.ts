import { readFileSync } from "node:fs";

let input = readFileSync("input.txt", "utf8").trim()
    .split("\n").map(line => line.trim().slice(6));

let ranges: [number, number][] = [[2026, 2026]];

for (let i = input.length - 1; i >= 0; i--) {
    const line = input[i];
    const [isIf, isLessThan, ifValue] = getIf(line);
    const lineParams = line.split(" ");
    const next: [number, number][] = [];

    for (const [lo, hi] of ranges) {
        let a: number, b: number;
        if (lineParams[0] === "acc") {
            a = lo - Number(lineParams[2]);
            b = hi - Number(lineParams[2]);
        } else {
            a = Number(lineParams[0]) - hi;
            b = Number(lineParams[0]) - lo;
        }
        // run values
        if (isIf && isLessThan) b = Math.min(b, ifValue - 1);
        if (isIf && !isLessThan) a = Math.max(a, ifValue + 1);
        if (a <= b) next.push([a, b]);

        // skip values
        if (isIf && isLessThan) {
            const c = Math.max(lo, ifValue);
            if (c <= hi) next.push([c, hi]);
        }
        if (isIf && !isLessThan) {
            const d = Math.min(hi, ifValue);
            if (lo <= d) next.push([lo, d]);
        }
    }
    ranges = merge(next);
}

let count = 0;
for (const [lo, hi] of ranges) count += hi - lo + 1;
console.log(count);

function merge(ranges: [number, number][]): [number, number][] {
    ranges.sort((p, q) => p[0] - q[0] || p[1] - q[1]);
    const out: [number, number][] = [];
    for (const [lo, hi] of ranges) {
        const last = out.at(-1);
        if (last && lo <= last[1] + 1) last[1] = Math.max(last[1], hi);
        else out.push([lo, hi]);
    }
    return out;
}

// [isIf, isLessThan, value]
function getIf(line: string): [boolean, boolean, number] {
    if (!line.includes("if")) return [false, false, 0];
    const p = line.split(" ");
    return [true, p.at(-2) === "<", Number(p.at(-1))];
}
