import { readFileSync } from "node:fs";

const input = readFileSync("input.txt", "utf8")
    .trim()
    .split("\n").map(line => line.trim())

type Coord = {
    isKnown: boolean;
    x?: number;
    y?: number;
    depedentA?: string;
    depedentB?: string;
}
const coords = new Map<string, Coord>();

for (const line of input) {
    if (line.includes(" is at ")) { // e.g A is at 10606,13707
        const [name, coord] = line.split(" is at ");
        const [x, y] = coord.split(",").map(Number);
        coords.set(name, { isKnown: true, x, y });
    } else if (line.includes(" from ")) { // e.g B is +17,-161 from A
        const [name, rest] = line.split(" is ");
        const [coord, depedent] = rest.split(" from ");
        const [x, y] = coord.split(",").map(Number);
        coords.set(name, { isKnown: false, x, y, depedentA: depedent });
    } else if (line.includes(" between ")) { // e.g C is between D and E
        const [name, rest] = line.split(" is ");
        const [_, depedent] = rest.split("between ");
        const [depedentA, depedentB] = depedent.split(" and ");
        coords.set(name, { isKnown: false, depedentA, depedentB });
    }
}

let findStack: string[] = [];
findStack.push("SHOVEL")

console.log(coords);

while (findStack.length > 0) {
    const current = findStack.at(-1) as string;
    const coord = coords.get(current) as Coord;
    updatebasedOnDependent(current);
    if (coord.isKnown) {
        findStack.pop();
        continue;
    }
    if (coord.depedentA) {
        findStack.push(coord.depedentA);
    }
    if (coord.depedentB) {
        findStack.push(coord.depedentB);
    }
}

console.log("SHOVEL", coords.get("SHOVEL"));
console.log(coords.get("SHOVEL")?.x, coords.get("SHOVEL")?.y);

function updatebasedOnDependent(name: string) {
    const coord = coords.get(name) as Coord;
    if (coord.isKnown) {
        return;
    }
    if (coord.depedentA && coord.depedentB) {
        const dependentA = coords.get(coord.depedentA) as Coord;
        const dependentB = coords.get(coord.depedentB) as Coord;
        if (dependentA.isKnown && dependentB.isKnown) {
            coord.x = (dependentA.x! + dependentB.x!) / 2;
            coord.y = (dependentA.y! + dependentB.y!) / 2;
            coord.isKnown = true;
        }
    } else if (coord.depedentA) {
        const dependentA = coords.get(coord.depedentA) as Coord;
        if (dependentA.isKnown) {
            coord.x = coord.x! + dependentA.x!;
            coord.y = coord.y! + dependentA.y!;
            coord.isKnown = true;
        }
    }
    coords.set(name, coord);
}
