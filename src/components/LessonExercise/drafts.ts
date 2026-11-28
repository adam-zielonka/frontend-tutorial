import type {Lesson} from '../../lib/course';

type StorageLike = Pick<Storage, 'getItem' | 'setItem'>;
type StoredDraft = {baseline?: unknown; files?: unknown};

export const draftKey = (lesson: Lesson) => `frontend-tutorial:v6:${lesson.id}`;
// Earlier editions, newest first. Their drafts are read but never written.
const olderEditions = ['counter-tests', 'v5', 'v3'];
const olderKey = (lesson: Lesson, edition: string) => `frontend-tutorial:${edition}:${lesson.id}`;

function stored(storage: StorageLike, key: string): StoredDraft | null {
  try {
    const draft = JSON.parse(storage.getItem(key) ?? 'null');
    return draft && typeof draft === 'object' ? draft : null;
  } catch {return null;}
}

export function readDraft(storage: StorageLike, lesson: Lesson): Record<string, string> | null {
  const baseline = JSON.stringify(lesson.files);
  try {
    for (const key of [draftKey(lesson), ...olderEditions.map(edition => olderKey(lesson, edition))]) {
      const draft = stored(storage, key);
      if (!draft) continue;
      if (draft.baseline !== baseline || !draft.files || typeof draft.files !== 'object') return null;
      const files = draft.files as Record<string, unknown>;
      if (!Object.keys(lesson.files).every(path => typeof files[path] === 'string')) return null;
      return Object.fromEntries(Object.keys(lesson.files).map(path => [path, files[path] as string]));
    }
  } catch { /* Storage may be blocked. */ }
  return null;
}

/** Preserve incompatible old work as a download instead of silently overwriting it. */
export function previousDraft(storage: StorageLike, lesson: Lesson): string | null {
  const baseline = JSON.stringify(lesson.files);
  try {
    for (const edition of olderEditions) {
      const draft = stored(storage, olderKey(lesson, edition));
      if (!draft || draft.baseline === baseline || !draft.files || typeof draft.files !== 'object') continue;
      return JSON.stringify({lesson: lesson.id, release: edition, files: draft.files}, null, 2);
    }
  } catch { /* Storage may be blocked. */ }
  return null;
}

export function writeDraft(storage: StorageLike, lesson: Lesson, files: Record<string, string>): boolean {
  try {storage.setItem(draftKey(lesson), JSON.stringify({baseline: JSON.stringify(lesson.files), files})); return true;}
  catch {return false;}
}
