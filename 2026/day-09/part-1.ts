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


console.log("\nBefore: \n");
console.log(input.map(line => line.join("")).join("\n"));

while (fillMatrix()) {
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


function goUpStatus(coord: Coord): GoStatus {
    if (coord.y === 0) return GoStatus.CANNOT;
    if (input[coord.y - 1][coord.x] === "┌" || input[coord.y - 1][coord.x] === "┐" || input[coord.y - 1][coord.x] === "|") return GoStatus.CAN;
    if (input[coord.y - 1][coord.x] === ".") return GoStatus.HMM;
    return GoStatus.CANNOT;
}
function goDownStatus(coord: Coord): GoStatus {
    if (coord.y === input.length - 1) return GoStatus.CANNOT;
    if (input[coord.y + 1][coord.x] === "└" || input[coord.y + 1][coord.x] === "┘" || input[coord.y + 1][coord.x] === "|") return GoStatus.CAN;
    if (input[coord.y + 1][coord.x] === ".") return GoStatus.HMM;
    return GoStatus.CANNOT;
}
function goLeftStatus(coord: Coord): GoStatus {
    if (coord.x === 0) return GoStatus.CANNOT;
    if (input[coord.y][coord.x - 1] === "└" || input[coord.y][coord.x - 1] === "┌" || input[coord.y][coord.x - 1] === "-") return GoStatus.CAN;
    if (input[coord.y][coord.x - 1] === ".") return GoStatus.HMM;
    return GoStatus.CANNOT;
}
function goRightStatus(coord: Coord): GoStatus {
    if (coord.x === input[0].length - 1) return GoStatus.CANNOT;
    if (input[coord.y][coord.x + 1] === "┘" || input[coord.y][coord.x + 1] === "┐" || input[coord.y][coord.x + 1] === "-") return GoStatus.CAN;
    if (input[coord.y][coord.x + 1] === ".") return GoStatus.HMM;
    return GoStatus.CANNOT;
}