import React, {useCallback, useEffect, useId, useRef, useState} from 'react';
import {createPortal} from 'react-dom';
import {SandpackProvider, SandpackCodeEditor, SandpackPreview, SandpackConsole, FileTabs, useSandpack} from '@codesandbox/sandpack-react';
import {useColorMode} from '@docusaurus/theme-common';
import type {Lesson} from '../../lib/course';
import project from '../../../course/project-dependencies.json' with {type: 'json'};
import {readDraft, writeDraft, previousDraft} from './drafts';
import {editorDark, editorLight} from './editorThemes';
import styles from './Playground.module.css';
import menuStyles from './styles.module.css';
import {useLessonStudio} from '../LessonStudio/context';
import {snippetSelection} from '../../lib/lessonCode';
import TestPanel from './TestPanel';
import type {ToolbarSlots} from './index';

type PlaygroundView = 'split' | 'code' | 'preview';
const MIN_SPLIT = 25;
const MAX_SPLIT = 75;
const clampSplit = (value: number) => Math.min(MAX_SPLIT, Math.max(MIN_SPLIT, value));

type DraftMemory = {keepDraft: (files: Record<string, string>) => void; resetSaveFailed: boolean; saved: () => void};
type Notice = {text: string; error?: boolean} | null;

/** Saves drafts and fills the toolbar's save note and the editor items of the tools menu. */
function DraftTools({lesson, solution, reset, keepDraft, resetSaveFailed, saved, slots}: {
  lesson: Lesson; solution: boolean; reset: () => void; slots: ToolbarSlots;
} & DraftMemory) {
  const {sandpack} = useSandpack();
  // Saving is quiet: a brief "Saved", or a lasting message when storage fails.
  const [notice, setNotice] = useState<Notice>(() => !solution && resetSaveFailed
    ? {text: 'Reset in this tab only. Browser storage is unavailable, so download your files before you leave.', error: true} : null);
  const [oldDraft] = useState(() => {
    try {return previousDraft(window.localStorage, lesson);} catch {return null;}
  });
  const first = useRef(true);
  useEffect(() => {
    if (!notice || notice.error) return;
    const timer = window.setTimeout(() => setNotice(null), 2500);
    return () => window.clearTimeout(timer);
  }, [notice]);
  useEffect(() => {
    if (solution) return;
    keepDraft(Object.fromEntries(Object.keys(lesson.files).map(path => [path, sandpack.files[path].code])));
    if (first.current) {first.current = false; return;}
    const timer = window.setTimeout(() => {
      const files = Object.fromEntries(Object.keys(lesson.files).map(path => [path, sandpack.files[path].code]));
      let persisted = false;
      try {persisted = writeDraft(window.localStorage, lesson, files);} catch { /* Storage access can be blocked. */ }
      if (persisted) saved();
      setNotice(persisted ? {text: 'Saved'}
        : {text: 'Browser storage is unavailable. Download your files to keep your work.', error: true});
    }, 700);
    return () => window.clearTimeout(timer);
  }, [sandpack.files, lesson, solution, keepDraft, saved]);
  // Save synchronously on unmount/page exit, including a rapid switch to the reference.
  const latest = useRef(sandpack.files);
  latest.current = sandpack.files;
  useEffect(() => {
    if (solution) return;
    const save = () => {
      const files = Object.fromEntries(Object.keys(lesson.files).map(path => [path, latest.current[path].code]));
      keepDraft(files);
      try {writeDraft(window.localStorage, lesson, files);} catch { /* Download remains available. */ }
    };
    window.addEventListener('pagehide', save);
    return () => {window.removeEventListener('pagehide', save); save();};
  }, [lesson, solution, keepDraft]);
  function saveFile(contents: string, name: string) {
    const url = URL.createObjectURL(new Blob([contents], {type: 'application/json'}));
    const link = document.createElement('a');
    link.href = url; link.download = name; link.click();
    setTimeout(() => URL.revokeObjectURL(url), 1000);
  }
  function download() {
    const files = Object.fromEntries(Object.keys(lesson.files).map(path => [path, sandpack.files[path].code]));
    saveFile(JSON.stringify({lesson: lesson.id, files}, null, 2), `${lesson.id}-${solution ? 'solution' : 'my-files'}.json`);
    setNotice({text: 'Downloaded'});
  }
  return <>
    {slots.status && createPortal(<span className={styles.saveStatus} data-save-error={notice?.error || undefined}
      role="status" aria-live="polite">{notice?.text}</span>, slots.status)}
    {slots.menu && createPortal(<>
      <button type="button" role="menuitem" tabIndex={-1} className={menuStyles.menuItem} onClick={download}>
        Download {solution ? 'solution' : 'my files'}
      </button>
      {!solution && oldDraft && <button type="button" role="menuitem" tabIndex={-1} className={menuStyles.menuItem} onClick={() => {
        saveFile(oldDraft, `${lesson.id}-previous-edition.json`);
        setNotice({text: 'Downloaded your previous draft'});
      }}>Download previous draft</button>}
      <SupportFiles lesson={lesson}/>
      {!solution && <button type="button" role="menuitem" tabIndex={-1} className={menuStyles.menuItem} onClick={() => {
        if (window.confirm('Reset this step? Your edits are replaced by the starting code.')) reset();
      }}>Reset to starting code…</button>}
    </>, slots.menu)}
  </>;
}

function SupportFiles({lesson}: {lesson: Lesson}) {
  const {sandpack} = useSandpack();
  const support = Object.keys(lesson.files).filter(path => !lesson.focusFiles.includes(path));
  if (!support.length) return null;
  // Derived from the open tabs, so a snippet that opens a support file keeps this in sync.
  const shown = support.some(path => sandpack.visibleFiles.includes(path));
  return <button type="button" role="menuitemcheckbox" aria-checked={shown} tabIndex={-1} className={menuStyles.menuItem}
    onClick={() => {
      const active = sandpack.activeFile;
      for (const path of support) {
        if (shown) sandpack.closeFile(path); else sandpack.openFile(path);
      }
      sandpack.setActiveFile(!shown || lesson.focusFiles.includes(active) ? active : lesson.activeFile);
    }}>
    Show support files<span className={menuStyles.srOnly}> (read-only)</span>
    <span className={menuStyles.check} aria-hidden="true">{shown ? '✓' : ''}</span>
  </button>;
}

function Workspace({lesson, view, solution, slots}: {lesson: Lesson; view: PlaygroundView; solution: boolean; slots: ToolbarSlots}) {
  const id = useId();
  const tabsId = useId();
  const consoleId = `${id}-console`;
  const panes = useRef<HTMLDivElement>(null);
  const codePane = useRef<HTMLElement>(null);
  const previewPane = useRef<HTMLElement>(null);
  const editor = useRef<React.ComponentRef<typeof SandpackCodeEditor>>(null);
  const [split, setSplit] = useState(60);
  const [dragging, setDragging] = useState(false);
  const [consoleOpen, setConsoleOpen] = useState(false);
  const [frameFocus, setFrameFocus] = useState(false);
  const drag = useRef<{handle: HTMLDivElement; pointerId: number; startY: number; startSplit: number; height: number} | null>(null);
  const consoleToggle = useRef<HTMLButtonElement>(null);
  const consoleClose = useRef<HTMLButtonElement>(null);
  const {sandpack} = useSandpack();
  const studio = useLessonStudio();
  const handledRequest = useRef(0);
  const request = studio?.fileRequest;
  const tests = lesson.chapter === '06';
  const closeConsole = () => {
    setConsoleOpen(false);
    consoleToggle.current?.focus();
  };

  // The file tabs sit in the toolbar row; point the editor's tab panel at them.
  useEffect(() => {
    const panel = codePane.current?.querySelector<HTMLElement>('[role="tabpanel"]');
    if (!panel) return;
    panel.id = `${sandpack.activeFile}-${tabsId}-tab-panel`;
    panel.setAttribute('aria-labelledby', `${sandpack.activeFile}-${tabsId}-tab`);
  });

  useEffect(() => {
    if (!request || !sandpack.files[request.file] || handledRequest.current === request.sequence) return;
    if (sandpack.activeFile !== request.file) {
      sandpack.openFile(request.file);
      sandpack.setActiveFile(request.file);
      return;
    }
    const frame = requestAnimationFrame(() => {
      // Sandpack renders read-only files without CodeMirror. Consume the request
      // before optional highlighting so later tab changes remain under user control.
      handledRequest.current = request.sequence;
      const cm = editor.current?.getCodemirror();
      if (!cm) {
        (slots.tabs?.querySelector<HTMLElement>('[aria-selected="true"] button') ?? codePane.current)?.focus();
        return;
      }
      // A line number (from a failed test) wins: identical lines make a text search ambiguous.
      const doc = cm.state.doc;
      const line = request.line && request.line <= doc.lines ? doc.line(request.line) : undefined;
      const selection = line
        ? {anchor: line.from + (line.text.length - line.text.trimStart().length), head: line.to}
        : snippetSelection(doc.toString(), request.snippet);
      if (selection) cm.dispatch({selection, scrollIntoView: true});
      cm.focus();
    });
    return () => cancelAnimationFrame(frame);
  }, [request, sandpack.activeFile, sandpack, slots.tabs]);

  // A mobile Lesson tab may hide the entire workspace with display:none.
  // Observe the actual pane, rather than only window resizes, and remeasure
  // CodeMirror after it becomes visible. The iframe follows its CSS size.
  useEffect(() => {
    if (!codePane.current || typeof ResizeObserver === 'undefined') return;
    let frame = 0;
    const observer = new ResizeObserver(entries => {
      if (!entries.some(entry => entry.contentRect.width > 0 && entry.contentRect.height > 0)) return;
      window.cancelAnimationFrame(frame);
      frame = window.requestAnimationFrame(() => editor.current?.getCodemirror()?.requestMeasure());
    });
    observer.observe(codePane.current);
    return () => {observer.disconnect(); window.cancelAnimationFrame(frame);};
  }, []);

  const releasePointer = useCallback(() => {
    const current = drag.current;
    drag.current = null;
    if (current?.handle.hasPointerCapture(current.pointerId)) current.handle.releasePointerCapture(current.pointerId);
  }, []);

  useEffect(() => {
    const cancel = () => {releasePointer(); setDragging(false);};
    cancel();
    window.addEventListener('blur', cancel);
    return () => {window.removeEventListener('blur', cancel); releasePointer();};
  }, [view, releasePointer]);

  useEffect(() => {
    if (consoleOpen) consoleClose.current?.focus();
  }, [consoleOpen]);

  // Focus inside the cross-origin preview frame is invisible to CSS; the page sees it as the frame being active.
  useEffect(() => {
    let timer = 0;
    const update = () => {
      window.clearTimeout(timer);
      // The active element changes after the window's blur event.
      timer = window.setTimeout(() => {
        const active = document.activeElement;
        setFrameFocus(active instanceof HTMLIFrameElement && Boolean(previewPane.current?.contains(active)));
      });
    };
    window.addEventListener('blur', update);
    window.addEventListener('focus', update);
    document.addEventListener('focusin', update);
    return () => {
      window.clearTimeout(timer);
      window.removeEventListener('blur', update);
      window.removeEventListener('focus', update);
      document.removeEventListener('focusin', update);
    };
  }, []);

  function startResize(event: React.PointerEvent<HTMLDivElement>) {
    if (!event.isPrimary || event.button !== 0 || view !== 'split' || !panes.current) return;
    const height = panes.current.getBoundingClientRect().height - event.currentTarget.getBoundingClientRect().height;
    if (height <= 0) return;
    event.preventDefault();
    event.currentTarget.focus();
    event.currentTarget.setPointerCapture(event.pointerId);
    drag.current = {handle: event.currentTarget, pointerId: event.pointerId, startY: event.clientY, startSplit: split, height};
    setDragging(true);
  }

  function moveResize(event: React.PointerEvent<HTMLDivElement>) {
    const current = drag.current;
    if (!current || current.pointerId !== event.pointerId) return;
    setSplit(clampSplit(current.startSplit + (event.clientY - current.startY) / current.height * 100));
  }

  function endResize(event: React.PointerEvent<HTMLDivElement>) {
    if (drag.current?.pointerId !== event.pointerId) return;
    releasePointer();
    setDragging(false);
  }

  function resizeWithKeyboard(event: React.KeyboardEvent<HTMLDivElement>) {
    const step = event.shiftKey ? 10 : 5;
    switch (event.key) {
      case 'ArrowUp': setSplit(value => clampSplit(value - step)); break;
      case 'ArrowDown': setSplit(value => clampSplit(value + step)); break;
      case 'Home': setSplit(MIN_SPLIT); break;
      case 'End': setSplit(MAX_SPLIT); break;
      default: return;
    }
    event.preventDefault();
  }

  return <>
    {slots.tabs && createPortal(<FileTabs className={styles.fileTabs} activeFileUniqueId={tabsId}/>, slots.tabs)}
    <div className={styles.surface}>
      <div ref={panes} className={styles.panes}>
        {/* Hiding a pane must not unmount its editor or restart its sandbox. */}
        <section ref={codePane} tabIndex={-1} id={`${id}-code`} className={styles.pane} hidden={view === 'preview'}
          style={{flexGrow: view === 'split' ? split : 1}} aria-label={solution ? 'Solution code (read-only)' : 'Code editor'}>
          {/* Chapter 6 runs tests from its own button; Sandpack's Run would start an unused bundler. */}
          <SandpackCodeEditor ref={editor} showTabs={false} showLineNumbers showInlineErrors wrapContent
            showRunButton={!tests} readOnly={solution}/>
        </section>
        <div className={styles.separator} role="separator" tabIndex={0} hidden={view !== 'split'}
          aria-label={`Resize code and ${tests ? 'test results' : 'live preview'}`} aria-orientation="horizontal" aria-controls={`${id}-code`}
          aria-valuemin={MIN_SPLIT} aria-valuemax={MAX_SPLIT} aria-valuenow={Math.round(split)}
          aria-valuetext={`${Math.round(split)}% code, ${100 - Math.round(split)}% ${tests ? 'tests' : 'preview'}`}
          aria-describedby={`${id}-resize-help`} title="Drag to resize, or use Arrow Up / Down, Home and End"
          onPointerDown={startResize} onPointerMove={moveResize} onPointerUp={endResize}
          onPointerCancel={endResize} onLostPointerCapture={endResize} onKeyDown={resizeWithKeyboard}/>
        <span id={`${id}-resize-help`} className={styles.srOnly}>Use Arrow Up or Arrow Down to resize. Home minimizes code; End maximizes code.</span>
        <section ref={previewPane} id={`${id}-preview`} className={styles.pane} hidden={view === 'code'} data-frame-focus={frameFocus || undefined}
          style={{flexGrow: view === 'split' ? 100 - split : 1}} aria-label={tests ? 'Test results' : 'Live preview'}>
          {tests ? <TestPanel/> : <SandpackPreview showOpenInCodeSandbox={false} showRefreshButton
            showNavigator={lesson.showNavigator === true}
            actionsChildren={<button ref={consoleToggle} type="button" className={`course-button ${styles.consoleToggle}`}
              aria-expanded={consoleOpen} aria-controls={consoleId} onClick={() => setConsoleOpen(value => !value)}>
              Console
            </button>}/>}
          {/* The console sits under the preview, so the app stays clickable while it is open. */}
          {!tests && <section id={consoleId} className={styles.consoleDrawer} hidden={!consoleOpen || view === 'code'} aria-label="Console and runtime errors"
            onKeyDown={event => {if (event.key === 'Escape') {event.stopPropagation(); closeConsole();}}}>
            <div className={styles.drawerHeading}>
              <span>Console</span>
              <button ref={consoleClose} type="button" className="course-button" onClick={closeConsole}>Close</button>
            </div>
            <SandpackConsole className={styles.consoleOutput} showSyntaxError maxMessageCount={200}/>
          </section>}
        </section>
      </div>
      {dragging && <div className={styles.dragShield} aria-hidden="true"/>}
    </div>
  </>;
}

function Editor({lesson, solution, reset, view, initialDraft, keepDraft, resetSaveFailed, saved, slots}: {
  lesson: Lesson; solution: boolean; reset: () => void; view: PlaygroundView; initialDraft: Record<string, string> | null;
  slots: ToolbarSlots;
} & DraftMemory) {
  const {colorMode} = useColorMode();
  const [initial] = useState(() => {
    if (solution) return lesson.solution;
    if (initialDraft) return initialDraft;
    try {return readDraft(window.localStorage, lesson) ?? lesson.files;} catch {return lesson.files;}
  });
  // Sandpack resets its file state when these prop identities change. Keep them
  // stable so toggling the theme or inspecting support files never loses edits.
  const [files] = useState(() => ({
    ...Object.fromEntries(Object.entries(initial).map(([path, code]) => [path, {code, readOnly: solution || !lesson.focusFiles.includes(path)}])),
    '/index.tsx': {code: `import React from 'react';\nimport {createRoot} from 'react-dom/client';\nimport App from './App';\ncreateRoot(document.getElementById('root')!).render(<React.StrictMode><App /></React.StrictMode>);`, hidden: true},
  }));
  const [customSetup] = useState(() => {
    const reactProfile = lesson.chapter === '08' ? project.ui5 : project;
    const {'@types/react': reactTypes, '@types/react-dom': reactDomTypes} = reactProfile.devDependencies;
    return {
      dependencies: {...reactProfile.dependencies, ...lesson.dependencies},
      devDependencies: {'@types/react': reactTypes, '@types/react-dom': reactDomTypes},
    };
  });
  const [options] = useState(() => ({activeFile: lesson.activeFile, visibleFiles: lesson.focusFiles, autorun: lesson.chapter !== '06',
    initMode: 'immediate' as const, recompileMode: 'delayed' as const, recompileDelay: 800, experimental_enableServiceWorker: true}));
  return <SandpackProvider className={styles.playground} template="react-ts" theme={colorMode === 'dark' ? editorDark : editorLight}
    files={files} customSetup={customSetup}
    options={options}>
    <DraftTools lesson={lesson} solution={solution} reset={reset} keepDraft={keepDraft} resetSaveFailed={resetSaveFailed} saved={saved} slots={slots}/>
    <Workspace lesson={lesson} view={view} solution={solution} slots={slots}/>
  </SandpackProvider>;
}

export default function Playground({lesson, solution, view = 'split', slots}: {
  lesson: Lesson; solution: boolean; view?: PlaygroundView; slots: ToolbarSlots;
}) {
  const [generation, setGeneration] = useState(0);
  const [resetting, setResetting] = useState(false);
  const memory = useRef<Record<string, string> | null>(null);
  const [resetSaveFailed, setResetSaveFailed] = useState(false);
  const keepDraft = useCallback((files: Record<string, string>) => {memory.current = files;}, []);
  const saved = useCallback(() => setResetSaveFailed(false), []);
  // Unmount first so the old editor flushes its edits before the draft is cleared.
  useEffect(() => {
    if (!resetting) return;
    // A v5 starter also masks a compatible legacy draft; deleting only the new
    // key would import that old work again on the next mount.
    memory.current = lesson.files;
    let persisted = false;
    try {persisted = writeDraft(localStorage, lesson, lesson.files);} catch { /* Storage may be blocked. */ }
    setResetSaveFailed(!persisted);
    setGeneration(value => value + 1);
    setResetting(false);
  }, [resetting, lesson]);
  if (resetting) return <p role="status">Restoring the starting code…</p>;
  return <Editor key={`${solution}-${generation}`} lesson={lesson} solution={solution} view={view}
    initialDraft={memory.current} keepDraft={keepDraft} resetSaveFailed={resetSaveFailed} saved={saved}
    reset={() => setResetting(true)} slots={slots}/>;
}
