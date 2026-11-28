---
sidebar_position: 50
course_illustration: "/course/shippingboard/00-what-we-want.jpeg"
course_illustration_frame: browser
course_illustration_url: "adam-zielonka.github.io/shippingboard-lite/"
course_illustration_alt: "The ShippingBoard Lite dashboard: one box per ramp, with loading cards that show the customer, the time window and pallet progress."
course_illustration_description: "What we're planning to build."
---

# 5. ShippingBoard Lite

In this chapter we have a job: add a second view to ShippingBoard Lite. Right now all loadings are displayed as a table:

![ShippingBoard Lite today: a table of loadings with time, customer, pallets and ramp.](/course/shippingboard/01-what-we-have.jpeg)

What the business needs is an overview of what they have on the loading ramps: a box for every ramp, with its loadings inside. You can click through the finished dashboard in the [live demo](https://adam-zielonka.github.io/shippingboard-lite/). It's a bit newer than the version we start from, so don't worry about small differences. You can start from here: [shippingboard-lite in StackBlitz](https://stackblitz.com/github/adam-zielonka/shippingboard-lite/tree/3634bcb9a1ee0ecf8bd9e956550970ff159a6c99).

We'll build it in the real project, the way we work every day: the view goes into the UI store, each ramp knows its own loadings and status, and the components only show what the stores already know.

## Lessons

1. [Preparing workspace](./05-shippingboard/01-prepare-workspace.mdx)
2. [Store info about view](./05-shippingboard/02-view-in-ui-store.mdx)
3. [Add view to URL params](./05-shippingboard/03-view-in-url.mdx)
4. [Create RampBox](./05-shippingboard/04-ramp-box.mdx)
5. [Create LoadingBox](./05-shippingboard/05-loading-box.mdx)
6. [Loadings on each ramp](./05-shippingboard/06-ramp-loadings.mdx)
7. [Add status to RampBox](./05-shippingboard/07-ramp-status.mdx)
8. [Ramp status and quantity in details](./05-shippingboard/08-details-occupancy.mdx)
