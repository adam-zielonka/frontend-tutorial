# Course source

`chapters.json` holds the eight chapter ids and titles; the sidebar, the lesson
menu and the illustrations read them from there.

Each `chapters/*.json` file contains the embedded exercises of one chapter, in
order. A chapter without exercises (2 and 5 are read-and-do-it-yourself chapters)
keeps an empty array, because `pnpm course:assemble` expects all eight files.
Edit these sources and run `pnpm course:assemble` to regenerate `lessons.json`
(shared by the website and the project exporter) and `navigation.json` (built
from the numbered pages under `docs/0N-*/`, including pages without an editor).
`pnpm test` checks that both generated files are current.

Each exercise has these fields:

- `id`: `NN-SS-name`, with the chapter and step numbers of its page.
- `chapter`, `chapterTitle`: the chapter number and its title from `chapters.json`.
- `doc`: the MDX page under `docs/`, without the extension. The page mounts
  `<LessonExercise id="..." />`.
- `title`, `objective`, `tasks`, `hints`: hints are shown under the lesson; the
  rest goes into the exported project's README. Keep them short and in line with
  the page, which is the only place the lesson is taught.
- `activeFile`, `focusFiles`: the file that opens first and the files the learner
  edits. Other files are read-only support files.
- `files`, `solution`: complete runnable source maps with the same keys. The
  solution may change only focus files.
- `dependencies`: extra runtime packages. React comes from
  `project-dependencies.json`.
- `showNavigator` (optional): show the preview's address bar, for lessons whose
  result is in the URL.

Inside a sequence, a step's starter is the previous step's solution. Every step
keeps its own browser draft; edits do not move between steps.

Virtual paths such as `/App.tsx` map to `src/App.tsx` in the exported Vite
project; `/public/*` stays in `public/`. The exporter adds the entry point,
configuration, README and the draft importer.

## Where the examples come from

- Chapter 4 keeps the yellow cards, green display and blue buttons of
  [mobx-example](https://github.com/adam-zielonka/mobx-example) (MIT).
- Chapter 5 works in [ShippingBoard Lite](https://github.com/adam-zielonka/shippingboard-lite),
  branch `create-ramp-view`; chapter 7's exercises fetch its JSON from GitHub, and
  its last page works on branch `create-fetch`.

## Runtime and checks

The editor and preview run Sandpack's `react-ts` template with the step's
dependencies. The UI5 chapter uses React 18 to match the UI5 React wrapper.
The preview strips types without checking them; the exported project's
`pnpm build` type-checks. Chapter 6 runs the current test file in a small
Vitest-compatible runner inside the page; Work locally offers the same project
with real Vitest.

```sh
pnpm course:assemble
pnpm test
pnpm typecheck
pnpm course:check            # install, type-check and build every starter and solution
pnpm course:check --chapter=04
pnpm build
```

Dependency profiles share lockfiles under `locks/v6/`. After changing project
dependencies on purpose, run `node scripts/check-course.mjs --update-locks` and
commit the lockfiles. See [DEVELOPMENT.md](../DEVELOPMENT.md) for publishing
checkpoints.
