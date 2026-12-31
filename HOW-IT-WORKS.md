# How it works

Written for an AI that has to build a site like https://jc.mythslabs.ai, and for the person who checks its work. The numbers are the ones that site runs with. `starter/` is a small version of the same machine: when a part is in the starter, the file is named.

Contents: 1 idea, 2 tools, 3 one function, 4 scroll and settling, 5 camera, 6 hour, 7 background, 8 water, 9 glass, 10 figures, 11 films on the figures, 12 soles, 13 lens, 14 guiding light, 15 words and header, 16 languages, 17 music, 18 still page, 19 share picture and search, 20 phone, 21 speed, 22 traps, 23 order of work.

## 1. The idea

One place, one take. Visitors do not move down a page, they move a film forward. The camera rests at nine places and flies between them. It is night at the first and full day at the seventh. Each place has one object made of glass, standing on water: initials, a number, a mark. The words are ordinary HTML over the canvas.

Three decisions carry the rest:

- **The number is the object.** A number of users is cut in glass nearly three metres high and stands on a lake. It is not repeated as a big number in the text.
- **The light tells the time.** The sun comes up inside a large ring of glass, and the camera flies through the ring. That is the turning point of the story.
- **The end is the beginning by day.** Same place, same figures, other light.

## 2. Tools, with versions

| What | Version | For |
|---|---|---|
| three.js | 0.183.2 (MIT) | everything in the canvas. Addons used: `Reflector`, `UnrealBloomPass`, `FullScreenQuad`, `SVGLoader`, `toCreasedNormals`; the starter also uses `EffectComposer`, `RenderPass`, `OutputPass`, `FontLoader` |
| esbuild | 0.28.2 | bundles two files: a small page script and the scene, which is loaded later. The starter needs no build |
| Node.js | 22 | build and tests |
| puppeteer-core | 22.15.0 | pictures and tests in a real Chrome |
| ffmpeg, Python with Pillow and numpy | any current one | clips, cut-outs, finding the soles |
| Figtree | variable, SIL Open Font License | all text and the glass letters |

**Without a CDN.** The starter loads three.js, the glass font and Figtree from jsDelivr. To deliver them yourself, take the package `three@0.183.2` (`npm pack three@0.183.2`) and copy these files to `vendor/three/`, folders as they are, 2.2 MB before compression:

```
LICENSE
build/                       three.module.js  three.core.js
examples/fonts/              helvetiker_bold.typeface.json  LICENSE
examples/jsm/postprocessing/ EffectComposer.js  RenderPass.js  UnrealBloomPass.js  OutputPass.js  Pass.js  ShaderPass.js  MaskPass.js
examples/jsm/shaders/        CopyShader.js  LuminosityHighPassShader.js  OutputShader.js
examples/jsm/objects/Reflector.js   examples/jsm/loaders/FontLoader.js   examples/jsm/utils/BufferGeometryUtils.js
```

Then change three addresses: the import map in `index.html` (`./vendor/three/build/three.module.js` and `./vendor/three/examples/jsm/`), `FONT` in `js/glass.js`, `@font-face` in `style.css` (the file is in the package `@fontsource-variable/figtree@5.2.10`, its licence too). Look at the network list once: nothing may go to another host.

No framework and no scroll library. Sizes, minified and before compression: page script 24 KB, scene with three.js 858 KB.

## 3. One function draws everything

`pose(s, t)` sets the camera, the light, every object. `s` is the place, from 0 to 8, with everything between. `t` is seconds and only drives small life: waves, breath, dust. Nothing else keeps a state. So scrolling back is right by itself, any moment can be photographed, and the still pictures come from the same code.

The scene graph:

```
scene
  sky         one large plane, 48 units behind what the lens looks at (90 in the starter), moves along with the lens
  water       a plane at y = 0, a Reflector with its own shader
  glass[0..8] one group for each place, hidden unless it is near
  figures     only for the mirror (layer 1), and dark spots under their soles
  light       the small light that goes ahead, dust
front         a second scene: the figures as one sees them, drawn last
```

One unit is about 60 cm: letters are 4.55 units high, the frames of the figures 2.7 to 3.0, the lens is 1.5 to 1.7 over the water. A low lens makes the letters look tall.

## 4. Scroll, and settling on a place

`starter/js/page.js`

Every place is a `<section>`, 150lvh high (the last one 125lvh). Inside is a box, `position: sticky; top: 0; height: 100svh`, which holds the words. For each section `rest[i]` is the scroll position at which it is centred: `offsetTop + (offsetHeight - innerHeight) / 2`, 0 for the first, the end of the page for the last. Between two of them `s` is linear.

The picture runs after the scroll position: `s += (goal - s) * (1 - exp(-dt * 5.2))`. This takes the steps out of a mouse wheel.

The words of place `i` have opacity `1 - smoothstep(0.19, 0.34, |s - i|)`.

**Settling.** Nobody should stop between two places. 650 ms after the last scroll event:

- closer than 0.1 to a place: do nothing.
- otherwise fly to the next place *in the direction of travel*, in 1000 ms plus 600 ms for each unit of distance, with a cubic ease in and out.
- the place the movement began at is remembered (`home`). It changes on arrival, not on departure. Whoever leaves it is taken on, even after a small scroll, and never pulled back. Only a visitor who went past the next place by a little (up to 0.3) is brought back to it.
- wheel, touch and keys stop the flight at once. While a finger is on the screen nothing settles.

Do not use CSS scroll snap for this. It fights the wheel, it feels different in every browser, and it cannot know the direction.

Links in the menu use the same flight: 900 ms plus 620 ms for each place, at most 5.2 s.

## 5. The camera

`starter/js/scene.js`, `layout()` and `track()`

The path is a list of keys `[s, x, y, z, yaw, pitch, field of view]`. Three for each place:

- `i - 0.2` and `i + 0.2`: the rest. The two are 0.7 units apart, so the lens creeps forward and never looks frozen.
- `i + 0.56`: the pass. The lens is right at the glass, and the field of view opens by 11 to 16 degrees, which gives the feeling of speed.

Join the keys with a **monotone cubic** (Fritsch-Carlson, 12 lines). An ordinary spline swings past its keys, and the lens drifts back before it stops.

The path is worked out again for every window. For a place you know how wide and high the glass is and which part of the window it may take. From that follows the distance: `d = max(width / (part * 2 * tan(fov / 2) * aspect), height / (part * 2 * tan(fov / 2)))`. Then the side: shift the camera, not the glass, until the object stands on its half. The next place begins about 5 units behind the glass just passed.

**Shift, do not tilt.** To put the ground line higher or lower in the window use `camera.setViewOffset(W, V, 0, lift * V, W, H)`. It moves the picture like the shift lens of an architect. Tilting makes tall letters lean.

At rest the lens drifts by about 0.3 units and follows the pointer by about 1 unit, both fading out in flight. Turn it back towards the object by the same amount, or things wander over the words.

## 6. The hour

One track along `s`, from 0 (night) over about 0.5 (sun at the horizon) to 1 (full day):

`[0,0] [0.7,0] [1,0.05] [2,0.24] [3,0.47] [4,0.66] [5,0.86] [5.8,1]`

From it come three weights that add up to 1: `night = 1 - smoothstep(.02, .4)`, `day = smoothstep(.6, 1)`, `dawn = the rest`. Every colour in the scene is `night * a + dawn * b + day * c`.

| | night | dawn | day |
|---|---|---|---|
| exposure | 1.12 | 1.08 | 1.00 |
| glow, strength | 0.42 | 0.30 | 0.10 |
| glow, threshold | 0.92 | 1.25 | 1.60 |

By day the threshold must be high, or white clouds and white clothes begin to shine.

## 7. The background

Two wide pictures of the same place from the same spot, one by night and one by day, 3344 x 982 px (phones: 1672 x 491), JPEG, 67 to 243 KB. The lower edge is the shoreline. The shader mixes them by the hour; dawn is made from the brightness of the day picture, tinted orange at the horizon and violet above. The sun is drawn in the shader: a disc and two soft circles of light.

The plane repeats the picture mirrored to both sides, and above it the colour runs into the plain sky colour. The plane follows the camera in z completely and in x by 0.86, so it moves as slowly as something far away.

The picture is a little out of focus. The glass and the figures are sharp. This is most of the depth.

Put the sun where the lens will see it inside the ring: take the line from the resting camera through the middle of the ring to the plane, and place the sun there.

The starter has a drawn sky: gradient, stars, a bank of clouds, three ridges with mist between them, lamps on the shore (`starter/js/world.js`). To put your own pictures in its place write their names into `PLATES` in `starter/js/scene.js`. One picture is enough to begin with; the shader makes the other hours from it.

**Depth.** When the lens moves to the side (by the pointer, or by itself), every layer moves by another amount: the glass most, then the near ridge, the far ridge, the clouds least. In the starter this is `lean`. With one flat background picture you get two layers, glass and land. For a third, cut the nearest hills out of the picture and put them on a plane of their own, about 20 units in front.

## 8. The water

`starter/js/world.js`

three's `Reflector` renders the scene from below into a texture. Replace its shader:

- Waves: the slope of a slowly moving noise pushes the lookup by about 0.012 of the width and 0.02 of the height. Stretch the noise along the view.
- A vertical blur of 9 looks, so that lights become long streaks.
- Fresnel: near the viewer one sees 0.34 of the reflection, far away all of it.
- At the far shore, waves and blur go to zero, and `scene.background` gets the colour of the shore. Otherwise a black dashed line shows there.
- A ring of waves runs out where a letter is coming up.

**Deep water under the words.** Text needs calm. The page measures where the words really stand and gives the box to the scene. From a little above the first line down, the water fades to one dark, still colour, more under the words, less beside them. Mix this by brightness (in logarithms) or clamp the reflection first, because the reflection of the sun is several times brighter than white and will come through. Only the water changes. Nothing is laid over the picture, so there is no visible box or gradient on the sky or on the figures.

**Two savings that matter.** The glass renders what is behind it in a pass of its own, and that pass would draw the whole mirror again: guard it, once in a frame. And while the mirror is drawn, swap the glass for a plain metallic material. Nobody sees the difference in moving water.

## 9. Glass letters

`starter/js/glass.js`, `solid()` and `material()`

**From a font to outlines.** Two ways. The starter loads a font in three's JSON format and calls `generateShapes`. For your own font: set the words in the page's font, print to PDF, turn it into SVG (`pdftocairo -svg`), and save one path for each glyph with its position. Then only the few outlines you need are delivered (8 KB for seven words), and the glass has the same letters as the text. A mark is an SVG path too. Use the owner's own file.

**From outlines to solids.** `ExtrudeGeometry`, for a letter 213 units high: depth 44, bevel thickness 7, bevel size 6, bevel offset -5, 10 bevel steps (6 on phones), 40 curve steps (24 on phones). Then `toCreasedNormals(geometry, 0.5)`, or round letters show flat faces. If the outline comes from an SVG, y points down: flip it, and swap two corners of every triangle so that the faces do not turn inside out.

**Material.** `MeshPhysicalMaterial`:

| | |
|---|---|
| transmission 1, thickness 1.15, ior 1.42 | |
| roughness 0.035, dispersion 5 | a hint of colour at the edges |
| clearcoat 1, clearcoatRoughness 0.02 | |
| iridescence 0.55, IOR 1.3, thickness 120 to 420 | |
| attenuationColor | teal at night, grey blue at dawn, sea green by day |
| attenuationDistance | 3.4 night, 4.2 dawn, 2.5 day |
| envMapIntensity | 1.55 night, 1.75 dawn, 1.25 day |

**What it mirrors.** Not a photo. A small scene with a dark background and 8 to 10 bright cards: tall thin ones left and right, a wide one above, a coloured one behind. Turn it into an environment with `PMREMGenerator.fromScene(room, 0.012)`. One for night, one for dawn, one for day. By day add **dark** cards. Clear glass before a bright sky has no edge without them.

**Make it readable.** Physically right glass is hard to read. Three additions in `onBeforeCompile`:

- light on the edges: `pow(1 - |dot(normal, view)|, 1.6)`, cool near the water and warm at the top, almost off by day.
- by day the opposite: darken the edges.
- a narrow band of light that runs across the word every nine seconds.

Give each variant its own `customProgramCacheKey`. three.js compares materials by their settings and by the text of `onBeforeCompile`, not by the values inside it. Without a key the first compiled variant is used for all of them, and there is no error.

**Your own photos in the scene.** A photo or a screenshot becomes a thick pane: a rectangle with round corners, extruded like a letter, and the picture on a plane 0.01 in front of it, a little smaller, so that a rim of glass stays. It stands on the water, has a mirror image, and comes up like a letter. In the starter write the file name in place of the word: `glass: 'art/launch.jpg'` (`starter/js/glass.js`, `pane()`). Upright and square pictures look better than very wide ones. Crop the photo to what matters first.

**Coming up.** Each letter starts 5.4 units under water and rises between `s = i - 0.74` and `i - 0.36`, each one 0.035 after the one before. When the lens has passed (`s > i + 0.74`), hide the group.

## 10. Painted figures

`starter/js/figure.js`

Each figure is a finished painting on an upright plane. It is not lit by the scene. If you light a painting a second time and run it through a film curve, skin turns grey and whites turn yellow.

So: the scene is drawn, with glow, film curve and lens. Then a second scene that holds only the figures is drawn straight onto the canvas, `depthTest: false`, with colours exactly as in the file. The first scene still has a copy of each figure on layer 1, which only the camera of the mirror sees, so the figure has a reflection. That copy is converted to linear light.

What may touch the art: by night it gets 5 to 10 percent darker, most at the feet, and has a thin edge of light on the side of the guiding light. Nothing more.

The order means that figures stand in front of the glass. Hide them before the lens goes past.

**Edges.** Keep the outline as a separate grey picture. In the shader make it as sharp as the screen allows: `clamp((a - 0.5) / fwidth(a) + 0.5, 0, 1)`, and divide the colour by the outline value, or a dark fringe stays.

**Breath.** The plane has 24 x 36 cells (1 x 36 is enough). The vertex shader lifts every point by `0.005 * height * smoothstep(0.2, 0.7, v)`, so feet stay and chest and head rise. One breath takes 3.9 to 5.2 seconds, different for each figure. You do not see it as movement. You notice when it is missing.

**A figure in 3D.** Also possible: a GLB file of up to about 0.5 MB, loaded with `GLTFLoader` one place before it is needed. Draw it in the second scene too, with a lamp of its own, so that its colours stay right.

## 11. Short films on the figures

A figure stands still, waves once, and stands still again. The film is an ordinary MP4.

**Transparency.** There is no video format with an alpha channel that plays in every browser. Put the colour on black in the left half of the frame and the outline in grey in the right half. The shader reads both. H.264 plays everywhere.

| | large | phone |
|---|---|---|
| frame, both halves together | 1440x1280 or 1280x960 | 1008x896 or 1024x768 |
| length, frames | 3 to 4.5 s, 24 per second | same |
| size | 0.7 to 2.2 MB | 0.4 to 1.3 MB |

`ffmpeg -i in.mov -an -c:v libx264 -preset slow -crf 17 -pix_fmt yuv420p -colorspace bt709 -color_primaries bt709 -color_trc bt709 -color_range tv -movflags +faststart out.mp4`

Write the colour tags. Without them browsers guess, and skin changes its tone at the hand-over.

**The still has the same layout** (one WebP, colour left, outline right, 1440 px high, 864 for phones), so one shader serves both.

**The hand-over.** The film must begin and end in exactly the pose of the still, at the same place in the frame. Then:

1. The still is on the screen. The video element loads (`muted`, `playsInline`, `preload = 'auto'`).
2. Call `play()`. Wait for `playing`, then for the first `requestVideoFrameCallback`. Only now does the texture hold a picture.
3. Fade from still to film in 0.16 s, and back in 0.32 s when it ends.
4. Never restart a film that is running.
5. Compare still and first film frame in numbers. Compression makes films a little darker, for us by 2 to 5 steps of 255. Add that in the shader.

Let figures move one after another, a few seconds apart, never all at once. A tap on a figure plays its film.

The server must answer range requests (status 206), or Safari does not play the film.

In the starter: pass `clip: 'art/wave.mp4'` to `makeFigure`. The film plays two seconds after the lens has come to rest.

## 12. Soles on the ground

If a figure floats, everything else is wasted.

- `foot` is the distance from the lower edge of the frame to the lowest sole, as a part of the height. Place the plane at `y = height * (0.5 - foot)`.
- Find the soles in the outline: for each column take the lowest drawn pixel. Runs of columns within 2 percent of the lowest are feet. Take the middle and the width of each. The starter does this in the browser; for films we did it for every second frame and saved a small JSON.
- Under each sole a small, almost black, soft ellipse, 1.45 times as wide as the sole. Around both a large, faint one, half as wide as the figure is tall.
- A sole drawn higher in the picture stands farther back. Put its shadow where the line from the eye through the sole meets the water.
- A foot in the air has no shadow.

## 13. Lens

Four steps in a frame: scene to a half-float target with 4 samples; deep water; glow at half size; one last pass for glow, ACES film curve, a slight darkening of the corners at night and a trace of grain. Then the figures.

The starter uses three's `EffectComposer` with `RenderPass`, `UnrealBloomPass` and `OutputPass`. It is shorter and costs more time in each frame. Put your own four-sample target into it, or edges are jagged. If performance is a problem, merge the passes.

## 14. The guiding light

A small bright point with a soft halo. At rest it belongs to the object: over the last letter, inside a ring. As soon as one scrolls it flies on, in an arc, always 6 to 9 units in front of the lens, and arrives first. The hint "Scroll and follow the light" has the same light in small as its bullet. In the starter it goes out in the ring as the sun rises: by day nobody needs it.

Gold dust floats in a box that moves with the lens (420 points, 260 on phones; 200 in the starter). It fades by day. Keep it off the words: a grain beside a letter looks like a comma.

## 15. Words, header

Type has three levels in every place: role in colour with the year (16 to 20 px), one headline (28 to 66 px), one text (16 to 24 px, at most 25em wide). One font. Text is ice white `#eaf7f5` at every hour, the role is cream `#f3dcaf`.

The words stand low, on the water, and the glass higher, on the other side.

Header: name left, links to places, sound, language, one button right. No bar. A soft dark gradient lies over the top 13 to 18 percent of the picture so that white text holds on a day sky. Give it five or six stops, or its lower end looks like the edge of a bar. The menu is hidden on the first and the last screen and on phones. Everything is at least 44 x 44 px, also where the drawing is smaller.

**Contrast.** Measure against the picture that is really drawn: hide the words, take a screenshot, compare the colour of the text with the worst 3 x 3 pixels behind it. Ask for 4.5. Our worst spot is 5.0.

**Keyboard.** Page Down, Space, arrows, Home and End are left to the browser; settling does the rest. When Tab moves the focus into another place, fly there. After a click on a menu link, put the focus on the headline of that place (`tabindex="-1"`, `preventScroll`).

**Touch.** `touch-action: pan-y` on the canvas if letters can be dragged. A tap is a pointer up within 6 px of the pointer down.

## 16. Languages

The first language is in the HTML, the starter takes it from `<html lang>`. Every text element has a key (`data-w="2.h"`). The other language is in one file, `js/words.js`, under the same keys. With one language only, leave that file empty (`export default {}`) and the button goes away. The choice is `?lang=`, then what was saved, then the language of the browser.

A small script in the head sets a class that hides the words until the right language is in place, with a time limit in case the page script does not come.

After a switch the words have other heights. Measure them again and lay out the camera again, because the glass stands on their first line.

For Chinese and Japanese: no negative letter spacing, line height 1.2 in headlines and 1.7 in text, and mark the phrases that must not break across lines.

## 17. Music

Not in the starter. The rules:

- Browsers do not allow sound before a press. Listen for `pointerup`, `touchend`, `click` and `keydown`, because it differs between browsers which one counts. The first one creates the `AudioContext` and calls `resume()` **inside the event**. Anything that waits first (a fetch, a promise) loses the permission.
- Scrolling is not a press. The end of a swipe is not one either: check `navigator.userActivation.isActive`.
- A press on a link that leaves the page should not start it.
- One file, played with Web Audio: the opening once, then a loop between `loopStart` and `loopEnd`. Bake the seam into the file. About two minutes, AAC, 128 kbit/s, is 1.9 MB. Play it at -4 dB, with a fade in of 1.5 s.
- Fetch it when the scene stands and the browser is idle, not before.
- One sound button in the header, on or off, remembered. If it was off, do not even fetch the file.
- Hidden tab or locked phone: fade out in 0.35 s, then `suspend()`. On return it goes on from the same spot.
- If the file does not come, there is no button.
- The file: put it at `site/music/track.m4a`. AAC plays in every browser. To make it from a WAV: `ffmpeg -i track.wav -c:a aac -b:a 128k track.m4a`.
- The right to use it: music you made, music with a licence that names websites, or music under CC0 or CC BY (then the author's name must stand on the page). A song you bought or stream is not yours to publish. If a tool made it, read whether your plan allows public use. Keep the licence text beside the file.

## 18. The still page

The same HTML, one picture for each place. It is shown for reduced motion, no WebGL2, no script, and after `webglcontextlost`.

It is the default: the page without any class is the still page. A four-line script in the head checks for WebGL2 and motion and adds the class `live`. So it also works when no script runs.

If the graphics context is lost on the way, reload with `?still&lang=..#place`: same language, same place.

The pictures are drawn by the scene itself. One size does not fit all windows: a wide picture in a low window cuts heads and puts the title on the feet. We made twelve kinds, chosen with `<source media>`, each laid out for the words as they stand in that window. The starter has two, wide and tall. In `starter/`, open `?bare#ring` for the scene without words and photograph it.

After every change to the scene make the pictures again.

## 19. Share picture, search

- `og:image`: 1200 x 630, JPEG, under 200 KB, full address, with width, height and alt text. Take it from the first place, with the name large enough to read as a thumbnail.
- To keep the page out of search engines: the robots meta tag with `noindex, nofollow, noarchive`, the same as the header `X-Robots-Tag` on **every** file, no sitemap. Do not block the page in robots.txt: a crawler that is blocked never reads the noindex.
- The email address is not in the delivered files in one piece. Two halves are joined by the script. Without script a public profile link stands there.

## 20. Phones

- The canvas is `100lvh` high, so it reaches behind the browser's bars. The words use `100svh`, the part that is always visible. Compose the picture for the small height and let it go on below.
- When the bars come and go, a `resize` event fires. Ignore it if only the height changed, by less than 140 px, on a touch device. Otherwise the page jumps.
- Standing phone: field of view 30, words at the foot over the full width, glass above them, 0.045 to 0.06 of the height over their first line. Turn words of glass less, or their near end is cut.
- Smaller art, smaller clips, fewer bevel steps, fewer figures.
- `viewport-fit=cover` and `env(safe-area-inset-*)`.
- Check 320 x 568 and a phone lying down, 844 x 390.

## 21. Speed

Measured on a Mac with other work running: 54 to 60 frames a second at 1440x900 with two pixels to a point, 60 at 390x844.

Loaded before the first moving picture: 2.4 MB on a desktop, 1.4 MB on a phone. For the whole way: 13.7 and 4.8 MB. A phone on a slow line (1.6 Mbit/s, 150 ms): words after 0.8 s, moving picture after 5.8 s.

- Words first, scene after the first paint (`import('./scene.js')`).
- Build the glass of later places in idle time while the visitor looks at the first one.
- Load films 0.6 s after the first frame, large art two places before it is needed.
- Canvas at the full pixel ratio, scene behind the figures at most 1.75 (2 on a phone). What is seen through the glass and the mirror at half of that.
- Measure 40 frames. If the mean is over 20.5 ms twice in a row, go down one step: fewer samples, smaller mirror, smaller glow, then 0.85 of the resolution while flying. Never lower the figures.
- Nobody has touched anything for eight seconds: 30 frames a second. It halved the load of the graphics chip.
- Hidden tab: draw nothing.
- Change the size of the canvas just before drawing, never after, or there is one blank frame.

## 22. Traps

| Where | What happens | What to do |
|---|---|---|
| Safari | `measureText` returns the width of the letter where you ask for the edge of its ink | if titles must line up to the pixel, read the side bearings from the font file |
| Safari | films do not start | `muted`, `playsInline`, and a server that answers range requests |
| Safari, WeChat on an iPhone | the first `touchstart` does not open the sound | listen to several events, see 17 |
| WeChat's browser | it does not save files, so a contact card cannot be downloaded | detect `MicroMessenger`, copy the text instead, and say so on the button |
| WeChat, messengers | no preview, or an old one | full address in `og:image`, test with a fresh `?v=2` |
| Chrome | `text-wrap: balance` together with `<wbr>` between unbreakable spans can freeze the tab | never combine them; try every line at every width |
| three.js | materials with different `onBeforeCompile` values share one program | `customProgramCacheKey` |
| three.js | the mirror is drawn again for the pass behind the glass | guard, once in a frame |
| three.js | narrow bevels sparkle | raise the roughness where the normal changes fast within a pixel |
| three.js | a letter is missing, or a question mark stands in its place | the font file of the starter has Latin letters, numbers and common signs only. For others make your own outlines, see 9 |
| headless Chrome | without the graphics chip it draws in software: the first picture came after 27 seconds, then 2 frames a second | start it with `--enable-gpu --ignore-gpu-blocklist`, on a Mac also `--use-angle=metal`, or use a normal window. Do not judge speed in software |
| any | the picture stands still although it should move | look at the address. After an error the starter goes to `?still` and stays there: the console says why. Take `?still` out and load again |
| Python's small server | under load it drops a connection when many files are asked for at once, and the page falls back to `?still` | load again, or use `npx serve` |
| any | a line to the CDN that hangs gives no error, and the window stays dark | a time limit: the starter goes to the still page after 20 seconds |
| any | the page is opened as a file | modules and textures are refused. Always use a small server |

## 23. Order of work

Plan and words first. Then grey blocks, camera and settling, on desktop and phone. Then light, water, glass. Then figures. Then the passes in between. Header, language, music, still page at the end. Look at a picture of every place after every change, at 1440x900 and 390x844.
