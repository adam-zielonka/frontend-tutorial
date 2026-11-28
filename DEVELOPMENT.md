# Development

Use Node.js 24.22+ (24–26) and pnpm 12. The repository pins the verified package manager and runtime.

```sh
pnpm install --frozen-lockfile
pnpm dev
pnpm build
pnpm audit --audit-level=high
```

Pull requests run validation without deploying. Pages deployment is restricted to
the default branch. Dependabot checks compatible updates weekly; major updates
are reviewed separately.

## Writing lessons

The course is the original tutorial (commit `30e83a2`) made interactive. Its voice
is the reference: a colleague showing how our team at ZF builds apps.

- Write as the author: "I" for opinions, "we" for the team's way, "you" for the
  learner. Short sentences, real context (factories, SAP/ABAP, ShippingBoard),
  opinions kept sharp. Keep the original's metaphors and headings, such as the
  MobX "first spell" and "second spell", and mark extras "(Bonus)".
- One idea per step. An embedded lesson has about 60–180 words: what and why, the
  code, then one or two sentences after `<LessonExercise id="..." />` saying what to
  try in the preview. A project step (ShippingBoard) stays under ~250 words and shows
  changed lines with `// highlight-next-line` or `// highlight-start`/`// highlight-end`.
- Let it fail, then fix it, instead of adding temporary scaffolding. Once a pattern
  has been shown, give the goal and let the Solution be the answer.
- Teach the team's pattern: a module singleton store (`export const store = new Store()`),
  arrow-function actions, data loaded in `store.init`, UI-only state in a UI store.
  No defensive code beyond the point of the step.
- Keep out of lesson text: course machinery (drafts, checkpoints, Sandpack, "starter",
  "support files"), version numbers and hashes, "Check your work" or "Sources"
  sections, syntax the learner can already see, and talk of an "original" version.
  Link official docs once, at the first mention.
- Snippets must match the starter and solution exactly. Keep reading-pane lines short.
- Concept diagrams are welcome; do not draw code or shell commands as pictures. For
  project steps prefer real screenshots in a browser frame (see below).

`pnpm test` checks the mechanics: every exercise page shows code before the editor
and says something after it, and every reading page shows the code or commands it
talks about.

## Lesson studio

All course pages use `LessonStudio`, a viewport-height React shell inspired by the
[Svelte tutorial](https://svelte.dev/tutorial/svelte/welcome-to-svelte). Docusaurus
still owns MDX, routing and search. Exercise pages show the editor and live preview
on the right; the other pages show an illustration there:

- the chapter drawing from `CourseIllustration` (home page and chapter introductions),
- a drawing of the page's own, named with `course_drawing` (`help`, `test-kinds`),
- or the page's own `course_illustration` (with `course_illustration_alt` and an
  optional one-line `course_illustration_description`). Add
  `course_illustration_frame: browser` and an optional `course_illustration_url` to
  show a screenshot inside a browser window.

Every label in a drawing must match the page it sits next to: names, numbers and
the order of steps. The drawing and screenshots fit the pane's height; Enlarge
appears only when the text would be too small to read.

Capture screenshots the way the learner will see them: one window width for a
series (chapter 5 uses 1010 CSS px), device scale factor 2, saved as `name@2x.png`
(the `@2x` suffix makes the page show it at half size), and a crop tight around what
the step changes. Headless Chromium on a server often has no UI fonts and falls back
to serif; load real fonts (for example Roboto, which Blueprint's stack reaches)
before capturing, and check that no text is serif.

The studio mounts one `CodeWorkspace`. Keep its chrome calm: one toolbar row, the
rarely used actions (download, work locally, online editor, reset, help) in the
tools menu, a single Show solution / Back to my code toggle that never overwrites the draft,
and the page-contents menu only on pages with three or more headings. On narrow
screens the Lesson/Code/Preview tabs change visibility, not component identity.
Never conditionally unmount Sandpack for a panel change: that loses the editor
selection and resets the running example.

The outer split controls reading width; the inner split controls editor height.
Both support keyboard resizing. Use `min-height: 0` through the flex ancestors and
dynamic viewport height. When changing the layout, check desktop, 375px portrait,
short landscape, panel toggles, the Solution toggle, the tools menu, navigation, the
Lessons dropdown (toggle, outside click, Escape returns focus to the trigger, Tab
departure) and heading links. Dropdown surfaces must be opaque and edged in both
themes: use `--ft-raised` with the `--ft-rule` border and `--ft-shadow-pop`.

Search uses the plugin's CSS variables; `custom.css` also themes the full results
page (`/search`). The search theme wrapper keeps the clear button labelled, bounds
the popup to the visual viewport (including the on-screen keyboard) and keeps
keyboard-selected results in view; keep these fixes in the wrapper. Search and anchor navigation must reveal the reading pane even when Code or
Preview is open.

Colours live in `src/css/custom.css` as `--ft-*` tokens for light and dark; the same
file maps Infima, Docusaurus and the search plugin onto them. Components use the
tokens, never raw colours (only Sandpack's `surface1` in `editorThemes.ts` stays a
literal, because Sandpack parses it). There is one accent, the purple. Amber means
"look here" (a drawing's focal box, a user action such as Retry) and also marks
warnings and work in progress (the progress bars in the chapter 5 and 8 drawings).
Green and red mean pass or done and fail or error, with the same values in the test
panel, the drawings, the editor and the copy tick; in a diff they mark inserted and
deleted lines. Selected prose gets the accent wash; selected code, in the reading
pane and the editor, gets the solid accent, which stays visible on a highlighted or
active line. The reading pane and the editor share one syntax palette: keywords,
the names you call or declare, and values get a colour; members, attributes and
punctuation stay ink; comments are muted italic. The Prism
theme in `docusaurus.config.ts` sets only the plain colours, `custom.css` colours the
tokens, and `src/theme/prism-include-languages.ts` makes Prism read method
declarations the way the editor does. Keep the `editorThemes.ts` objects stable to
preserve drafts. Check contrast in both themes against
[WCAG AA](https://www.w3.org/WAI/WCAG22/Understanding/contrast-minimum.html): 4.5:1
for text, including every code token on the code background and on a highlighted
line, and 3:1 for text-field edges, focus indicators and graphics that carry meaning.

## Exercises

Edit `course/chapters/*.json` and run `pnpm course:assemble`; see
[course/README.md](course/README.md) for the fields. Drafts are kept per lesson in
localStorage. The Solution view is read-only and never overwrites a draft. Sandpack
runs in a CodeSandbox iframe and needs network access; chapter 7 also fetches its
JSON from GitHub. The preview transpiles TypeScript; the exported project's build
type-checks. Chapter 6 runs a Vitest-compatible subset in a disposable worker inside
a sandboxed iframe; the site bundles the TypeScript transform and the lesson's MobX.

```sh
pnpm test          # manifest, exports, drafts, the test runner and lesson structure
pnpm typecheck
pnpm course:check  # install, type-check and build all step projects; run solution tests
pnpm course:check:online # install/build with npm for each exported dependency profile
pnpm build
```

The generated exercises use the shared pins in `course/project-dependencies.json`.
TypeScript 6 provides a JavaScript compiler that can run in StackBlitz WebContainers.
The UI5 React wrapper 2.20.1 brings in `react-table` 7, which declares React 18 peer
support, and UI5 2.21+ uses `import.meta` in code the Sandpack `react-ts` bundler
evaluates, so the UI5 profile stays on React 18 and UI5 2.20. Chapter 8 imports each
UI5 component from its own subpath; the root import fails in the preview.
Dependency profiles share pnpm lockfiles in `course/locks/v6`. After deliberately
changing project dependencies, run `node scripts/check-course.mjs --update-locks`,
then review and commit the lockfiles.

StackBlitz currently auto-selects pnpm 8.15.6, which rejects a workspace without
`packages` and cannot read pnpm 12 lockfiles. Generated workspaces include the root
package, and their `.stackblitzrc` disables automatic installation and runs
`npm install && npm run dev`, as supported by
[StackBlitz project configuration](https://developer.stackblitz.com/platform/webcontainers/project-config).

## Publishing course checkpoints

Work locally and Online editor link to published checkpoint tags. `src/lib/course.ts`
names the published edition; `scripts/course-project.mjs` names the edition being
generated.

`pnpm course:release` creates the independent branch `course-examples-v6` and two
annotated tags per step, `lesson-<id>-start-v6` and `lesson-<id>-solution-v6`. It
uses Git objects and an isolated index, without switching the website checkout.
Each tag contains a complete Vite app at its root; the branch tip is the final
solution, and its README links every checkpoint.

Run the validation commands first. Push the explicit branch and the generated step
tag refs before publishing the website, so student links resolve. Do not use
`git push --tags` (it could publish unrelated local tags). The release command
refuses to overwrite an existing checkpoint. For a later edition, set the generator
version in `scripts/course-project.mjs` and create that edition's lockfiles. Once
the new refs are published, switch the published edition in `src/lib/course.ts`.

Editor downloads contain JSON file maps. The generated projects include
`npm run import-draft -- ./download.json` to apply the matching lesson's files
locally; the importer validates the lesson and allowlists filenames before writing.

References: [Sandpack](https://sandpack.codesandbox.io/docs/getting-started/usage),
[StackBlitz Git refs](https://developer.stackblitz.com/guides/integration/open-from-github).
