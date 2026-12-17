'use strict';
// Unit tests for swapit.js. Run: node --test
const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const os = require('node:os');
const path = require('node:path');
const { run, countSwap, parse } = require('../swapit.js');

function tmp(t) {
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'swapit-test-'));
  t.after(() => fs.rmSync(dir, { recursive: true, force: true }));
  return dir;
}

function swap(dir, from, to) {
  return run({ from, to, root: dir });
}

test('countSwap counts and replaces every hit', () => {
  assert.deepEqual(countSwap('a.a.a', 'a', 'b'), { text: 'b.b.b', count: 3 });
  assert.deepEqual(countSwap('none', 'x', 'y'), { text: 'none', count: 0 });
  assert.deepEqual(countSwap('aaa', 'aa', 'b'), { text: 'ba', count: 1 });
});

test('countSwap is literal, not a regex', () => {
  assert.deepEqual(countSwap('a.b axb', 'a.b', 'X'), { text: 'X axb', count: 1 });
  assert.deepEqual(countSwap('$1 $&', '$&', 'z'), { text: '$1 z', count: 1 });
});

test('parse reads flags, empty values and --check', () => {
  assert.deepEqual(parse(['--from', 'a', '--to', '', '--root', 'r']), { from: 'a', to: '', root: 'r' });
  assert.deepEqual(parse(['--from', 'a', '--to']), { from: 'a', to: '' });
  assert.deepEqual(parse(['--check']), { check: true });
});

test('run replaces text, keeps bytes it does not own', (t) => {
  const dir = tmp(t);
  fs.writeFileSync(path.join(dir, 'a.txt'), 'OLD\r\nOLD é\n');
  fs.writeFileSync(path.join(dir, 'b.txt'), 'nothing\n');
  const r = swap(dir, 'OLD', 'NEW');
  assert.equal(fs.readFileSync(path.join(dir, 'a.txt'), 'utf8'), 'NEW\r\nNEW é\n');
  assert.equal(fs.readFileSync(path.join(dir, 'b.txt'), 'utf8'), 'nothing\n');
  assert.deepEqual(r.counts, { files: 1, hits: 2, renames: 0, skipped: 0 });
});

test('run skips non-UTF-8 files and lists them', (t) => {
  const dir = tmp(t);
  const latin1 = Buffer.from([0x4f, 0x4c, 0x44, 0xe9]); // "OLD" + Latin-1 e-acute
  fs.writeFileSync(path.join(dir, 'l.txt'), latin1);
  const r = swap(dir, 'OLD', 'NEW');
  assert.ok(fs.readFileSync(path.join(dir, 'l.txt')).equals(latin1));
  assert.deepEqual(r.skipped, [{ path: 'l.txt', why: 'not text' }]);
});

test('run renames nested files and folders, deepest first', (t) => {
  const dir = tmp(t);
  fs.mkdirSync(path.join(dir, 'OLD', 'OLD'), { recursive: true });
  fs.writeFileSync(path.join(dir, 'OLD', 'OLD', 'OLD.md'), 'x');
  const r = swap(dir, 'OLD', 'NEW');
  assert.ok(fs.existsSync(path.join(dir, 'NEW', 'NEW', 'NEW.md')));
  assert.equal(r.counts.renames, 3);
});

test('run writes the receipt to --out and never edits it', (t) => {
  const dir = tmp(t);
  const out = path.join(dir, 'OLD-receipt.json');
  fs.writeFileSync(path.join(dir, 'a.txt'), 'OLD');
  fs.writeFileSync(out, '"OLD"');
  run({ from: 'OLD', to: 'NEW', root: dir, out });
  const receipt = JSON.parse(fs.readFileSync(out, 'utf8'));
  assert.equal(receipt.ok, true);
  assert.equal(receipt.counts.hits, 1);
});

test('run refuses bad input', (t) => {
  const dir = tmp(t);
  assert.throws(() => swap(dir, '', 'x'), /need --from/);
  assert.throws(() => swap(dir, 'x', 'x'), /same/);
  assert.throws(() => swap(path.join(dir, 'missing'), 'x', 'y'), /not a folder/);
});

test('a failed write is listed and the receipt is still written', (t) => {
  const dir = tmp(t);
  fs.writeFileSync(path.join(dir, 'a.txt'), 'OLD');
  fs.writeFileSync(path.join(dir, 'z.txt'), 'OLD');
  const real = fs.writeFileSync;
  t.mock.method(fs, 'writeFileSync', (file, ...rest) => {
    if (String(file).endsWith('z.txt')) throw Object.assign(new Error('denied'), { code: 'EACCES' });
    return real(file, ...rest);
  });
  const r = swap(dir, 'OLD', 'NEW');
  assert.equal(r.counts.hits, 1);
  assert.deepEqual(r.skipped, [{ path: 'z.txt', why: 'write failed, EACCES' }]);
  assert.ok(fs.existsSync(path.join(dir, 'swapit-receipt.json')));
});

test('a case-only rename goes through, also on case-insensitive disks', (t) => {
  const dir = tmp(t);
  fs.writeFileSync(path.join(dir, 'Readme.md'), 'x');
  const r = swap(dir, 'Readme', 'README');
  assert.deepEqual(r.skipped, []);
  assert.ok(fs.readdirSync(dir).includes('README.md'));
});

test('a folder that cannot be read is listed, not silently dropped', (t) => {
  const dir = tmp(t);
  fs.mkdirSync(path.join(dir, 'locked'));
  const real = fs.readdirSync;
  t.mock.method(fs, 'readdirSync', (p, ...rest) => {
    if (String(p).endsWith('locked')) throw Object.assign(new Error('denied'), { code: 'EACCES' });
    return real(p, ...rest);
  });
  const r = swap(dir, 'OLD', 'NEW');
  assert.deepEqual(r.skipped, [{ path: 'locked', why: 'folder not read, EACCES' }]);
});
