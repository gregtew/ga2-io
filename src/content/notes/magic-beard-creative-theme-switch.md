---
title: Adding a light, dark and auto switch with light-dark()
description: The site already followed the system's dark mode. A header switch now pins light or dark, with each color defined once and no flash on load.
published: 2026-12-19
kind: build-log
tags: [webdev, css, accessibility, progressive-enhancement]
project: magic-beard-creative
---

## Why

The site has had a dark theme since launch, driven by `prefers-color-scheme`. I thought some colors were broken. They weren't: my Dark Reader extension was repainting a page that was already dark. That got me wanting a switch on the site itself, so anyone can pick light, dark or auto (follow the system).

## One definition per color

The old dark theme was a `@media (prefers-color-scheme: dark)` block in the global stylesheet, plus six more in components. A switch means every one of those also has to apply when the visitor picks dark on a light system, and stay off when they pick light on a dark one. With media queries alone that doubles every block.

Instead each color token is now a `light-dark()` pair, and the theme is just `color-scheme` on the root element: `light dark` for auto, or `light` or `dark` when someone has chosen. `light-dark()` follows `color-scheme` wherever the value is used, so components only use tokens and never ask which theme is on. The six component blocks went away. Three green, amber and red status colors that were hard-coded in the service illustrations became shared tokens.

Browsers without `light-dark()` keep the light colors, because the pairs sit inside `@supports`.

## No flash, no inline script

The choice is saved in `localStorage` and applied by the small script that already runs in the page head to mark JavaScript as on. It has to be a file, since the CSP only allows scripts from the site's own domain. Because it runs before the page paints, a chosen theme never flashes the other one first. The switch's icon is picked by CSS from the same attribute, so it is right before any script wires up the button.

Two things pick a theme outside CSS: the logo's dark `<source>` and the `theme-color` metas. Each keeps its media query in a data attribute, and the script forces it on or off when a theme is chosen.

The button cycles auto, then the opposite of what the system shows, then the other, then back to auto, so the first press always changes something.

## Without JavaScript

With JavaScript off the switch is hidden and the site follows the system setting, as before. A switch that remembers its choice across pages without scripts would need a server, and this is a static site.

## Dark Reader

A `<meta name="darkreader-lock">` tag asks Dark Reader to leave the site alone, since it has its own dark theme.

## Checks

The build, link and CSP checks, axe on 13 pages in 8 views each, and the SEO check all passed. I checked in Chromium that the theme, logo and browser bar color follow the switch, that the choice survives a page change, and that a chosen theme wins over the system setting both ways. I haven't checked the Dark Reader tag with the extension itself yet.
