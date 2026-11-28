---
sidebar_position: 40
---

# 4. MobX in React

React for me is functions that render the user interface, and MobX is classes that hold the state of the application. In this chapter I'll show you how easy and powerful that connection is.

We'll build counters: a value and five buttons that change it. Then more counters, a limit, a sum and a field where you type the value. You need only two spells for that. The two Bonus lessons at the end keep the counters in the URL and in localStorage.

The finished app is [mobx-example](https://github.com/adam-zielonka/mobx-example) ([demo](https://adam-zielonka.github.io/mobx-example/)). Its code is a little older than these lessons (`deleteCounter`, `addOne`), so use it as a reference, not as a starting point. In your own Vite project, MobX is one command away:

```shell
pnpm add mobx mobx-react-lite
```

## Lessons

1. [Counter with useState](./04-mobx/01-counter-state.mdx)
2. [Create store + first spell](./04-mobx/02-first-spell.mdx)
3. [Second spell: observer](./04-mobx/03-second-spell.mdx)
4. [Global store + action for adding](./04-mobx/04-global-store.mdx)
5. [Limit number of counters](./04-mobx/05-limit.mdx)
6. [Action for deleting](./04-mobx/06-delete.mdx)
7. [Sum of all counters](./04-mobx/07-sum.mdx)
8. [Value to input](./04-mobx/08-value-to-input.mdx)
9. [Reaction (Bonus)](./04-mobx/09-reaction.mdx)
10. [Autorun (Bonus)](./04-mobx/10-autorun.mdx)
