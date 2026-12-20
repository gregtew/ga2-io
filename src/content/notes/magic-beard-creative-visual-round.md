---
title: Trading paragraphs for pictures across the site
description: A compass that follows the pointer, a Venn diagram that is the layout, one photo followed from plan to page, and an About page with half the words.
published: 2026-12-20
kind: build-log
tags: [webdev, css, progressive-enhancement, accessibility]
project: magic-beard-creative
---

## Why

After launch, a few sections of the site still explained things in paragraphs where a picture would do the job. The About page was the wordiest page on the site. The Tech consulting page squeezed its one diagram between two cards. The Photography page used its second film strip of the page to explain a shoot. I worked through them as one round and shipped them in one release.

Every piece follows the same rules as the rest of the site: it works with JavaScript off, the movement goes away with reduced motion, it uses only the existing color tokens so the light, dark and auto themes all work, and nothing loads from another domain.

## A compass on the About page

The "where we work" section got a field compass with Des Moines' coordinates. With JavaScript, the needle swings toward the pointer, or the last tap on a phone, on a light spring. It overshoots a little and settles like a real needle, takes the short way round, and drifts back to north after 6 seconds alone. It only animates while it is on screen. With JavaScript off or reduced motion, it points north.

The CSP allows no inline styles, so the script sets the needle's angle through the CSSOM instead of a `style` attribute.

## The Consulting Venn diagram became the layout

The "A partnership" section had a small Venn diagram between a "Sounds like you?" card and a "We bring" card. Now the lists sit inside the two circles, and the overlap is solid copper with "A plan you trust" set large.

My first version was a plain light layout. It was tidier but flat, so the second version is a dark band with the circles printed in copper: halftone dots for the client's circle and hatching for ours, fading out under the text. The overlap is a copy of the second circle clipped by the first, so it always lines up with the rings. The circles are CSS shapes behind each list, so they grow with the text, and below 60rem they stack top to bottom.

With JavaScript on and motion allowed, the circles start apart and slide together when the section scrolls into view, then the overlap prints in. The script adds the starting position itself, so if it never loads, nothing is left hidden.

## One photo, from plan to page

The Photography page explained a shoot in four film frames: Plan, Shoot, Edit, Use. The motif was wearing thin. The Websites page and the home page already have a step section that plays as you scroll, so I built one here that shows the actual process.

It follows one headshot I took for a client who wanted photos to go with his website, against a brick wall in an old elevator shaft:

- **Plan.** A pencil lighting diagram of the set from above: the wall, the subject facing the camera, the key light on the right, a smaller fill light farther back on the left, and a shot list beside it.
- **Shoot.** A flat, slightly crooked version of the photo in a viewfinder, with a focus box and a shutter flash.
- **Edit.** A before and after wipe from that flat version to the finished edit, with sliders and two of five proofs picked, which matches the headshot package.
- **Use.** The finished photo flies into a web page and shows up in a social post on a phone.

The first draft used a drawn scene. A real photo made the before and after mean something, and the lighting diagram says more about planning than a sketch of the photo did.

The steps are radio buttons, and CSS `:has()` shows the picture for the checked one, so clicking a step works with JavaScript off. With JavaScript, the same small script the other step sections use makes the section tall and sticky and checks each step as you scroll. Everything in the picture is placed in percentages of a fixed 4:3 box, so the photo can move and scale between spots with one transform and land in the right place at any width. With reduced motion the states just swap.

I also changed the price example under it to a team of 6, which comes to $840, so the example no longer equals the base fee.

## A lighter About page

The About page went from about 375 words to about 175, counting the same parts of the page, and each section got a picture instead of paragraphs:

- The four services hang as tags on a pegboard in the hero, each linking to its service and swinging on hover away from the side the pointer came in. This replaced a separate section of four cards.
- "Why we exist" is one line, then Designer, Developer, Photographer and IT person get struck out one by one, and an arrow leads to a "One studio" stamp.
- The six things we stick to are a dark band with big outline numbers, 1 to 6, that fill with copper. Each rule is one short line instead of a card with a paragraph, and "Craft shows" became "Craftsmanship".
- The compass moved behind the "where we work" section as a large, faint background mark.

In the first version the animations started as soon as a section came into view, so on a short screen they had partly played before you could see them. They now wait until the whole area is on screen, and they run slower. With JavaScript off, everything shows finished: the strikes drawn, the stamp in place and the numbers outlined.

## Process

Each piece was a demo first, which I reviewed before it touched the real page. The shoot sequence took four rounds: the shot list wording, the real photo, the lighting diagram, and getting the lights and the subject's direction right. The Venn took two, and the About page took one round of changes. Screenshots plus short scroll videos were enough to judge the animations without a live preview.

## Checks

On the combined release, the build, the link and CSP checks, the SEO check, axe on 13 pages in 8 views each, and Lighthouse on the main pages all passed. Each piece was also checked at phone and desktop widths, in light and dark mode, with JavaScript off and with reduced motion.
