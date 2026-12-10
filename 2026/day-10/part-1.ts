import { readFileSync } from "node:fs";

let matrixSets = readFileSync("input.txt", "utf8").split("\r\n\r\n")


function splitMatrixSets(matrixSet: string) {
    const matrix = matrixSet.split("\n").map(line => [...line.trim()]).slice(1, -1);
    const walls = matrix[0].keys().filter(c => matrix.every(row => row[c] === "#")).toArray();

    return walls.slice(0, -1)
        .map((left, i) => matrix.map(row => row.slice(left + 1, walls[i + 1])))
        .filter(section => section[0].length);
}

function bfs(matrix: string[][]) {
    const y0 = matrix.findIndex(row => row.includes("@"));
    const x0 = matrix[y0].indexOf("@");
    const seen = new Set([`${x0},${y0}`]);
    const q = [[x0, y0, 0]];

    while (q.length) {
        const [x, y, moves] = q.shift()!;
        if (matrix[y][x] === "S") return moves;
        for (const [dx, dy] of [[0, 1], [0, -1], [1, 0], [-1, 0]]) {
            const nx = x + dx, ny = y + dy, key = `${nx},${ny}`;
            if (matrix[ny]?.[nx] && matrix[ny][nx] !== "#" && !seen.has(key)) {
                seen.add(key);
                q.push([nx, ny, moves + 1]);
            }
        }
    }
    return -1;
}


console.log(matrixSets
    .map(set => splitMatrixSets(set).map(bfs).reduce((a, b) => a + b, 0))
    .reduce((a, b) => a * b, 1));
