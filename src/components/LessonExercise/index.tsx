import React, {lazy, Suspense, useState} from 'react';
import BrowserOnly from '@docusaurus/BrowserOnly';
import {course, type Lesson} from '../../lib/course';
import {useLessonStudio} from '../LessonStudio/context';
import styles from './styles.module.css';
import ToolsMenu from './ToolsMenu';

const Playground = lazy(() => import('./Playground'));
class EditorBoundary extends React.Component<{children: React.ReactNode}, {failed: boolean}> {
  state = {failed: false};
  static getDerivedStateFromError() {return {failed: true};}
  render() {
    if (this.state.failed) return <p className={styles.error} role="alert">The editor could not load. Reload this page, or choose Work locally or Online editor in the ⋯ menu.</p>;
    return this.props.children;
  }
}
function LoadingWorkspace() {
  return <div className={styles.loading} role="status"><div>Loading this step’s code…</div><div>Starting the live preview…</div></div>;
}

/** Elements in the toolbar that the playground fills from inside its Sandpack provider. */
export type ToolbarSlots = {tabs: HTMLElement | null; status: HTMLElement | null; menu: HTMLElement | null};

export function CodeWorkspace({lesson, solution, onSolutionChange, view = 'split'}: {
  lesson: Lesson;
  solution: boolean;
  onSolutionChange: (value: boolean) => void;
  view?: 'split' | 'code' | 'preview';
}) {
  const [tabs, setTabs] = useState<HTMLElement | null>(null);
  const [status, setStatus] = useState<HTMLElement | null>(null);
  const [menu, setMenu] = useState<HTMLElement | null>(null);
  return <section className={styles.workspace} data-lesson-workspace aria-label={`${lesson.title}: workspace`}>
    {/* One row: file tabs, a brief save note, the solution toggle and the tools menu.
        The mobile Preview tab shows only the app, so the row is hidden there. */}
    <div className={styles.toolbar} hidden={view === 'preview'}>
      <div ref={setTabs} className={styles.tabsSlot} />
      <div ref={setStatus} className={styles.statusSlot} />
      <button type="button" className={`course-button ${styles.solutionToggle}`}
        onClick={event => {event.currentTarget.focus(); onSolutionChange(!solution);}}>
        {/* Both labels share one grid cell, so the button keeps its width. */}
        <span className={styles.swap} data-solution={solution || undefined}>
          <span>Show solution</span><span>Back to my code</span>
        </span>
      </button>
      <ToolsMenu lesson={lesson} solution={solution} editorItems={setMenu} />
    </div>
    <div className={styles.playground}>
      <BrowserOnly fallback={<LoadingWorkspace/>}>{() => <EditorBoundary key={lesson.id}><Suspense fallback={<LoadingWorkspace/>}>
        <Playground key={lesson.id} lesson={lesson} solution={solution} view={view} slots={{tabs, status, menu}} />
      </Suspense></EditorBoundary>}</BrowserOnly>
    </div>
  </section>;
}

export default function LessonExercise({id}: {id: string}) {
  const lesson = course.find(item => item.id === id);
  const studio = useLessonStudio();
  const [standaloneSolution, setStandaloneSolution] = useState(false);
  if (!lesson) throw new Error(`Unknown lesson: ${id}`);
  const solution = studio?.solution ?? standaloneSolution;

  return <section className={styles.exercise} data-lesson-exercise aria-label="Lesson hints">
    <details className={styles.hints}>
      <summary>Need a hint?</summary>
      <ul>{lesson.hints.map(hint => <li key={hint}>{hint}</li>)}</ul>
    </details>
    {!studio && <div className={styles.standalone}><CodeWorkspace lesson={lesson} solution={solution} onSolutionChange={setStandaloneSolution} /></div>}
  </section>;
}
