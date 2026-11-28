import React, {useEffect, useId, useRef, useState} from 'react';
import Link from '@docusaurus/Link';
import useBaseUrl from '@docusaurus/useBaseUrl';
import CodeBlock from '@theme/CodeBlock';
import {courseChapters, coursePages, lessonTag, repository, type Lesson} from '../../lib/course';
import styles from './styles.module.css';

const menuItems = (menu: HTMLElement | null) =>
  Array.from(menu?.querySelectorAll<HTMLElement>('[role^="menuitem"]') ?? []);

/**
 * The "⋯" workspace menu. It stays available while the editor loads or fails;
 * items that need the running editor (download, support files, reset) are
 * rendered into `editorItems` by the playground.
 */
export default function ToolsMenu({lesson, solution, editorItems}: {
  lesson: Lesson;
  solution: boolean;
  editorItems: (element: HTMLDivElement | null) => void;
}) {
  const base = useBaseUrl('/');
  const id = useId();
  const [open, setOpen] = useState(false);
  const anchor = useRef<HTMLDivElement>(null);
  const button = useRef<HTMLButtonElement>(null);
  const menu = useRef<HTMLDivElement>(null);
  const dialog = useRef<HTMLDialogElement>(null);
  const tag = lessonTag(lesson.id, solution);
  const counterTests = lesson.chapter === '06';
  const checkpoint = useBaseUrl(`/course/tests/${lesson.id}-${solution ? 'solution' : 'start'}`);
  // Link the extensionless page: `docusaurus serve` redirects *.html to a URL without the base path.
  const onlineEditor = counterTests ? checkpoint
    : `https://stackblitz.com/github/adam-zielonka/frontend-tutorial/tree/${tag}?file=${encodeURIComponent(`src/${lesson.activeFile.slice(1)}`)}`;
  const variant = solution ? 'solution' : 'starting code';
  const command = `git clone --depth 1 \\\n  --branch ${tag} \\\n  ${repository}.git \\\n  ${lesson.id}\ncd ${lesson.id}\npnpm install --frozen-lockfile\npnpm dev`;
  const setup = coursePages.find(page => page.id === '02-development-tools/01-run-it-locally')?.path ?? courseChapters[1].id;

  useEffect(() => {
    if (!open) return;
    menuItems(menu.current)[0]?.focus();
    const closeOutside = (event: Event) => {
      if (event.target instanceof Node && !anchor.current?.contains(event.target)) setOpen(false);
    };
    // Clicks inside the preview iframe do not reach this document.
    const closeOnBlur = () => setOpen(false);
    document.addEventListener('pointerdown', closeOutside, true);
    document.addEventListener('focusin', closeOutside);
    window.addEventListener('blur', closeOnBlur);
    return () => {
      document.removeEventListener('pointerdown', closeOutside, true);
      document.removeEventListener('focusin', closeOutside);
      window.removeEventListener('blur', closeOnBlur);
    };
  }, [open]);

  // Native listeners: the playground portals its items into this menu, and React
  // bubbles portal events through the playground instead of through the menu.
  useEffect(() => {
    const element = menu.current;
    if (!element) return;
    const close = () => {
      setOpen(false);
      button.current?.focus();
    };
    const onClick = (event: MouseEvent) => {
      // Every item closes the menu; a dialog opened by an item takes focus afterwards.
      if (event.target instanceof Element && event.target.closest('[role^="menuitem"]')) close();
    };
    const onKeyDown = (event: KeyboardEvent) => {
      const items = menuItems(element);
      const index = items.indexOf(document.activeElement as HTMLElement);
      let next = -1;
      switch (event.key) {
        case 'ArrowDown': next = (index + 1) % items.length; break;
        case 'ArrowUp': next = (index - 1 + items.length) % items.length; break;
        case 'Home': next = 0; break;
        case 'End': next = items.length - 1; break;
        case 'Escape': event.preventDefault(); event.stopPropagation(); close(); return;
        case 'Tab': setOpen(false); return;
        default: return;
      }
      event.preventDefault();
      items[next]?.focus();
    };
    element.addEventListener('click', onClick);
    element.addEventListener('keydown', onKeyDown);
    return () => {
      element.removeEventListener('click', onClick);
      element.removeEventListener('keydown', onKeyDown);
    };
  }, []);

  return <div ref={anchor} className={styles.toolsAnchor}>
    <button ref={button} type="button" className={`course-button ${styles.toolsButton}`}
      aria-haspopup="menu" aria-expanded={open} aria-controls={`${id}-menu`}
      aria-label="Workspace tools" title="Workspace tools"
      onClick={event => {
        event.currentTarget.focus({preventScroll: true});
        setOpen(value => !value);
      }}
      onKeyDown={event => {
        if (event.key !== 'ArrowDown' || open) return;
        event.preventDefault();
        setOpen(true);
      }}>
      <span aria-hidden="true">⋯</span>
    </button>
    <div ref={menu} id={`${id}-menu`} role="menu" aria-label="Workspace tools" className={styles.toolsMenu} hidden={!open}>
      <div role="none" ref={editorItems} className={styles.menuGroup} />
      <div role="separator" className={styles.menuSeparator} />
      <button type="button" role="menuitem" tabIndex={-1} className={styles.menuItem}
        aria-haspopup="dialog" aria-controls={`${id}-local`} onClick={() => dialog.current?.showModal()}>
        Work locally…
      </button>
      <a role="menuitem" tabIndex={-1} className={styles.menuItem} target="_blank" rel="noopener noreferrer"
        href={onlineEditor} title={`Open the ${variant} in StackBlitz. Your browser edits are not transferred.`}>
        Online editor<span aria-hidden="true"> ↗</span><span className={styles.srOnly}> (opens in a new tab)</span>
      </a>
      <Link role="menuitem" tabIndex={-1} className={styles.menuItem} to={counterTests ? '/course-help#running-tests' : '/course-help'}
        target="_blank" rel="noopener noreferrer">
        Help<span aria-hidden="true"> ↗</span><span className={styles.srOnly}> (opens in a new tab)</span>
      </Link>
    </div>
    <dialog ref={dialog} id={`${id}-local`} className={styles.localDialog} aria-labelledby={`${id}-title`}
      onClose={() => button.current?.focus()}
      onClick={event => {if (event.target === event.currentTarget) dialog.current?.close();}}>
      <header className={styles.localHeader}>
        <h2 id={`${id}-title`}>Work locally</h2>
        <button type="button" className="course-button" autoFocus onClick={() => dialog.current?.close()}>Close</button>
      </header>
      <div className={styles.localBody}>
        {counterTests ? <>
          <p><a href={`${checkpoint}.zip`} download>Download this step’s {variant} (.zip)</a> and extract it. Open a terminal in the folder with <code>package.json</code>. With Node.js 24 and pnpm installed, run the tests:</p>
          <CodeBlock language="bash">{'pnpm install --frozen-lockfile\npnpm test:run'}</CodeBlock>
          <p>Run <code>pnpm dev</code> to open the chapter 4 counter app.</p>
        </> : <>
          <p>You need Node.js 24, pnpm and Git (<Link onClick={() => dialog.current?.close()} to={`${base}${setup}`}>how to set them up</Link>).
            Clone this step’s {variant}:</p>
          <CodeBlock language="bash">{command}</CodeBlock>
          <p>To keep your own commits: <code>git switch -c my-work</code>.</p>
          <p><a target="_blank" rel="noopener noreferrer" href={`${repository}/tree/${tag}`}>Browse the source on GitHub<span aria-hidden="true"> ↗</span><span className={styles.srOnly}> (opens in a new tab)</span></a></p>
        </>}
        <h3>Bring your browser edits</h3>
        <p>Choose <strong>Download {solution ? 'solution' : 'my files'}</strong> in the <strong>⋯</strong> menu. It saves the lesson’s files as JSON.
          Stop the local server with Ctrl+C, copy the download into the project folder and run:</p>
        <CodeBlock language="bash">{`node import-draft.mjs ./${lesson.id}-${solution ? 'solution' : 'my-files'}.json\n${counterTests ? 'pnpm test:run' : 'pnpm dev'}`}</CodeBlock>
        <p className={styles.note}>The import replaces the project’s exercise files, so commit or back up local edits first.</p>
      </div>
    </dialog>
  </div>;
}
