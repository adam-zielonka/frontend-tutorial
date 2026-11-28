import lessons from '../../course/lessons.json';
import pages from '../../course/navigation.json';
import chapters from '../../course/chapters.json';

export type Lesson = {
  id: string;
  chapter: string;
  chapterTitle: string;
  focusFiles: string[];
  title: string;
  doc: string;
  objective: string;
  tasks: string[];
  hints: string[];
  activeFile: string;
  files: Record<string, string>;
  solution: Record<string, string>;
  dependencies: Record<string, string>;
  /** Show the preview's address bar, for lessons whose result is in the URL. */
  showNavigator?: boolean;
};
export const course = lessons as Lesson[];
export const coursePages = pages;
// One title per chapter, used by the home page links, sidebar and lesson menu.
export const courseChapters = chapters;
export const lastLessonKey = 'frontend-tutorial:last-lesson';
export const repository = 'https://github.com/adam-zielonka/frontend-tutorial';
// Work locally and Online editor link to published checkpoints.
export const release = 'v6';
export function lessonTag(id: string, solution = false) {
  return `lesson-${id}-${solution ? 'solution' : 'start'}-${release}`;
}
