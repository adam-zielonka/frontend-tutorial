import React from 'react';
import {useCodeBlockContext} from '@docusaurus/theme-common/internal';
import type {Props} from '@theme/CodeBlock/Title';
import {useLessonStudio} from '../../../components/LessonStudio/context';
import {lessonFile} from '../../../lib/lessonCode';
import styles from './styles.module.css';

export default function CodeBlockTitle({children}: Props) {
  const studio = useLessonStudio();
  const {metadata} = useCodeBlockContext();
  const file = typeof children === 'string' ? lessonFile(children, studio?.files ?? []) : undefined;
  if (!file || !studio) return <>{children}</>;
  // A pencil, not ↗: the file opens in this page's editor; ↗ is kept for new tabs.
  return <button type="button" className={styles.file} title={`Open ${file} in the code editor`}
    aria-label={`${children}, open in the code editor`} onClick={() => studio.openFile(file, metadata.code)}>
    {children}
    <svg className={styles.cue} viewBox="0 0 16 16" aria-hidden="true" focusable="false">
      <path d="M10.5 2.5l3 3L6 13H3v-3z M9 4l3 3" />
    </svg>
  </button>;
}
