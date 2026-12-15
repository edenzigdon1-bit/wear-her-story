# The One Where You Wear Her Story

An experiential website about Rachel Green's style across the five eras of *Friends*.
Scroll through one long clothing rail, pick a look, and try it on live in the mirror with your camera.

Digital Product Design · HIT · Eden Zigdon

## How it is built

```
index.html        markup only
css/style.css     all styles
js/data.js        eras, looks, brands, product links, poster layout
js/timeline.js    the scroll world: posters, rail, spotlight, colour between eras
js/mirror.js      the mirror: camera, body tracking (MediaPipe Pose), tags, hand pointer
js/intro.js       teaser, doors, opening sound
assets/           looks, props, logos, Rachel, mirror frame, font
```

No build step and no framework: open `index.html` through any static host (GitHub Pages, Vercel).
The camera needs https, so it works on the hosted site, not from a local file.
