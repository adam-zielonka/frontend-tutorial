# Describe a shipment with types — solution

Add a typed priority to every shipment, show it in the list, then see what the preview does with a typo.

## Run

Use Node.js 24.

```sh
npm install
npm run dev
```

Or use the pinned pnpm version and lockfile: `pnpm install --frozen-lockfile`, then `pnpm dev`. Run `npm run build` to type-check and bundle. Lesson 6 also uses `npm test` (watch mode) or `npm run test:run`. Its starter tests are deliberately incomplete; finish the pending cases and assertions.

## Tasks

- Add priority: 'standard' | 'express' to the Shipment interface.
- Give S-101 express priority and the other two standard, and show the priority in each list item.
- Misspell express on purpose: the preview still renders it, but pnpm build fails.

## Continue your work

A tag checkout is detached: run `git switch -c my-work` before making your own commits. To import a JSON download from the lesson editor, copy it here and run `npm run import-draft -- ./download.json` (this replaces your exercise files).

[Read the lesson](https://adam-zielonka.github.io/frontend-tutorial/01-tool-set/01-shipment-shape) · [Starter](https://github.com/adam-zielonka/frontend-tutorial/tree/lesson-01-01-shipment-shape-start-v6) · [Solution](https://github.com/adam-zielonka/frontend-tutorial/tree/lesson-01-01-shipment-shape-solution-v6)

## All checkpoints

- Describe a shipment with types: [start](https://github.com/adam-zielonka/frontend-tutorial/tree/lesson-01-01-shipment-shape-start-v6) · [solution](https://github.com/adam-zielonka/frontend-tutorial/tree/lesson-01-01-shipment-shape-solution-v6)
- Follow the page into App: [start](https://github.com/adam-zielonka/frontend-tutorial/tree/lesson-03-01-follow-the-page-start-v6) · [solution](https://github.com/adam-zielonka/frontend-tutorial/tree/lesson-03-01-follow-the-page-solution-v6)
- Counter with useState: [start](https://github.com/adam-zielonka/frontend-tutorial/tree/lesson-04-01-counter-state-start-v6) · [solution](https://github.com/adam-zielonka/frontend-tutorial/tree/lesson-04-01-counter-state-solution-v6)
- Create store + first spell: [start](https://github.com/adam-zielonka/frontend-tutorial/tree/lesson-04-02-first-spell-start-v6) · [solution](https://github.com/adam-zielonka/frontend-tutorial/tree/lesson-04-02-first-spell-solution-v6)
- Second spell: observer: [start](https://github.com/adam-zielonka/frontend-tutorial/tree/lesson-04-03-second-spell-start-v6) · [solution](https://github.com/adam-zielonka/frontend-tutorial/tree/lesson-04-03-second-spell-solution-v6)
- Global store + action for adding: [start](https://github.com/adam-zielonka/frontend-tutorial/tree/lesson-04-04-global-store-start-v6) · [solution](https://github.com/adam-zielonka/frontend-tutorial/tree/lesson-04-04-global-store-solution-v6)
- Limit number of counters: [start](https://github.com/adam-zielonka/frontend-tutorial/tree/lesson-04-05-limit-start-v6) · [solution](https://github.com/adam-zielonka/frontend-tutorial/tree/lesson-04-05-limit-solution-v6)
- Action for deleting: [start](https://github.com/adam-zielonka/frontend-tutorial/tree/lesson-04-06-delete-start-v6) · [solution](https://github.com/adam-zielonka/frontend-tutorial/tree/lesson-04-06-delete-solution-v6)
- Sum of all counters: [start](https://github.com/adam-zielonka/frontend-tutorial/tree/lesson-04-07-sum-start-v6) · [solution](https://github.com/adam-zielonka/frontend-tutorial/tree/lesson-04-07-sum-solution-v6)
- Value to input: [start](https://github.com/adam-zielonka/frontend-tutorial/tree/lesson-04-08-value-to-input-start-v6) · [solution](https://github.com/adam-zielonka/frontend-tutorial/tree/lesson-04-08-value-to-input-solution-v6)
- Reaction (Bonus): [start](https://github.com/adam-zielonka/frontend-tutorial/tree/lesson-04-09-reaction-start-v6) · [solution](https://github.com/adam-zielonka/frontend-tutorial/tree/lesson-04-09-reaction-solution-v6)
- Autorun (Bonus): [start](https://github.com/adam-zielonka/frontend-tutorial/tree/lesson-04-10-autorun-start-v6) · [solution](https://github.com/adam-zielonka/frontend-tutorial/tree/lesson-04-10-autorun-solution-v6)
- Write the first test: [start](https://github.com/adam-zielonka/frontend-tutorial/tree/lesson-06-01-first-test-start-v6) · [solution](https://github.com/adam-zielonka/frontend-tutorial/tree/lesson-06-01-first-test-solution-v6)
- Your turn: [start](https://github.com/adam-zielonka/frontend-tutorial/tree/lesson-06-02-your-turn-start-v6) · [solution](https://github.com/adam-zielonka/frontend-tutorial/tree/lesson-06-02-your-turn-solution-v6)
- Fetch using await: [start](https://github.com/adam-zielonka/frontend-tutorial/tree/lesson-07-01-await-start-v6) · [solution](https://github.com/adam-zielonka/frontend-tutorial/tree/lesson-07-01-await-solution-v6)
- Fetch using then: [start](https://github.com/adam-zielonka/frontend-tutorial/tree/lesson-07-02-then-start-v6) · [solution](https://github.com/adam-zielonka/frontend-tutorial/tree/lesson-07-02-then-solution-v6)
- Fixing store: [start](https://github.com/adam-zielonka/frontend-tutorial/tree/lesson-07-03-store-start-v6) · [solution](https://github.com/adam-zielonka/frontend-tutorial/tree/lesson-07-03-store-solution-v6)
- Swap in a UI5 Button: [start](https://github.com/adam-zielonka/frontend-tutorial/tree/lesson-08-01-provider-and-button-start-v6) · [solution](https://github.com/adam-zielonka/frontend-tutorial/tree/lesson-08-01-provider-and-button-solution-v6)
- Add an icon and a design: [start](https://github.com/adam-zielonka/frontend-tutorial/tree/lesson-08-02-icon-and-design-start-v6) · [solution](https://github.com/adam-zielonka/frontend-tutorial/tree/lesson-08-02-icon-and-design-solution-v6)
- Progress and capacity: [start](https://github.com/adam-zielonka/frontend-tutorial/tree/lesson-08-03-progress-and-capacity-start-v6) · [solution](https://github.com/adam-zielonka/frontend-tutorial/tree/lesson-08-03-progress-and-capacity-solution-v6)

These are self-contained teaching projects. The documentation website has its own dependency versions.
