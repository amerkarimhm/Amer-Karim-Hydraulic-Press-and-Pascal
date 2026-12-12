import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import vm from 'node:vm';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import H from '../lib.js';

const here = path.dirname(fileURLToPath(import.meta.url));
const root = path.join(here, '..');
const libSource = readFileSync(path.join(root, 'lib.js'), 'utf8');
const pageSource = readFileSync(path.join(root, 'index.html'), 'utf8');
const near = (got, want, tol) => Math.abs(got - want) <= tol;

test('a hundred newtons on 5 cm squared gives 200 kPa and ten thousand newtons out', () => {
  const r = H.press(100, 5, 500);
  assert.ok(near(r.pressurePa, 200000, 1));
  assert.ok(near(r.pressureKpa, 200, 1e-6));
  assert.ok(near(r.forceOut, 10000, 0.01));
  assert.ok(near(r.advantage, 100, 1e-12));
});

test('the force grows with the area ratio and the pressure does not change with it', () => {
  const a = H.press(100, 5, 500);
  const b = H.press(100, 5, 1000);
  assert.ok(near(a.pressurePa, b.pressurePa, 1e-9));
  assert.ok(near(b.forceOut / a.forceOut, 2, 1e-12));
});

test('the distance is paid back exactly: 20 cm in gives 0.2 cm out', () => {
  const r = H.travel(20, 5, 500, 100, 10000);
  assert.ok(near(r.distanceOutCm, 0.2, 1e-9));
  assert.ok(near(r.volumeMovedCm3, 100, 1e-9));
});

test('the work in equals the work out, which is the point of the machine', () => {
  const r = H.travel(20, 5, 500, 100, 10000);
  assert.ok(near(r.workInJ, 20, 1e-9));
  assert.ok(near(r.workOutJ, 20, 1e-9));
  assert.ok(near(r.workInJ, r.workOutJ, 1e-9));
});

test('with 80 percent efficiency the force out falls to 8000 N and 4 J goes missing', () => {
  const r = H.withEfficiency(100, 5, 500, 20, 80);
  assert.ok(near(r.forceOut, 8000, 0.01));
  assert.ok(near(r.workInJ, 20, 1e-9));
  assert.ok(near(r.workOutJ, 16, 1e-9));
  assert.ok(near(r.lostJ, 4, 1e-9));
});

test('full efficiency loses nothing', () => {
  const r = H.withEfficiency(100, 5, 500, 20, 100);
  assert.ok(near(r.lostJ, 0, 1e-9));
});

test('lifting nine thousand newtons ten centimetres takes fifty strokes', () => {
  const r = H.strokes(9000, 10, 20, 5, 500, 80);
  assert.ok(near(r.risePerStrokeCm, 0.2, 1e-9));
  assert.equal(r.strokes, 50);
  assert.ok(near(r.forceNeededN, 112.5, 1e-9));
  assert.ok(near(r.workDoneJ, 900, 1e-9));
});

test('a bigger load needs more force, and the work follows the height', () => {
  const a = H.strokes(5000, 10, 20, 5, 500, 100);
  const b = H.strokes(10000, 10, 20, 5, 500, 100);
  assert.ok(near(b.forceNeededN / a.forceNeededN, 2, 1e-12));
  assert.ok(near(H.strokes(5000, 20, 20, 5, 500, 100).workDoneJ / a.workDoneJ, 2, 1e-12));
});

test('a height that is not a whole number of strokes rounds up', () => {
  const r = H.strokes(9000, 10.1, 20, 5, 500, 100);
  assert.equal(r.strokes, 51);
});

test('every refusal carries its Arabic message', () => {
  assert.throws(() => H.press(0, 5, 500), /القوة على المكبس الصغير لازم تكون أكبر من صفر/);
  assert.throws(() => H.press(100, 0, 500), /مساحة المكبس الصغير لازم تكون أكبر من صفر/);
  assert.throws(() => H.press(100, 5, 0), /مساحة المكبس الكبير لازم تكون أكبر من صفر/);
  assert.throws(() => H.travel(0, 5, 500, 100, 10000), /مسافة المكبس الصغير لازم تكون أكبر من صفر/);
  assert.throws(() => H.withEfficiency(100, 5, 500, 20, 0), /الكفاءة لازم تكون بين صفر و100 بالمائة/);
  assert.throws(() => H.withEfficiency(100, 5, 500, 20, 120), /الكفاءة لازم تكون بين صفر و100/);
  assert.throws(() => H.strokes(0, 10, 20, 5, 500, 100), /الحمل لازم يكون أكبر من صفر/);
  assert.throws(() => H.strokes(9000, 0, 20, 5, 500, 100), /الارتفاع المطلوب لازم يكون أكبر من صفر/);
});

test('the library works in a bare context with no module object', () => {
  const sandbox = {};
  vm.createContext(sandbox);
  vm.runInContext(libSource, sandbox);
  assert.ok(sandbox.Hydraulic);
  assert.ok(near(sandbox.Hydraulic.press(100, 5, 500).forceOut, 10000, 0.01));
});

test('the page loads the same library and does no arithmetic of its own', () => {
  const tags = pageSource.match(/<script src="lib\.js[^"]*"><\/script>/g) || [];
  assert.equal(tags.length, 1);
  ['Hydraulic.press', 'Hydraulic.travel', 'Hydraulic.withEfficiency', 'Hydraulic.strokes'].forEach((call) => {
    assert.ok(pageSource.includes(call), 'the page must call ' + call);
  });
  assert.ok(!/1e-4/.test(pageSource), 'the page must not convert units itself');
});
