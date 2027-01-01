# The One Where You Wear Her Story

An experiential website about Rachel Green's style across the five eras of *Friends*.
Scroll through one long clothing rail, pick a look, and try it on live in the mirror with your camera.

https://edenzigdon.com/youwearherstory/

Digital Product Design · HIT · Eden Zigdon

## How it is built

The site lives in `youwearherstory/`; the root only forwards to it.

```
index.html        markup only
css/style.css     all styles
js/data.js        eras, looks, brands, product links, poster layout
js/timeline.js    the scroll world: posters, rail, spotlight, colour between eras, the last hanger
js/rail.js        the clothes as soft cloth: swing, motion blur, the cursor's shadow and folds (WebGL2)
js/things.js     the objects of each era that move by themselves
js/sfx.js         the small sounds, made in the browser
js/marker.js      the yellow marker on the story page
js/fitdata.js     the cut of every look: shoulders, sleeves, neck, bag, measured from its photo
js/fit.js         the fitting room: stretches body, sleeves and bag over the visitor (WebGL)
js/mirror.js      the mirror: camera, body tracking (MediaPipe Pose), tickets, and the place behind you
js/reel.js        a silent film that goes round, its end melting into its beginning
js/her.js         Rachel on the posters as a film, the green screen taken out live (WebGL)
js/posters.js     the small things that move on the posters
js/intro.js       the teaser
story.html        the presentation
system.html       tokens, atoms, molecules, states
assets/           looks (on the hanger), fit (cut for the mirror), props, logos, Rachel, world, font
```

No build step and no framework: open the folder through any static host (GitHub Pages, Vercel).
The camera needs https, so it works on the hosted site, not from a local file.

The camera picture never leaves the browser. The version before this one is kept in the branch `backup-2026-12-25`.
