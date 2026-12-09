import { readFileSync } from "node:fs";

const corners: Record<string, string> = {
    "F": "┌",
    "7": "┐",
    "L": "└",
    "J": "┘",
};

const printTimes: Record<string, number> = {
    "|": 2,
    "-": 3,
    "┌": 5,
    "┐": 7,
    "└": 11,
    "┘": 13,
};

type Coord = {
    x: number;
    y: number;
}

type Side = "up" | "down" | "left" | "right";

const GoStatus = {
    CAN: "CAN",
    CANNOT: "CANNOT",
    HMM: "HMM",
} as const;

type GoStatus = (typeof GoStatus)[keyof typeof GoStatus];

let input = readFileSync("input.txt", "utf8")
    .trim()
    .split("\n")
    .map(line => [...line.trim()].map(char => corners[char] ?? char));

const blocked = input.map(row => row.map(() => ({
    up: false,
    down: false,
    left: false,
    right: false,
})));

const traceCount = input.reduce((count, row) => count + row.filter(cell => cell !== "#").length, 0);

console.log("\nBefore: \n");
console.log(input.map(line => line.join("")).join("\n"));

while (fillMatrix() || blockEarlyLoops()) {
    console.log("\nAfter: \n");
    console.log(input.map(line => line.join("")).join("\n"));
}

console.log(totalPrintTime());

function totalPrintTime() {
    let total = 0;
    for (let y = 0; y < input.length; y++) {
        for (let x = 0; x < input[y].length; x++) {
            const base = printTimes[input[y][x]];
            if (base === undefined) continue;
            total += base * (1 + y + 1000 * x);
        }
    }
    return total;
}

function fillMatrix() {
    let changed = false;
    for (let y = 0; y < input.length; y++) {
        for (let x = 0; x < input[y].length; x++) {
            const [tile, tileChanged] = determineTile({ x, y });
            input[y][x] = tile;
            if (tileChanged) {
                changed = true;
            }
        }
    }
    return changed;
}

function determineTile(coord: Coord): [string, boolean] {
    if (input[coord.y][coord.x] !== ".") return [input[coord.y][coord.x], false];

    const up = goUpStatus(coord);
    const down = goDownStatus(coord);
    const left = goLeftStatus(coord);
    const right = goRightStatus(coord);

    if (up !== GoStatus.CANNOT && down === GoStatus.CANNOT && left !== GoStatus.CANNOT && right === GoStatus.CANNOT) return ["┘", true];
    if (up !== GoStatus.CANNOT && down === GoStatus.CANNOT && left === GoStatus.CANNOT && right !== GoStatus.CANNOT) return ["└", true];
    if (up === GoStatus.CANNOT && down !== GoStatus.CANNOT && left !== GoStatus.CANNOT && right === GoStatus.CANNOT) return ["┐", true];
    if (up === GoStatus.CANNOT && down !== GoStatus.CANNOT && left === GoStatus.CANNOT && right !== GoStatus.CANNOT) return ["┌", true];

    if (up === GoStatus.CAN && left === GoStatus.CAN && down !== GoStatus.CAN && right !== GoStatus.CAN) return ["┘", true];
    if (up === GoStatus.CAN && right === GoStatus.CAN && down !== GoStatus.CAN && left !== GoStatus.CAN) return ["└", true];
    if (down === GoStatus.CAN && left === GoStatus.CAN && up !== GoStatus.CAN && right !== GoStatus.CAN) return ["┐", true];
    if (down === GoStatus.CAN && right === GoStatus.CAN && up !== GoStatus.CAN && left !== GoStatus.CAN) return ["┌", true];

    if (up === GoStatus.CAN && down === GoStatus.CAN && left !== GoStatus.CAN && right !== GoStatus.CAN) return ["|", true];
    if (up !== GoStatus.CAN && down !== GoStatus.CAN && left === GoStatus.CAN && right === GoStatus.CAN) return ["-", true];

    if (left === GoStatus.CANNOT && right === GoStatus.CANNOT && up !== GoStatus.CANNOT && down !== GoStatus.CANNOT) return ["|", true];
    if (up === GoStatus.CANNOT && down === GoStatus.CANNOT && left !== GoStatus.CANNOT && right !== GoStatus.CANNOT) return ["-", true];
    return [input[coord.y][coord.x], false];
}

function blockEarlyLoops() {
    let changed = false;
    const seen = new Uint8Array(input.length * input[0].length);
    for (let y = 0; y < input.length; y++) {
        for (let x = 0; x < input[y].length; x++) {
            const start = { x, y };
            if (input[y][x] === "#" || seen[y * input[0].length + x]) continue;
            if (yesNeighbors(start).length !== 1) continue;

            let length = 0;
            let prev: Coord | null = null;
            let here = start;
            while (!seen[here.y * input[0].length + here.x]) {
                seen[here.y * input[0].length + here.x] = 1;
                length++;
                const next = yesNeighbors(here).find(coord => coord.x !== prev?.x || coord.y !== prev?.y);
                if (!next || seen[next.y * input[0].length + next.x]) break;
                prev = here;
                here = next;
            }

            if (length >= traceCount || !isNeighbor(start, here) || isYesLink(start, here)) continue;
            changed = blockLink(start, here) || changed;
        }
    }
    return changed;
}

function inside(x: number, y: number) {
    return y >= 0 && x >= 0 && y < input.length && x < input[0].length && input[y][x] !== "#";
}

function yesNeighbors(coord: Coord): Coord[] {
    const tile = input[coord.y][coord.x];
    const neighbors: Coord[] = [];
    if (inside(coord.x, coord.y - 1) && (tile === "." ? goUpStatus(coord) === GoStatus.CAN : tileConnects(tile, "up"))) neighbors.push({ x: coord.x, y: coord.y - 1 });
    if (inside(coord.x, coord.y + 1) && (tile === "." ? goDownStatus(coord) === GoStatus.CAN : tileConnects(tile, "down"))) neighbors.push({ x: coord.x, y: coord.y + 1 });
    if (inside(coord.x - 1, coord.y) && (tile === "." ? goLeftStatus(coord) === GoStatus.CAN : tileConnects(tile, "left"))) neighbors.push({ x: coord.x - 1, y: coord.y });
    if (inside(coord.x + 1, coord.y) && (tile === "." ? goRightStatus(coord) === GoStatus.CAN : tileConnects(tile, "right"))) neighbors.push({ x: coord.x + 1, y: coord.y });
    return neighbors;
}

function tileConnects(tile: string, side: Side) {
    if (side === "up") return tile === "└" || tile === "┘" || tile === "|";
    if (side === "down") return tile === "┌" || tile === "┐" || tile === "|";
    if (side === "left") return tile === "┘" || tile === "┐" || tile === "-";
    return tile === "└" || tile === "┌" || tile === "-";
}

function isNeighbor(a: Coord, b: Coord) {
    return Math.abs(a.x - b.x) + Math.abs(a.y - b.y) === 1;
}

function isYesLink(a: Coord, b: Coord) {
    return yesNeighbors(a).some(coord => coord.x === b.x && coord.y === b.y);
}

function blockLink(a: Coord, b: Coord) {
    const side = sideBetween(a, b);
    const back = opposite(side);
    if (blocked[a.y][a.x][side]) return false;
    blocked[a.y][a.x][side] = true;
    blocked[b.y][b.x][back] = true;
    return true;
}

function sideBetween(from: Coord, to: Coord): Side {
    if (to.y < from.y) return "up";
    if (to.y > from.y) return "down";
    if (to.x < from.x) return "left";
    return "right";
}

function opposite(side: Side): Side {
    if (side === "up") return "down";
    if (side === "down") return "up";
    if (side === "left") return "right";
    return "left";
}

function goUpStatus(coord: Coord): GoStatus {
    if (coord.y === 0) return GoStatus.CANNOT;
    if (input[coord.y - 1][coord.x] === "┌" || input[coord.y - 1][coord.x] === "┐" || input[coord.y - 1][coord.x] === "|") return GoStatus.CAN;
    if (blocked[coord.y][coord.x].up) return GoStatus.CANNOT;
    if (input[coord.y - 1][coord.x] === ".") return GoStatus.HMM;
    return GoStatus.CANNOT;
}
function goDownStatus(coord: Coord): GoStatus {
    if (coord.y === input.length - 1) return GoStatus.CANNOT;
    if (input[coord.y + 1][coord.x] === "└" || input[coord.y + 1][coord.x] === "┘" || input[coord.y + 1][coord.x] === "|") return GoStatus.CAN;
    if (blocked[coord.y][coord.x].down) return GoStatus.CANNOT;
    if (input[coord.y + 1][coord.x] === ".") return GoStatus.HMM;
    return GoStatus.CANNOT;
}
function goLeftStatus(coord: Coord): GoStatus {
    if (coord.x === 0) return GoStatus.CANNOT;
    if (input[coord.y][coord.x - 1] === "└" || input[coord.y][coord.x - 1] === "┌" || input[coord.y][coord.x - 1] === "-") return GoStatus.CAN;
    if (blocked[coord.y][coord.x].left) return GoStatus.CANNOT;
    if (input[coord.y][coord.x - 1] === ".") return GoStatus.HMM;
    return GoStatus.CANNOT;
}
function goRightStatus(coord: Coord): GoStatus {
    if (coord.x === input[0].length - 1) return GoStatus.CANNOT;
    if (input[coord.y][coord.x + 1] === "┘" || input[coord.y][coord.x + 1] === "┐" || input[coord.y][coord.x + 1] === "-") return GoStatus.CAN;
    if (blocked[coord.y][coord.x].right) return GoStatus.CANNOT;
    if (input[coord.y][coord.x + 1] === ".") return GoStatus.HMM;
    return GoStatus.CANNOT;
}
