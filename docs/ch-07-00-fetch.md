---
sidebar_position: 70
---

# 7. Fetch

Until now ShippingBoard imported its customers and ramps as JSON files. In our apps the data lives in SAP, and the frontend asks ABAP REST services for it. Normally the API is on the same domain as the web app, so the base URL can be `/api/`. We don't have SAP here, so we get the same JSON files from GitHub.

We ask for them first with `await`, then with `then`. At the end we fix the store, so the user can tell "no ramps" from "no answer".

## Lessons

1. [Fetch using await](./07-fetch/01-await.mdx)
2. [Fetch using then](./07-fetch/02-then.mdx)
3. [Fixing store](./07-fetch/03-store.mdx)
4. [Do it in ShippingBoard](./07-fetch/04-shippingboard.mdx)

Lessons 7.1–7.3 run here in the browser; 7.4 continues on your computer in [shippingboard-lite, branch create-fetch](https://github.com/adam-zielonka/shippingboard-lite/tree/create-fetch).
