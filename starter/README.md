# Starter

A small, runnable version: four places from night to day, glass letters, mirror water, a drawn sky, one figure drawn by code, settling, two languages, a still page. Move the mouse: near things slide more than far ones.

**Start it:** in this folder run `python3 -m http.server 8000` and open http://localhost:8000. On Windows the command is `py -m http.server 8000`. With Node instead: `npx serve -l 8000`. Nothing else has to be installed. It does not work when you open `index.html` as a file. It needs a connection, because three.js 0.183.2 and the fonts come from jsDelivr.

| File | What is in it |
|---|---|
| `index.html` | the words in the first language, one `<section>` for each place, and the check for still or live |
| `js/words.js` | the second language, under the same keys. Its first lines say how to begin with Chinese, and how to have one language only |
| `js/page.js` | language, scrolling, settling, keyboard, fallback |
| `js/scene.js` | `PLACES` (change this first), `PLATES`, the camera path, the hour, the loop |
| `js/glass.js`, `js/world.js`, `js/air.js` | glass; sky and water; the guiding light and dust |
| `js/figure.js` | the placeholder figure, breath, soles, shadow, hand-over to a film |
| `still/` | the still page's pictures, two for each place |

**In the address:** `?lang=zh` second language, `?still` the still page, `?bare` the scene without words, `#one`, `#ring`, `#now` a place.

Put your files into a folder `art/` beside `index.html`; their names count from there.

**The glass** takes Latin letters, numbers and common signs, up to about six. A space makes a gap. For anything else (Chinese, a logo) give the outlines from an SVG to `solid()` in `glass.js`.

**The figure** stands beside a letter: `by` says which one, `x` how far from its edge, `tall` the same on a standing phone. A place without a `figure` has nobody.

**Your own figure:** in `scene.js` write `await loadArt('art/me.webp')` in place of `drawArt()` and import it. For a film add `clip: 'art/wave.mp4'` to `makeFigure`: it plays two seconds after one arrives, then every twelve seconds. Python's small server is enough for Chrome; Safari plays films only from a server that answers range requests, as every host does.

**Your own background:** put the names of your pictures into `PLATES` in `scene.js`. `ART-PROMPTS.md`, step 3, says how they have to look.

**A photo or a screenshot of yours:** write its name in place of a word in `PLACES`: `glass: 'art/launch.jpg'`. It then stands on the water as a pane of glass.

**A new place:** a `<section>` in `index.html`, its words in `words.js`, a line in `PLACES`, in the same order. Words and glass stand on opposite sides: `side: 1` (glass right) goes with `data-side="left"`. For a link in a place write `<a class="more" href="...">`. The place with `turn: true` is the one where the sun stands behind the glass; it needs `hour: .5`. For a story from day to night write the hours the other way round: 1, .8, .5, 0.

**Colours:** `--ice` (text), `--cream` (role and button) and `--mint` in `style.css`. The guiding light is in `air.js`, the glass in `LOOKS` in `glass.js`, the hours of the sky in `world.js`.

**Then make the stills again:** open `?bare#one` (and so on for each place) at 1440x900 and 430x932 and save a screenshot of each in `still/`, `0-wide.jpg`, `0-tall.jpg`, `1-wide.jpg` and so on, two for each place.

**It does not move?** Look at the address. With `?still` in it you see the still page: take it out and load again. The system setting "reduce motion" shows the still page on purpose.

three.js is MIT, Figtree is under the SIL Open Font License, the glass letters use Helvetiker, which comes with three.js under the free MgOpen licence (`examples/fonts/LICENSE` there). For a real site use one font for the text and the glass, and check that its licence allows web use.
