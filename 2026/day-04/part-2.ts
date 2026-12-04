import { readFileSync } from "node:fs";

const barcode = readFileSync("input.txt", "utf8")
    .trim()
    .split("\n").map(line => line.trim())
    .join("");


for (let i = 1; i <= barcode.length; i++) {
    if (isPatternLengthMatch(barcode, i)) {
        console.log(i);
        break;
    }
}


function isPatternLengthMatch(barcode: string, length: number) {
    let pattern = barcode.slice(0, length);
    for (let i = length; i < barcode.length; i += length) {
        const [match, newBarcode] = semiMatch(barcode.slice(i, i + length), pattern);
        if (!match) { return false; }
        pattern = newBarcode as string;
    }
    return true;
}

function semiMatch(a: string, b: string) {
    const chars = [...a];
    for (let i = 0; i < Math.min(chars.length, b.length); i++) {
        if (chars[i] !== b[i] && chars[i] !== "?" && b[i] !== "?") { return [false, null] }
        if (chars[i] === "?" && b[i] !== "?") { chars[i] = b[i]; }
    }
    return [true, chars.join("")];
}

