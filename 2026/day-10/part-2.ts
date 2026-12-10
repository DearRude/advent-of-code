import { readFileSync } from "node:fs";

const dirs = [[0, 1], [0, -1], [1, 0], [-1, 0]];

const regions = readFileSync("input.txt", "utf8").trimEnd().split(/\r?\n\r?\n/)
    .map(region => region.split(/\r?\n/).map(line => [...line.trim()]));

function solve(grid: string[][]) {
    const w = grid[0].length;
    const open = (x: number, y: number) =>
        grid[y]?.[x] && grid[y][x] !== "#";

    const robots: number[] = [];
    const shelters = new Set<number>();
    const dist = new Map<number, number>();
    const q: number[] = [];

    for (let y = 0; y < grid.length; y++) {
        for (let x = 0; x < w; x++) {
            const id = y * w + x;
            if (grid[y][x] === "@") robots.push(id);
            if (grid[y][x] === "S") {
                shelters.add(id);
                dist.set(id, 0);
                q.push(id);
            }
        }
    }

    // distance from each tile to nearest shelter
    for (const id of q) {
        const d = dist.get(id)!, x = id % w, y = Math.trunc(id / w);
        for (const [dx, dy] of dirs) {
            const nx = x + dx, ny = y + dy, nid = ny * w + nx;
            if (open(nx, ny) && !dist.has(nid)) {
                dist.set(nid, d + 1);
                q.push(nid);
            }
        }
    }

    const heuristic = (pos: number[]) =>
        Math.max(0, ...pos.map(p => dist.get(p) ?? 1e9));

    // all robots try the same move
    const step = (pos: number[], dx: number, dy: number) => {
        const wanted = pos.map(id => {
            const nx = id % w + dx, ny = Math.trunc(id / w) + dy;
            return open(nx, ny) ? ny * w + nx : id;
        });
        const counts = new Map<number, number>();
        for (const t of wanted) counts.set(t, (counts.get(t) ?? 0) + 1);
        return wanted.map((t, i) => t === pos[i] || counts.get(t) === 1 ? t : pos[i]);
    };

    const key = (pos: number[]) => pos.join(",");
    const start = robots.toSorted((a, b) => a - b);
    if (start.every(p => shelters.has(p))) return 0;

    const seen = new Map([[key(start), 0]]);
    const buckets: [number, number[]][][] = [];
    let minF = heuristic(start);
    buckets[minF] ??= [];
    buckets[minF].push([0, start]);

    while (true) {
        while (minF < buckets.length && !buckets[minF]?.length) minF++;
        if (minF >= buckets.length) break;

        const [g, pos] = buckets[minF].pop()!;
        if (pos.every(p => shelters.has(p))) return g;
        if ((seen.get(key(pos)) ?? Infinity) < g) continue;

        for (const [dx, dy] of dirs) {
            const next = step(pos, dx, dy).toSorted((a, b) => a - b);
            const nk = key(next), ng = g + 1;
            if ((seen.get(nk) ?? Infinity) <= ng) continue;
            seen.set(nk, ng);
            const f = ng + heuristic(next);
            buckets[f] ??= [];
            buckets[f].push([ng, next]);
            if (f < minF) minF = f;
        }
    }
    return -1;
}

console.log(regions.map(solve).reduce((a, b) => a * b, 1));
