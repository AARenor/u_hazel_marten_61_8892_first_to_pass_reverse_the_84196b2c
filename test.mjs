import { spawnSync } from 'node:child_process';
import { mkdtempSync, mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';

const cases = [
  ['empty', Buffer.from(''), Buffer.from('')],
  ['one-lf', Buffer.from('\n'), Buffer.from('\n')],
  ['two-lf', Buffer.from('\n\n'), Buffer.from('\n\n')],
  ['terminal-lf', Buffer.from('a\nb\n'), Buffer.from('b\na\n')],
  ['no-terminal-lf', Buffer.from('a\nb'), Buffer.from('b\na\n')],
  ['empty-last', Buffer.from('a\n\n'), Buffer.from('\na\n')],
  ['crlf', Buffer.from('a\r\nb'), Buffer.from('b\na\r\n')],
  ['bytes', Buffer.from([0xef,0xbb,0xbf,0x61,0x00,0x0a,0xce,0xb2]), Buffer.from([0xce,0xb2,0x0a,0xef,0xbb,0xbf,0x61,0x00,0x0a])]
];
const root = mkdtempSync(join(tmpdir(), 'reverse-lines-test-'));
const entry = fileURLToPath(new URL('./main.ts', import.meta.url));
for (const [name, input, expected] of cases) {
  const inputDir = join(root, name, 'input');
  const outputDir = join(root, name, 'output');
  mkdirSync(inputDir, { recursive: true });
  mkdirSync(outputDir, { recursive: true });
  writeFileSync(join(inputDir, name + '.in'), input);
  const result = spawnSync(process.execPath, [entry], {
    env: { ...process.env, MAKEFUN_INPUT_DIR: inputDir, MAKEFUN_OUTPUT_DIR: outputDir },
    encoding: null
  });
  if (result.status !== 0) throw new Error(name + ': ' + result.stderr);
  const actual = readFileSync(join(outputDir, name + '.out'));
  if (!actual.equals(expected)) throw new Error(name + ': byte mismatch');
}
console.log('ok - ' + cases.length + ' byte-exact cases');
