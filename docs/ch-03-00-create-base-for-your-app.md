---
sidebar_position: 30
---

# 3. Create base for your app

Let's start building a React app with Vite and pnpm. One `pnpm create vite` command gives you a handful of files and a demo page that we delete straight away. Before we build anything on top of it, let's see what those files do. A Vite project is easiest to read from the outside in:

1. `vite.config.ts`: configuration for the frontend tool.
2. `index.html`: the main HTML file, with the root div and the main script.
3. `src/main.tsx`: creates the React app in the root div.
4. `src/App.tsx`: the first component that we render.

## Lessons

1. [Follow the page into App](./03-react-basics/01-follow-the-page.mdx): in the browser. Read the entry files and clean up the template.
2. [Create your own project](./03-react-basics/02-create-your-project.mdx): on your computer. Create the app and meet the `vite.config.ts` we use at work.
