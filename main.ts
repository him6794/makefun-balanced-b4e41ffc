import { readFileSync, writeFileSync, mkdirSync, readdirSync } from "node:fs";

// For each input line, report whether its brackets () [] {} are balanced
// and properly nested. Only those six bytes count; every other byte,
// including multi-byte UTF-8, is ignored. The scan works on raw bytes,
// so no decoding can disturb a line, and a stack (not recursion) keeps
// nests of any depth safe.

const inputDirectory = process.env.MAKEFUN_INPUT_DIR || "/input";
const outputDirectory = process.env.MAKEFUN_OUTPUT_DIR || "/output";
const inputFileName = readdirSync(inputDirectory).find((name) => name.endsWith(".in"));
const inputPath = `${inputDirectory}/${inputFileName}`;
const outputPath = `${outputDirectory}/${inputFileName.slice(0, -3)}.out`;

const inputBytes = readFileSync(inputPath);
const results: string[] = [];
let lineStart = 0;

for (let index = 0; index <= inputBytes.length; index++) {
  if (index === inputBytes.length || inputBytes[index] === 10) {
    // End of a line (LF, or end of file). A trailing LF ends the last
    // line and starts no further one, so an empty tail is not a line.
    if (index === inputBytes.length && lineStart === inputBytes.length) break;
    const stack: number[] = [];
    let balanced = true;
    for (let cursor = lineStart; cursor < index; cursor++) {
      const byte = inputBytes[cursor];
      if (byte === 40 || byte === 91 || byte === 123) {
        stack.push(byte);
      } else if (byte === 41 || byte === 93 || byte === 125) {
        // A closer must match the most recent opener: ( ) [ ] { }.
        const opener = stack.pop();
        const matches = opener === 40 ? byte === 41 : opener === 91 ? byte === 93 : opener === 123 && byte === 125;
        if (!matches) {
          balanced = false;
          break;
        }
      }
    }
    if (stack.length !== 0) balanced = false;
    results.push(balanced ? "true" : "false");
    lineStart = index + 1;
  }
}

mkdirSync(outputDirectory, { recursive: true });
if (results.length > 0) writeFileSync(outputPath, results.join("\n") + "\n");
else writeFileSync(outputPath, "");
