import {test} from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync, mkdtempSync, rmSync, writeFileSync} from 'node:fs';
import {tmpdir} from 'node:os';
import path from 'node:path';
import {execFileSync} from 'node:child_process';
import {lessons, validateLessons, projectFiles, writeProject, tagFor} from './course-project.mjs';
import {readDraft, writeDraft, draftKey, previousDraft} from '../src/components/LessonExercise/drafts.ts';
import {lessonFile, snippetSelection} from '../src/lib/lessonCode.ts';
import {runSuite} from '../src/lib/browser-tests/suite.mjs';
import {locateSyntaxError} from '../src/lib/browser-tests/syntax.ts';
const lesson = () => structuredClone(lessons[0]);
const storage = () => {const map = new Map(); return {getItem: k => map.get(k) ?? null, setItem: (k,v) => map.set(k,v)};};

test('each step has its own exercise page, and exports complete runnable projects', () => {
  validateLessons();
  for (const l of lessons) {
    const doc = readFileSync(new URL(`../docs/${l.doc}.mdx`, import.meta.url), 'utf8');
    assert.ok(doc.includes(`<LessonExercise id="${l.id}" />`));
    for (const variant of ['start', 'solution']) {
      const files = projectFiles(l, variant);
      assert.ok(files['src/App.tsx']);
      assert.ok(files['README.md'].includes(tagFor(l.id, variant)));
      assert.ok(files['import-draft.mjs']);
      const pkg = JSON.parse(files['package.json']);
      assert.equal(pkg.scripts.build, 'tsc --noEmit && vite build');
      assert.ok(pkg.dependencies.react);
      const stackblitz = JSON.parse(files['.stackblitzrc']);
      assert.equal(stackblitz.installDependencies, false, 'do not auto-install with StackBlitz pnpm 8');
      assert.equal(stackblitz.startCommand, 'npm install && npm run dev', 'install before starting Vite');
      assert.match(files['pnpm-workspace.yaml'], /packages:\n\s+- ['"]?\.['"]?\n/, 'standalone workspace includes its root');
    }
  }
});
test('drafts survive reload and remain isolated by lesson', () => {
  const s = storage(); const l = lesson();
  const files = {...l.files, '/App.tsx': 'student work'};
  assert.equal(writeDraft(s, l, files), true);
  assert.deepEqual(readDraft(s, l), files);
  assert.equal(readDraft(s, lessons[1]), null);
  assert.notEqual(l.solution['/App.tsx'], 'student work');
});
test('checkpoint packaging updates preserve existing v3 student drafts', () => {
  const s = storage(); const l = lesson();
  const files = {...l.files, '/App.tsx': 'saved before checkpoint packaging update'};
  s.setItem(`frontend-tutorial:v3:${l.id}`, JSON.stringify({baseline: JSON.stringify(l.files), files}));
  assert.deepEqual(readDraft(s, l), files);
});
test('a revised lesson keeps incompatible old drafts available without importing them', () => {
  const s = storage(); const l = lesson();
  const old = JSON.stringify({baseline: 'old starter', files: {'/App.tsx': 'old work'}});
  s.setItem(`frontend-tutorial:v3:${l.id}`, old);
  assert.equal(readDraft(s, l), null);
  assert.equal(JSON.parse(previousDraft(s, l)).files['/App.tsx'], 'old work');
  writeDraft(s, l, l.files);
  assert.equal(s.getItem(`frontend-tutorial:v3:${l.id}`), old);
  assert.deepEqual(readDraft(s, l), l.files);
});
test('code labels resolve only real lesson files and locate context without editing code', () => {
  const files = ['/App.tsx', '/Store.ts'];
  assert.equal(lessonFile('src/Store.ts — add members', files), '/Store.ts');
  assert.equal(lessonFile('/App.tsx', files), '/App.tsx');
  assert.equal(lessonFile('pnpm install', files), undefined);
  const code = 'function Counter() {\n  return counter.value;\n}';
  const selection = snippetSelection(code, 'const Counter = observer(function Counter() {');
  assert.equal(code.slice(selection.anchor, selection.head), 'Counter');
  assert.equal(snippetSelection(code, 'totally unrelated example'), undefined);
});

test('the browser simulator runs each counter checkpoint, including edited assertions and syntax errors', async () => {
  const steps = lessons.filter(item => item.chapter === '06');
  const final = lessons.find(item => item.id === '04-10-autorun').solution;
  // Chapter 6 tests the final chapter 4 classes, without their module-level browser code.
  const model = code => code.slice(code.indexOf('let nextId'), code.indexOf('export const store = new Store();'));
  assert.match(model(final['/Store.ts']), /export class CounterStore[\s\S]*export class Store/);
  for (const [index, step] of steps.entries()) {
    assert.ok(step.files['/Store.ts'].includes(model(final['/Store.ts'])));
    assert.doesNotMatch(step.files['/Store.ts'], /window|localStorage|reaction|autorun/);
    assert.equal(step.files['/App.tsx'], final['/App.tsx']);
    if (index) assert.deepEqual(step.files, steps[index - 1].solution);
    for (const [files, passed] of [[step.files, [0, 2][index]], [step.solution, [2, 6][index]]]) {
      const report = await runSuite(files);
      assert.equal(report.filter(test => test.status === 'passed').length, passed);
      assert.equal(report.filter(test => test.status === 'todo').length, 6 - passed);
    }
  }
  // 6.1 starts red: a new counter is expected to be 1.
  const edited = {...steps[0].solution};
  edited['/Store.test.ts'] = edited['/Store.test.ts'].replace('toBe(0)', 'toBe(1)');
  const failure = (await runSuite(edited)).find(test => test.status === 'failed');
  assert.match(failure.message, /Expected 1, received 0/);
  // The panel shows the values, the failing line and the describe group.
  assert.deepEqual([failure.expected, failure.received, failure.line, failure.groups, failure.title],
    ['1', '0', 7, ['CounterStore'], 'new counter']);
  const two = {...steps[1].solution};
  two['/Store.test.ts'] = two['/Store.test.ts'].replace('counter.reset();\n    expect(counter.value).toBe(0);', 'counter.reset();\n    expect(counter.value).toBe(1);')
    .replace('expect(store.counters).toHaveLength(3);', 'expect(store.counters).toHaveLength(4);');
  assert.deepEqual((await runSuite(two)).filter(test => test.status === 'failed').map(test => [test.line, test.expected, test.received]),
    [[28, '1', '0'], [53, 'length 4', 'length 3']]);
  edited['/Store.test.ts'] = 'describe(';
  await assert.rejects(runSuite(edited), error => /Store.test.ts/.test(error.message) && error.syntax?.file === '/Store.test.ts');
  // The transform blames the enclosing arrow function; the locator finds the real line.
  const broken = steps[1].solution['/Store.test.ts'].replace('counter.add(1);', 'counter.add(1;');
  const solved = steps[1].solution['/Store.test.ts'];
  assert.deepEqual(locateSyntaxError(broken), {line: 13, column: 16, kind: 'unclosed', char: '('});
  assert.deepEqual(locateSyntaxError(solved.replace('counter.add(1);', 'counter.add(1));')), {line: 13, column: 19, kind: 'extra', char: ')'});
  assert.deepEqual(locateSyntaxError(solved.replace("setValue('abc')", "setValue('abc)")), {line: 19, column: 22, kind: 'string', char: "'"});
  assert.equal(locateSyntaxError(solved), undefined);
  // A file that throws while loading names its line too.
  const loading = {...steps[1].solution, '/Store.test.ts': solved.replace("describe('Store'", "missing();\ndescribe('Store'")};
  await assert.rejects(runSuite(loading), error => error.runtime?.line === 32 && /missing is not defined/.test(error.runtime.message));
});

test('the browser simulator covers common Vitest APIs and names the ones it lacks', async () => {
  const files = {...lessons.find(item => item.chapter === '06').files};
  files['/Store.test.ts'] = `import { afterEach, beforeEach, describe, expect, it, test, vi } from 'vitest';
import { Store } from './Store';
describe('Store', () => {
  let store: Store;
  const calls: string[] = [];
  beforeEach(() => { store = new Store(); calls.push('before'); });
  afterEach(() => { calls.push('after'); });
  test('alias', () => { store.addCounter(); expect(store.counters).toHaveLength(2); });
  it('fresh store', () => { expect(store.counters).toHaveLength(1); expect(calls).toEqual(['before', 'after', 'before']); });
  it('matchers', () => {
    const [first] = store.counters;
    store.removeCounter(first);
    expect(store.counters).not.toContain(first);
    expect(['a', 'b']).toContain('b');
    expect(store.sum).not.toBe(1);
    expect(() => { throw new Error('stop'); }).toThrow('stop');
    expect(() => store.addCounter()).not.toThrow();
  });
  it('unknown matcher', () => { expect(1).toBeTruthy(); });
  it('unknown import', () => { vi.fn(); });
  it('fails clearly', () => { expect([1, 2]).toEqual([1, 3]); });
});`;
  const report = await runSuite(files);
  assert.deepEqual(report.map(test => test.status), ['passed', 'passed', 'passed', 'failed', 'failed', 'failed']);
  assert.match(report[3].message, /toBeTruthy is not available in the lesson runner/);
  assert.match(report[4].message, /vi is not available in the lesson runner/);
  assert.equal(report[5].message, 'Expected [1,3], received [1,2].');
});

test('a changed starter keeps the previous edition draft available for download', () => {
  const s = storage(); const l = lesson();
  s.setItem(`frontend-tutorial:v5:${l.id}`, JSON.stringify({baseline: 'v5 starter', files: {'/App.tsx': 'v5 work'}}));
  assert.equal(readDraft(s, l), null);
  writeDraft(s, l, l.files);
  assert.deepEqual(readDraft(s, l), l.files);
  assert.equal(JSON.parse(previousDraft(s, l)).files['/App.tsx'], 'v5 work');
});
test('the counter edition preserves previous chapter 6 drafts after new edits', () => {
  const step = lessons.find(item => item.chapter === '06');
  const s = storage();
  s.setItem(`frontend-tutorial:v5:${step.id}`, JSON.stringify({baseline: 'earlier', files: {'/Store.test.ts': 'old test'}}));
  writeDraft(s, step, step.files);
  assert.deepEqual(readDraft(s, step), step.files);
  assert.equal(JSON.parse(previousDraft(s, step)).files['/Store.test.ts'], 'old test');
});

test('corrupt, incomplete, stale, or inaccessible storage falls back safely', () => {
  const s = storage(); const l = lesson();
  s.setItem(draftKey(l), '{'); assert.equal(readDraft(s,l), null);
  s.setItem(draftKey(l), JSON.stringify({baseline:JSON.stringify(l.files), files:{}})); assert.equal(readDraft(s,l), null);
  writeDraft(s,l,l.files); l.files['/App.tsx'] += '\n// new release'; assert.equal(readDraft(s,l), null);
  const broken = {getItem() {throw Error('blocked');},setItem() {throw Error('full');}};
  assert.equal(readDraft(broken,l), null); assert.equal(writeDraft(broken,l,l.files), false);
});
test('download imports only the current lesson files; rejects wrong lessons without writes', () => {
  const l = lesson(); const directory = mkdtempSync(path.join(tmpdir(), 'course-import-test-'));
  try {
    writeProject(directory, projectFiles(l,'start'));
    const imported = {...l.files, '/App.tsx': 'my edited app', '/../outside': 'ignored'};
    const download = path.join(directory,'download.json');
    writeFileSync(download, JSON.stringify({lesson:l.id, files:imported}));
    execFileSync(process.execPath, ['import-draft.mjs', download], {cwd:directory});
    assert.equal(readFileSync(path.join(directory,'src/App.tsx'),'utf8'), 'my edited app');
    writeFileSync(download, JSON.stringify({lesson:'another',files: l.files}));
    assert.throws(() => execFileSync(process.execPath, ['import-draft.mjs',download], {cwd:directory,stdio:'pipe'}));
    assert.equal(readFileSync(path.join(directory,'src/App.tsx'),'utf8'), 'my edited app');
  } finally {rmSync(directory,{recursive:true,force:true});}
});
test('export rejects unsafe file names', () => {
  const items = structuredClone(lessons);
  items[0].files['/../escape.ts'] = 'bad';
  assert.throws(() => validateLessons(items), /Unsafe file/);
});

test('every step has focused editable files and a unique URL', () => {
  const docs = new Set();
  for (const l of lessons) {
    assert.ok(!docs.has(l.doc)); docs.add(l.doc);
    assert.ok(l.focusFiles.includes(l.activeFile));
    for (const [file, code] of Object.entries(l.solution)) {
      if (code !== l.files[file]) assert.ok(l.focusFiles.includes(file), `${l.id}: ${file} should be editable`);
    }
  }
  assert.ok(lessons.filter(l => l.chapter === '04').length >= 8, 'MobX should progress through individual concepts');
});

test('every exercise follows a visible worked example', () => {
  for (const l of lessons) {
    const doc = readFileSync(new URL(`../docs/${l.doc}.mdx`, import.meta.url), 'utf8');
    const marker = `<LessonExercise id="${l.id}" />`;
    const [before, after] = doc.split(marker);
    assert.ok(after, `${l.id}: missing workspace`);
    // A lesson hidden in a closed details element recreated the assignment-only
    // experience. Optional hints may still be collapsed; the teaching may not.
    const visible = before.replace(/<details\b(?![^>]*\bopen\b)[^>]*>[\s\S]*?<\/details>/g, '');
    assert.match(visible, /^\s*```(?:tsx?|jsx?|json|sh|bash)\b/m,
      `${l.id}: show a worked code example before the exercise`);
    assert.ok(after.trim(), `${l.id}: say what to try in the preview after the exercise`);
  }
});

test('every reading or project page shows the code or commands it talks about', () => {
  const pages = JSON.parse(readFileSync(new URL('../course/navigation.json', import.meta.url), 'utf8'));
  for (const page of pages.filter(item => !item.exerciseId)) {
    const source = readFileSync(new URL(`../docs/${page.id}.mdx`, import.meta.url), 'utf8');
    assert.match(source, /^```(?:tsx?|jsx?|json|sh|shell|bash|scss|css|diff)\b/m, `${page.id}: missing code example`);
  }
});
