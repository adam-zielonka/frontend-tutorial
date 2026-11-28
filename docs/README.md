# Frontend tutorial

import ResumeLesson from '@site/src/components/LessonStudio/ResumeLesson';

The purpose of this tutorial is to show how my team at work builds web applications, and to share that knowledge with my colleagues and with students.

**[Start with chapter 1](./ch-01-00-explain-the-tool-set.md).** It runs in your browser; there's nothing to install yet.

<ResumeLesson />

## Who we are

We are developers at ZF, in the IT department. Our job is to create and fix the applications that help run factories, on computers, tablets and scanner devices. On the backend we have [SAP ERP](https://en.wikipedia.org/wiki/SAP_ERP), where we write REST services in [ABAP](https://en.wikipedia.org/wiki/ABAP) and store our frontend code.

There is not one frontend technology that solves all problems, and we don't have only one way to build an app. Across our projects we use [Angular](https://angular.dev/), [React](https://react.dev/) and [UI5](https://openui5.org/). There's a lot to talk about, but in this tutorial I show you only the way we build apps with React and [MobX](https://mobx.js.org/).

## The route

1. [Explain the tool set](./ch-01-00-explain-the-tool-set.md): what we use and why, plus a small TypeScript warm-up.
2. [Tools around development](./ch-02-00-tools-around-development.md): my setup on every system; then run the shipment list from chapter 1 on your computer, catch a typo with TypeScript and commit.
3. [Create base for your app](./ch-03-00-create-base-for-your-app.md): read a fresh Vite project from the outside in, clean up its template and create your own.
4. [MobX in React](./ch-04-00-mobx-and-react.md): counters, from `useState` to a MobX store, with a limit, a sum and two bonus reactions.
5. [ShippingBoard Lite](./ch-05-00-shippingboard-lite.md): add a ramp dashboard to a real app, in StackBlitz or on your computer.
6. [Tests](./ch-06-00-tests.md): test the counter store, first red, then green, then on your own.
7. [Fetch](./ch-07-00-fetch.md): load ramps with `await` and with `then`, and let the store handle loading and errors.
8. [UI5 Web Components for React](./ch-08-00-ui5-web-components.md): a pallet counter with SAP's button, icons and progress indicator, so we don't invent everything from scratch.

## How a lesson works

Read on the left, edit the code on the right and watch the preview. Stuck? Open a hint or choose **Show solution**. Your code stays in this browser; [course help](./course-help.mdx) shows how to keep a copy or continue on your computer.
