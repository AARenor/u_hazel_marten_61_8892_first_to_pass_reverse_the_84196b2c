import { readdirSync, readFileSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';

const inputDir = process.env.MAKEFUN_INPUT_DIR ?? '/input';
const outputDir = process.env.MAKEFUN_OUTPUT_DIR ?? '/output';
const inputName = readdirSync(inputDir).filter((name) => name.endsWith('.in')).sort()[0];
if (inputName === undefined) throw new Error('no input file');
const input = readFileSync(join(inputDir, inputName));
const outputName = inputName.slice(0, -3) + '.out';
const outputPath = join(outputDir, outputName);

if (input.length === 0) {
  writeFileSync(outputPath, Buffer.alloc(0));
} else {
  const starts = [0];
  for (let i = 0; i < input.length; i++) {
    if (input[i] === 10 && i + 1 < input.length) starts.push(i + 1);
  }
  const hasFinalLf = input[input.length - 1] === 10;
  const lastEnd = input.length - (hasFinalLf ? 1 : 0);
  const output = Buffer.allocUnsafe(input.length + (hasFinalLf ? 0 : 1));
  let written = 0;
  for (let line = starts.length - 1; line >= 0; line--) {
    const start = starts[line];
    const end = line === starts.length - 1 ? lastEnd : starts[line + 1] - 1;
    input.copy(output, written, start, end);
    written += end - start;
    output[written++] = 10;
  }
  writeFileSync(outputPath, output.subarray(0, written));
}
