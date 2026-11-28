import {createContext, useContext} from 'react';

export type StudioPanel = 'lesson' | 'code' | 'preview' | 'illustration';
export const LessonStudioContext = createContext<{
  solution: boolean;
  files: string[];
  /** Open a file in the editor and select a snippet's line or a line number. */
  openFile: (file: string, target?: string | {line: number}) => void;
  fileRequest: {file: string; snippet: string | undefined; line?: number | undefined; sequence: number} | null;
} | null>(null);
export const useLessonStudio = () => useContext(LessonStudioContext);
