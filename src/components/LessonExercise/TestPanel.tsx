import React, {Fragment, useEffect, useRef, useState, type ReactNode} from 'react';
import {useSandpack} from '@codesandbox/sandpack-react';
import useBaseUrl from '@docusaurus/useBaseUrl';
import {runBrowserTests, type CaseResult, type TestReport} from '../../lib/browser-tests/run';
import {locateSyntaxError, type SyntaxLocation} from '../../lib/browser-tests/syntax';
import {useLessonStudio} from '../LessonStudio/context';
import styles from './TestPanel.module.css';

const testFile = '/Store.test.ts';
type Status = CaseResult['status'];
type Failure = Extract<TestReport, {error: string}>;
const rowClass: Record<Status, string> = {passed: '', failed: styles.failedRow, todo: styles.todoRow};
const order = ['failed', 'passed', 'todo'] as const;

/** Break code after dots and opening parentheses, never inside a name. */
function breakable(code: string) {
  const parts: ReactNode[] = [];
  let start = 0;
  for (let index = 0; index < code.length; index++) {
    if (code[index] !== '.' && code[index] !== '(') continue;
    parts.push(code.slice(start, index + 1), <wbr key={index} />);
    start = index + 1;
  }
  parts.push(code.slice(start));
  return parts;
}

const counts = (results: CaseResult[]) => order
  .map(status => [status, results.filter(test => test.status === status).length] as const)
  .filter(([, count]) => count > 0);

function StatusIcon({status, stale}: {status: Status; stale: boolean}) {
  const mark = status === 'passed' ? 'M4.6 8.3l2.2 2.2 4.6-4.8' : 'M5.4 5.4l5.2 5.2M10.6 5.4l-5.2 5.2';
  return <svg className={styles.icon} width="16" height="16" viewBox="0 0 16 16" aria-hidden="true">
    {status === 'todo'
      ? <circle className={styles.todoRing} cx="8" cy="8" r="6.6" />
      : stale
        // Results from before an edit keep their shape but lose their colour.
        ? <><circle className={styles.staleRing} cx="8" cy="8" r="6.7" /><path className={styles.staleMark} d={mark} /></>
        : <><circle className={status === 'passed' ? styles.passDisc : styles.failDisc} cx="8" cy="8" r="7.5" /><path className={styles.glyph} d={mark} /></>}
  </svg>;
}

/** Vitest's order and words: "Tests  2 failed | 4 passed (6)". Read by sight; the live region speaks. */
function Summary({results}: {results: CaseResult[]}) {
  return <span aria-hidden="true">
    <span className={styles.label}>Tests</span>{' '}
    {counts(results).map(([status, count], index) => <Fragment key={status}>
      {index > 0 && <span className={styles.separator}>|</span>}
      <span className={styles[status]}>{count} {status}</span>
    </Fragment>)}{' '}
    <span className={styles.label}>({results.length})</span>
  </span>;
}

/** What a screen reader hears once per run. */
function announcement(report: TestReport, code: Record<string, string>) {
  if ('results' in report) {
    return `Tests: ${counts(report.results).map(([status, count]) => `${count} ${status}`).join(', ')}, of ${report.results.length}.`;
  }
  if (report.syntax) {
    const place = locateSyntaxError(code[report.syntax.file] ?? '');
    return `No tests ran. Syntax error in ${report.syntax.file.slice(1)}${place ? `, line ${place.line}` : ''}.`;
  }
  return `No tests ran. ${report.runtime?.message ?? report.error}`;
}

export default function TestPanel() {
  const {sandpack} = useSandpack();
  const studio = useLessonStudio();
  const base = useBaseUrl('/course/tests/');
  const active = useRef<AbortController | null>(null);
  const panel = useRef<HTMLDivElement>(null);
  const button = useRef<HTMLButtonElement>(null);
  const refocus = useRef(false);
  const [running, setRunning] = useState(false);
  // The report and the files it ran, together, so a shown line always matches the result.
  const [outcome, setOutcome] = useState<{report: TestReport; files: Record<string, string>; signature: string} | null>(null);
  const [spoken, setSpoken] = useState('');
  const files = {'/Store.ts': sandpack.files['/Store.ts'].code, [testFile]: sandpack.files[testFile].code};
  const signature = JSON.stringify(files);
  useEffect(() => () => {active.current?.abort(); active.current = null;}, []);

  async function run() {
    const controller = new AbortController();
    const snapshot = files;
    const ranSignature = signature;
    active.current = controller;
    // The button is disabled while running; give focus back to it afterwards.
    refocus.current = document.activeElement === button.current;
    setRunning(true);
    setSpoken('Running tests…');
    const timer = window.setTimeout(() => controller.abort(), 15_000);
    let report: TestReport;
    try {
      report = await runBrowserTests(base, snapshot, controller.signal);
    } catch (error) {
      report = {error: controller.signal.aborted
        ? 'Run timed out. Check for unfinished promises or loops and try again.' : String(error)};
    } finally {
      window.clearTimeout(timer);
    }
    if (active.current !== controller) return;
    active.current = null;
    setOutcome({report, files: snapshot, signature: ranSignature});
    setSpoken(announcement(report, snapshot));
    setRunning(false);
  }

  useEffect(() => {
    if (!running && refocus.current) {
      refocus.current = false;
      button.current?.focus();
    }
  }, [running]);

  const report = outcome?.report ?? null;
  const ran = outcome?.files ?? {};
  const results = report && 'results' in report ? report.results : null;
  const edited = Boolean(outcome) && outcome?.signature !== signature;
  const stale = running || edited;
  // Show solution has read-only files without an editor to jump into.
  const canJump = !stale && !studio?.solution;
  const goTo = (line: number) => <button type="button" className={styles.goto}
    onClick={() => studio?.openFile(testFile, {line})}>Go to line {line}</button>;
  const sourceLine = (line: number | undefined) => line ? ran[testFile]?.split('\n')[line - 1]?.trim() : undefined;

  // After a run, bring the first failure into view inside the panel (not the page).
  useEffect(() => {
    const pane = panel.current;
    const failure = pane?.querySelector<HTMLElement>('[data-failed]');
    if (!pane || !failure) return;
    const bar = pane.firstElementChild?.getBoundingClientRect().height ?? 0;
    const above = failure.offsetTop - bar < pane.scrollTop;
    const below = failure.offsetTop + failure.offsetHeight > pane.scrollTop + pane.clientHeight;
    if (above || below) pane.scrollTop = failure.offsetTop - bar - 8;
  }, [outcome]);

  let status: ReactNode = 'Runs Store.test.ts right here in the page.';
  if (results) status = <Summary results={results} />;
  else if (report) status = <span className={styles.failed}>No tests ran</span>;
  else if (running) status = 'Running current files…';

  // Consecutive tests of one describe form a group, in file order.
  const groups: {name: string; tests: CaseResult[]}[] = [];
  for (const test of results ?? []) {
    const name = test.groups.join(' › ');
    const last = groups[groups.length - 1];
    if (last?.name === name) last.tests.push(test);
    else groups.push({name, tests: [test]});
  }

  return <div ref={panel} className={`${styles.panel} ${stale ? styles.stale : ''}`}>
    <div className={styles.controls}>
      <button ref={button} type="button" onClick={run} disabled={running} className={styles.run}
        data-state={running ? 'running' : report && !edited ? 'done' : 'ready'}>{running ? 'Running…' : 'Run tests'}</button>
      <span className={styles.status}>{status}</span>
      {edited && !running && <span className={styles.tag}>
        <svg width="14" height="14" viewBox="0 0 16 16" aria-hidden="true"><path className={styles.pencil} d="M3 13l.7-2.8 6.9-6.9 2.1 2.1-6.9 6.9z" /></svg>
        <span><span className={styles.srOnly}>These results are from </span>before your edit</span>
      </span>}
      <span role="status" className={styles.srOnly}>{spoken}</span>
    </div>
    {results?.every(test => test.status === 'todo') && <p className={styles.info}>
      Nothing was checked yet: a <code>test.todo</code> is only a name. Replace one with <code>test()</code> and run again.
    </p>}
    {report && 'error' in report && <ErrorCard report={report} files={ran} stale={stale}
      goTo={canJump ? goTo : undefined} />}
    {results && <ul className={styles.list}>{groups.map((group, groupIndex) => <li key={groupIndex}>
      {group.name && <div className={styles.group}>{group.name}</div>}
      <ul className={`${styles.tests} ${group.name ? styles.grouped : ''}`}>{group.tests.map((test, index) => {
        const source = sourceLine(test.line);
        return <li key={index} data-failed={test.status === 'failed' ? '' : undefined}>
          <div className={`${styles.row} ${rowClass[test.status]}`}>
            <StatusIcon status={test.status} stale={stale} />
            <span className={styles.srOnly}>{test.status}: </span>
            <span className={styles.name}>{test.title}</span>
          </div>
          {test.status === 'failed' && (stale
            ? <div className={styles.oldCard}>{test.message}{test.line ? ` · line ${test.line}` : ''}</div>
            : <div className={styles.card}>
              {test.expected !== undefined
                ? <p className={styles.diff}>
                  <span>Expected</span><code>{test.expected}</code><span>Received</span><code>{test.received}</code>
                </p>
                : <p className={styles.message}>{test.message}</p>}
              {source && <code className={styles.source}><span className={styles.lineNumber}>{test.line}</span>{breakable(source)}</code>}
              {test.line && canJump && goTo(test.line)}
            </div>)}
        </li>;
      })}</ul>
    </li>)}</ul>}
  </div>;
}

const closers: Record<string, string> = {'(': ')', '[': ']', '{': '}'};
const openers: Record<string, string> = {')': '(', ']': '[', '}': '{'};

function hint(place: SyntaxLocation | undefined) {
  if (!place) return 'Look for a missing comma, an extra word or an unfinished line.';
  if (place.kind === 'string') return `This text never ends: add the closing ${place.char}.`;
  if (place.kind === 'extra') return `This ${place.char} closes nothing: remove it, or add the ${openers[place.char]} it should close.`;
  return `This ${place.char} is never closed: add the ${closers[place.char]} where it should end.`;
}

/** A few lines around `line`, with the character at `column` marked. */
function Excerpt({code, line, column}: {code: string; line: number; column?: number | undefined}) {
  const lines = code.split('\n');
  return <div className={styles.excerpt}>
    {[line - 1, line, line + 1].filter(number => number >= 1 && number <= lines.length).map(number => {
      const text = lines[number - 1];
      return <div key={number} className={number === line ? styles.hit : undefined}>
        <span className={styles.lineNumber}>{number}</span>
        {number === line && column
          ? <>{text.slice(0, column - 1)}<mark className={styles.mark}>{text[column - 1]}</mark>{text.slice(column)}</>
          : text}
      </div>;
    })}
  </div>;
}

function ErrorCard({report, files, stale, goTo}: {
  report: Failure; files: Record<string, string>; stale: boolean; goTo: ((line: number) => ReactNode) | undefined;
}) {
  const failure = report.syntax ?? report.runtime;
  const code = failure ? files[failure.file] : undefined;
  if (!failure || code === undefined) return <div className={styles.syntax}><p>{report.error}</p></div>;
  const file = failure.file.slice(1);
  const jump = failure.file === testFile && !stale ? goTo : undefined;
  if (report.runtime) {
    const {line, message} = report.runtime;
    return <div className={styles.syntax}>
      <p className={styles.syntaxTitle}>Error in {file}{line ? `, line ${line}` : ''}, before any test ran</p>
      {line && <Excerpt code={code} line={line} />}
      <div className={styles.syntaxFoot}><span>{message}</span>{line && jump?.(line)}</div>
    </div>;
  }
  const place = locateSyntaxError(code);
  return <div className={styles.syntax}>
    <p className={styles.syntaxTitle}>Syntax error in {file}{place ? `, line ${place.line}` : ''}</p>
    {place && <Excerpt code={code} line={place.line} column={place.column} />}
    <div className={styles.syntaxFoot}><span>{hint(place)}</span>{place && jump?.(place.line)}</div>
  </div>;
}
