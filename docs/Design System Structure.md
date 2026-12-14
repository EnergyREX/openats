# Design System

This document is an explanation of how the Design System of this proyect is composed by.

To begin, the Design System is composed by the following parts:

### Tokens
Tokens are the smallest part of the ui composition, in this project we use some tokens from TailwindCSS, but at the same time, we define:
- Colors (everywhere).
- Fonts, Texts.
- Icons. We will use here Lucide icons.
- Links.
- Skeletons.
- Blankets.
- Elevations.
- Shadows

## Primitives
Primitives are components without business logic, here is not decided what to do, they are just simpler components with defined styles.

Some examples:

- Button
- Boxes
- Tooltip
- Labels
- Inputs
- Badges
- ... Etc.

We use as well BaseUI since it provides us accesibility and are unstyled components.

## Composed
More complex components, they have some behaviour, but we shouldn't have so many business Logic here as well. For example;

- Sidebars
- Tabs
- Calendars
- DataTables

## Pages
They are templates of what we are going to show to the users, contains business logic, forms... they also are responsible to give the information that the composed components need in order to work properly.