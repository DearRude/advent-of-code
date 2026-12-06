import { readFileSync } from "node:fs";

const input = readFileSync("input.txt", "utf8")
    .trim()
    .split("\n").map(line => line.trim())
    .map(line => line.split("-"))
    .map(([from, to]) => [Number.parseInt(from), to.split(",").map(Number)]);

let conMap = new Map<number, number[]>();
for (const [from, to] of input as [number, number[]][]) {
    let cons = conMap.get(from) || [];
    cons.push(...to);
    conMap.set(from, cons);
    for (const t of to) {
        let cons = conMap.get(t) || [];
        cons.push(from);
        conMap.set(t, cons);
    }
}

const knownPoints: Record<number, [number, number]> = {
    1: [47, 30],
    2: [29, 59],
    3: [56, 35],
}

const toFind = 2026


function getPossiblePoints(from: number, target: number) {
    const dis = distance(from, target)
    const [px, py] = knownPoints[from]
    const possiblePoints = new Set<string>()
    for (let x = 0; x <= dis / 2; x++) {
        const y = dis - x
        for (const sx of [1, -1])
            for (const sy of [1, -1])
                possiblePoints.add(`${px + (sx * x)},${py + (sy * y)}`).add(`${px + (sx * y)},${py + (sy * x)}`)
    }
    return possiblePoints
}

function locate(target: number) {
    const possiblePoints1 = getPossiblePoints(1, target);
    const possiblePoints2 = getPossiblePoints(2, target);
    const possiblePoints3 = getPossiblePoints(3, target);
    return [...possiblePoints1].filter(point => possiblePoints2.has(point) && possiblePoints3.has(point));
}

let possible = locate(toFind);
for (const id of conMap.keys()) {
    if (knownPoints[id] || id === toFind) continue;
    const placed = locate(id);
    if (placed.length !== 1) continue;
    const [x, y] = placed[0].split(",").map(Number);
    const dis = distance(id, toFind);
    possible = possible.filter(point => {
        const [px, py] = point.split(",").map(Number);
        return Math.abs(px - x) + Math.abs(py - y) === dis;
    });
    if (possible.length === 1) break;
}
console.log(possible[0]);


function distance(a: number, b: number): number {
    if (a === b) return 0;
    const queue: [number, number][] = [[a, 0]];
    const seen = new Set<number>([a]);

    while (queue.length > 0) {
        const [node, dist] = queue.shift()!;
        for (const next of conMap.get(node) || []) {
            if (next === b) return dist + 1;
            if (seen.has(next)) continue;
            seen.add(next);
            queue.push([next, dist + 1]);
        }
    }

    return -1;
}



