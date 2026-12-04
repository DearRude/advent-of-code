import { readFileSync } from "node:fs";

const input = readFileSync("input-sample.txt", "utf8")
    .trim()
    .split("\n").map(line => line.trim())


let sumOfSmallest = 0
for (const barcode of input) {
    for (let i = 1; i <= barcode.length; i++) {
        if (isPatternLengthMatch(barcode, i)) {
            sumOfSmallest += i;
            console.log(barcode, i);
            break;
        }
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

console.log(sumOfSmallest);
