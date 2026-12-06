import { readFileSync } from "node:fs";

const input = readFileSync("input.txt", "utf8")
    .trim()
    .split("\n").map(line => line.trim())
    .map(line => line.split("-"))
    .map(([from, to]) => [Number.parseInt(from), to.split(",").map(Number)]);

let conMap = new Map<number, number[]>();
let conCount = new Map<number, number>();
for (const [from, to] of input as [number, number[]][]) {
    let cons = conMap.get(from) || [];
    cons.push(...to);
    conMap.set(from, cons);
    conCount.set(from, cons.length);
    for (const t of to) {
        let cons = conMap.get(t) || [];
        cons.push(from);
        conMap.set(t, cons);
        conCount.set(t, cons.length);
    }
}

while (conCount.size > 4) {
    removeEdges();
}

console.log(conCount);

function removeEdges() {
    let conCountTemp = new Map(conCount);
    for (const [con, count] of conCountTemp) {
        if (count > 2) continue;
        conCount.delete(con);
        let cons = conMap.get(con) || [];
        for (const t of cons) {
            conCount.set(t, (conCount.get(t) || 0) - 1);
            let cons = conMap.get(t) || [];
            cons = cons.filter(c => c !== con);
            conMap.set(t, cons);
        }
    }
}




