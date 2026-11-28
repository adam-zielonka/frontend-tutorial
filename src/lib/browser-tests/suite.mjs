import {transform} from 'sucrase';
import * as mobx from 'mobx';

// Executed inside a fresh worker for every run. The downloaded test file
// keeps its ordinary Vitest imports so the same source runs locally.
const format = value => {
  if (typeof value === 'string') return JSON.stringify(value);
  if (typeof value === 'function') return value.name ? `[Function ${value.name}]` : '[Function]';
  if (value instanceof Error) return `${value.name}: ${value.message}`;
  if (value && typeof value === 'object') {
    try {
      return JSON.stringify(value, (_key, item) => typeof item === 'bigint' ? `${item}n` : item);
    } catch {
      return Object.prototype.toString.call(value);
    }
  }
  return String(value);
};

function equals(a, b) {
  if (Object.is(a, b)) return true;
  if (!a || !b || typeof a !== 'object' || typeof b !== 'object') return false;
  if (Array.isArray(a) !== Array.isArray(b)) return false;
  if (a instanceof Date && b instanceof Date) return a.getTime() === b.getTime();
  if (a instanceof Map || a instanceof Set || b instanceof Map || b instanceof Set) {
    if (a.constructor !== b.constructor || a.size !== b.size) return false;
    return equals([...a], [...b]);
  }
  // Like Vitest's toEqual: compare own enumerable values and ignore undefined ones.
  const keys = value => Object.keys(value).filter(key => value[key] !== undefined);
  const left = keys(a);
  const right = keys(b);
  return left.length === right.length && left.every(key => right.includes(key) && equals(a[key], b[key]));
}

function contains(container, item) {
  if (typeof container === 'string') return container.includes(item);
  if (container && typeof container[Symbol.iterator] === 'function') return [...container].includes(item);
  throw Error(`toContain needs an array or a string, received ${format(container)}.`);
}

function thrown(callback) {
  if (typeof callback !== 'function') throw Error(`toThrow needs a function, received ${format(callback)}.`);
  try {
    callback();
  } catch (error) {
    return {error};
  }
  return null;
}

function throwMatches(error, expected) {
  if (expected === undefined) return true;
  const message = error instanceof Error ? error.message : String(error);
  if (typeof expected === 'string') return message.includes(expected);
  if (expected instanceof RegExp) return expected.test(message);
  if (typeof expected === 'function') return error instanceof expected;
  if (expected instanceof Error) return message === expected.message;
  return false;
}

function matchers(actual, negated) {
  const not = negated ? ' not' : '';
  // `values` lets the panel show Expected and Received side by side.
  function check(pass, message, values) {
    if (pass !== negated) return;
    const error = Error(message);
    if (values && !negated) Object.assign(error, values);
    throw error;
  }
  return {
    toBe(expected) {
      check(Object.is(actual, expected), negated
        ? `Expected a value other than ${format(expected)}.`
        : `Expected ${format(expected)}, received ${format(actual)}.`, {expected: format(expected), received: format(actual)});
    },
    toEqual(expected) {
      check(equals(actual, expected), negated
        ? `Expected a value not equal to ${format(expected)}.`
        : `Expected ${format(expected)}, received ${format(actual)}.`, {expected: format(expected), received: format(actual)});
    },
    toHaveLength(expected) {
      const length = actual?.length;
      check(length === expected, negated
        ? `Expected a length other than ${expected}.`
        : `Expected length ${expected}, received ${length}.`, {expected: `length ${expected}`, received: `length ${length}`});
    },
    toContain(expected) {
      check(contains(actual, expected), `Expected ${format(actual)}${not} to contain ${format(expected)}.`);
    },
    toThrow(expected) {
      const result = thrown(actual);
      const detail = expected === undefined ? '' : ` ${format(expected)}`;
      if (!result) return check(false, `Expected the function to throw${detail}.`);
      const message = result.error instanceof Error ? result.error.message : String(result.error);
      check(throwMatches(result.error, expected), negated
        ? `Expected the function not to throw${detail}, but it threw ${format(message)}.`
        : `Expected the function to throw${detail}, but it threw ${format(message)}.`);
    },
  };
}

// An unknown matcher or import gets a clear message instead of "x is not a function".
function limited(target, kind) {
  return new Proxy(target, {
    get(object, key) {
      if (key in object || typeof key === 'symbol' || key === 'then' || key === '__esModule' || key === 'default') return object[key];
      throw Error(`${kind}${String(key)} is not available in the lesson runner. Use Work locally to run full Vitest.`);
    },
  });
}

// Lesson files run through new Function with a sourceURL, so a stack frame names the file
// and line. The wrapper adds lines before the body; measure how many once.
const wrapperLines = (() => {
  try {
    new Function('exports', 'require', 'throw Error();\n//# sourceURL=lesson-probe.js')();
  } catch (error) {
    const line = Number(/lesson-probe\.js:(\d+)/.exec(String(error?.stack))?.[1]);
    if (line) return line - 1;
  }
  return undefined;
})();

/** The line in Store.test.ts that threw, or undefined when the stack does not say. */
function failedLine(error) {
  if (wrapperLines === undefined) return undefined;
  const line = Number(/Store\.test\.ts:(\d+):\d+/.exec(String(error?.stack))?.[1]);
  return line ? line - wrapperLines : undefined;
}

export async function runSuite(files) {
  const cases = [];
  const root = {name: '', hooks: {before: [], after: []}, parent: null};
  let scope = root;
  function describe(name, body) {
    const group = {name, hooks: {before: [], after: []}, parent: scope};
    scope = group;
    try { body(); } finally { scope = group.parent; }
  }
  function register(name, body, pending) {
    if (!pending && typeof body !== 'function') throw Error('A test needs a callback, or use test.todo().');
    const path = [];
    for (let group = scope; group; group = group.parent) path.unshift(group);
    const groups = path.map(group => group.name).filter(Boolean);
    cases.push({name: [...groups, name].join(' › '), title: name, groups, body, pending, path});
  }
  const it = (name, body) => register(name, body, false);
  it.todo = name => register(name, undefined, true);
  const beforeEach = hook => { scope.hooks.before.push(hook); };
  const afterEach = hook => { scope.hooks.after.push(hook); };
  const expect = actual => limited({...matchers(actual, false), not: limited(matchers(actual, true), 'expect(...).not.')}, 'expect(...).');
  const vitest = limited({
    describe: limited(describe, 'describe.'), it: limited(it, 'it.'), test: limited(it, 'test.'),
    expect, beforeEach, afterEach,
  }, '');
  const modules = new Map([['vitest', vitest], ['mobx', mobx]]);
  function load(name) {
    if (modules.has(name)) return modules.get(name);
    const file = name === './Store' || name === './Store.ts' ? '/Store.ts' : name;
    if (!['/Store.ts', '/Store.test.ts'].includes(file)) throw Error(`Unsupported lesson import: ${name}`);
    if (modules.has(file)) return modules.get(file);
    const exports = {};
    modules.set(file, exports);
    let code;
    try {
      ({code} = transform(files[file], {transforms: ['typescript', 'imports'], filePath: file}));
    } catch (error) {
      // The transform's own position is unreliable; the panel locates the error itself.
      throw Object.assign(Error(`${file}: ${error?.message ?? error}`), {syntax: {file}});
    }
    try {
      new Function('exports', 'require', `${code}\n//# sourceURL=${file.slice(1)}`)(exports, load);
    } catch (error) {
      // An error from a file this one imports already says where it comes from.
      if (error?.syntax || error?.runtime) throw error;
      const line = file === '/Store.test.ts' ? failedLine(error) : undefined;
      throw Object.assign(Error(`${file}: ${error?.message ?? error}`),
        {runtime: {file, message: String(error?.message ?? error), ...(line ? {line} : {})}});
    }
    return exports;
  }
  load('/Store.test.ts');
  if (!cases.length) throw Error('No tests found. Add a test() or test.todo() case.');
  const results = [];
  for (const {name, title, groups, body, pending, path} of cases) {
    if (pending) {
      results.push({name, title, groups, status: 'todo'});
      continue;
    }
    try {
      try {
        for (const group of path) for (const hook of group.hooks.before) await hook();
        await body();
      } finally {
        for (const group of [...path].reverse()) for (const hook of group.hooks.after) await hook();
      }
      results.push({name, title, groups, status: 'passed'});
    } catch (error) {
      const result = {name, title, groups, status: 'failed', message: String(error?.message ?? error)};
      if (typeof error?.expected === 'string') Object.assign(result, {expected: error.expected, received: error.received});
      const line = failedLine(error);
      if (line) result.line = line;
      results.push(result);
    }
  }
  return results;
}
