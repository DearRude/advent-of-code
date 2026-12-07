import { readFileSync } from "node:fs";

const lines = readFileSync("input.txt", "utf8")
    .trim()
    .split("\n").map(line => line.trim());

type Rat = [bigint, bigint];
const gcd = (a: bigint, b: bigint): bigint => {
    a = a < 0n ? -a : a;
    b = b < 0n ? -b : b;
    while (b !== 0n) {
        const t = a % b;
        a = b;
        b = t;
    }
    return a || 1n;
};
const rat = (n: bigint, d = 1n): Rat => {
    if (d < 0n) {
        n = -n;
        d = -d;
    }
    const g = gcd(n, d);
    return [n / g, d / g];
};
const add = (a: Rat, b: Rat): Rat => rat(a[0] * b[1] + b[0] * a[1], a[1] * b[1]);
const sub = (a: Rat, b: Rat): Rat => rat(a[0] * b[1] - b[0] * a[1], a[1] * b[1]);
const mul = (a: Rat, b: Rat): Rat => rat(a[0] * b[0], a[1] * b[1]);
const div = (a: Rat, b: Rat): Rat => rat(a[0] * b[1], a[1] * b[0]);
const ZERO: Rat = [0n, 1n];
const num = (s: string) => BigInt(Number(s));

type Stmt =
    | { kind: "at"; name: string; x: bigint; y: bigint }
    | { kind: "from"; name: string; dep: string; x: bigint; y: bigint }
    | { kind: "between"; name: string; a: string; b: string };

const stmts: Stmt[] = [];
const known = new Map<string, { x: bigint; y: bigint }>();
const adj = new Map<string, Set<string>>();
const link = (a: string, b: string) => {
    if (!adj.has(a)) adj.set(a, new Set());
    if (!adj.has(b)) adj.set(b, new Set());
    if (a !== b) {
        adj.get(a)!.add(b);
        adj.get(b)!.add(a);
    }
};

for (const line of lines) {
    if (line.includes(" is at ")) { // e.g A is at 10606,13707
        const [name, coord] = line.split(" is at ");
        const [x, y] = coord.split(",").map(num);
        known.set(name, { x, y });
        stmts.push({ kind: "at", name, x, y });
        link(name, name);
    } else if (line.includes(" from ")) { // e.g B is +17,-161 from A
        const [name, rest] = line.split(" is ");
        const [coord, dep] = rest.split(" from ");
        const [x, y] = coord.split(",").map(num);
        stmts.push({ kind: "from", name, dep, x, y });
        link(name, dep);
    } else if (line.includes(" between ")) { // e.g C is between D and E
        const [name, rest] = line.split(" is ");
        const [a, b] = rest.split("between ")[1].split(" and ");
        stmts.push({ kind: "between", name, a, b });
        link(name, a);
        link(name, b);
        link(a, b);
    }
}

const seen = new Set<string>(["X"]);
const queue = ["X"];
while (queue.length > 0) {
    const current = queue.pop() as string;
    for (const next of adj.get(current) ?? []) {
        if (!seen.has(next)) {
            seen.add(next);
            queue.push(next);
        }
    }
}

const unknowns: string[] = [];
const index = new Map<string, number>();
for (const name of seen) {
    if (known.has(name)) continue;
    index.set(name, unknowns.length);
    unknowns.push(name);
}

function solve(axis: "x" | "y") {
    const n = unknowns.length;
    const rows: Rat[][] = [];
    const equation = (terms: [string, bigint][], constant: bigint) => {
        const row = Array.from({ length: n + 1 }, () => ZERO);
        let rhs = -constant;
        for (const [name, coeff] of terms) {
            const fixed = known.get(name);
            if (fixed) rhs -= coeff * fixed[axis];
            else if (index.has(name)) row[index.get(name) as number] = add(row[index.get(name) as number], rat(coeff));
        }
        row[n] = rat(rhs);
        if (row.slice(0, n).every(value => value[0] === 0n)) {
            if (row[n][0] !== 0n) throw new Error("inconsistent location statements");
            return;
        }
        rows.push(row);
    };

    for (const stmt of stmts) {
        if (stmt.kind === "at") continue;
        const names = stmt.kind === "from" ? [stmt.name, stmt.dep] : [stmt.name, stmt.a, stmt.b];
        if (names.every(name => !seen.has(name))) continue;
        if (stmt.kind === "from") equation([[stmt.name, 1n], [stmt.dep, -1n]], -stmt[axis]);
        else equation([[stmt.name, 2n], [stmt.a, -1n], [stmt.b, -1n]], 0n);
    }

    const where = Array(n).fill(-1);
    let pivotRow = 0;
    for (let col = 0; col < n && pivotRow < rows.length; col++) {
        const pivot = rows.findIndex((row, i) => i >= pivotRow && row[col][0] !== 0n);
        if (pivot < 0) continue;
        [rows[pivotRow], rows[pivot]] = [rows[pivot], rows[pivotRow]];
        const pivotVal = rows[pivotRow][col];
        for (let j = col; j <= n; j++) rows[pivotRow][j] = div(rows[pivotRow][j], pivotVal);
        for (let i = 0; i < rows.length; i++) {
            if (i === pivotRow || rows[i][col][0] === 0n) continue;
            const factor = rows[i][col];
            for (let j = col; j <= n; j++) rows[i][j] = sub(rows[i][j], mul(factor, rows[pivotRow][j]));
        }
        where[col] = pivotRow;
        pivotRow++;
    }

    const col = index.get("X") as number;
    const row = rows[where[col]];
    return row[n][0];
}

console.log(`${solve("x")},${solve("y")}`);
