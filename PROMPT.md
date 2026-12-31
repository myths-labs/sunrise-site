# Prompt: a personal site that is one camera move

**English** · [中文](PROMPT.zh.md)

Open this folder in Claude Code, Cursor or Codex. Put your own pictures, if you have any, into a new folder `art/`. Fill in the form below (an empty field is fine), then copy this whole file and paste it into the chat. The example in [README.md](README.md) has a form that is filled in.

```
ABOUT ME
Name:
My initials for the opening (Latin letters):
What I do, in one line (about 8 words):
Why would someone open this page? (they just met me, I sent them the link, they looked me up):
The one thing they should do at the end (write to me, book a call, open my product):
Where that button goes (email address or link):

MY PLACES (5 to 8 stops, in the order I want to tell them)
The first is the opening: my initials in glass, my name. The last is the ending: the opening again, at the other hour.
For each stop in between, copy these lines:

  Stop 2
  Big glass object (up to six Latin letters or numbers, example: 10K; or the word ring; or a photo or logo from art/):
  My role and the year (example: Founder, 2018):
  Headline, one sentence (example: Ten thousand people ran the first race.):
  One fact that backs it up (example: It sold out in two days.):
  Link, if any:

The turning point of the story is stop number:

LOOK
The place (a lake at night, a harbour, a desert road, a mountain pass):
First hour and last hour (night to full day, dawn to noon, afternoon to night):
Three colours: text, my role and the button, the small light that leads the way (leave empty and the AI picks):
Font (leave empty and the AI picks a free one):
Who stands in the scene (me drawn as a character, a mascot, nobody; without a picture the starter's small drawn figure stays for now):

MY PICTURES (one line for each file in art/, or "none yet")
  File name: what it shows, and at which stop it belongs
  (example: me.png: me, full body, background already removed, stop 1 and the last)
  (example: launch.jpg: photo of the launch, stop 3)
  (example: night.jpg: the background by night)

FACTS
Languages (the first one is the default):
Other links for the page (full addresses):
Music, yes or no. If yes: the file name, and where the right to use it comes from:
May search engines find the page, yes or no:
Web address the site will have, if known (needed for link previews):
Where it will be hosted, if known:
Where most visitors are (it decides where three.js and the fonts are loaded from):

HOW TO WORK
Stop and show me the plan and the first rough version, yes or no (no = build it in one go):
```

---

You are building my personal website from the form above. Work in this folder. Read the rest before you write anything.

**Before anything else,** check that you can open a real browser and take screenshots of a page. If you cannot, tell me the one thing to install (Playwright, for example) and wait for my yes. Start that browser with the graphics chip switched on; how, and why, is under Traps in `HOW-IT-WORKS.md`.

**First look.** Open every picture in `art/` before you plan. Say in the plan what each one is used for. Never leave one out without saying so.

**If a field is empty,** choose something sensible, write the choice into `DECISIONS.md`, and go on. If the web address is missing, use `https://example.com` and list it under "Missing". Never invent facts about me: no numbers, titles, dates, clients or quotes that are not in the form. Leave such a sentence out and list it under "Missing" too.

**If `starter/` is in the folder,** run it, look at it at every stop, then copy it to `site/` and build there. Do not start from an empty page. It already has the camera move, glass letters, water, a drawn sky, a figure, settling, the language switch and the still page. Its places are one list, `PLACES` in `js/scene.js`: a word, a number, a ring or one of my pictures, with the hour and the side. Change that list first, and in `index.html` put the words on the other side (`data-side`). Copy the pictures I gave you from `art/` to `site/art/`. `HOW-IT-WORKS.md` explains every part, with numbers. `https://jc.mythslabs.ai` is a finished site made this way; look at it for the level of finish, and do not copy its words, characters or marks. If you cannot open it, go on without it. If none of these files are there, this prompt is enough; then build in `site/`.

## 1. The idea

This is a film with one camera move. It is not a page with sections.

- There is one place. The camera moves through it once, without a cut. Scrolling is time: down is forward, up is backward, and every frame depends only on how far one has scrolled and on a slow clock.
- The camera rests at each of my places and flies between them. At rest the picture must be good enough to print.
- The light changes along the way, from my first hour to my last. The turning point of my story is the place where the light turns: the sun comes up, or goes down, right behind its glass object.
- What matters stands in the scene as an object. A number, a word or a mark is cut in thick glass, half as high again as a person, and stands on the water (or on the wet ground of my place). There is no big number set as text next to it.
- One small glowing light flies ahead of the camera from place to place. The eye follows it. It is the only thing that says "go on".
- The last place is the first place again, at the other hour. The film closes on the picture it opened with.

**One memorable thing in each place.** Before you build, write one line for each place in `DECISIONS.md`: "People will remember ___." If a place has two things, remove one. If it has none, merge it with its neighbour.

**The camera leaves each place in its own way:** between two letters, close along the side of a word, through a ring or a hole, over the top. No two moves in a row may feel alike.

## 2. Words

- For each place: my role in colour with the year beside it, one headline of at most 10 words, one short sentence of proof. Nothing else, except the link if the form names one for that stop.
- The opening has my name, one line about what I do, and a small hint to scroll. The ending has one thing to do, and only the picture is bigger.
- Plain sentences that say what happened. No slogans, no adjectives that praise me.
- Words are real HTML text over the canvas, never pixels in the scene. They can be selected, searched, read aloud and translated by the browser.
- Put them low, on calm dark water, and the glass higher, on the other side. On a standing phone: words at the foot of the screen, glass above their first line.

## 3. What to avoid

Sections that slide or fade up one after another. A grid of cards. A timeline or a list of jobs down the side. Boxes, borders and dividers around text. Rows of icons. Small labels in spaced capitals. Progress dots at the edge. A loading screen with a percentage. A custom cursor. Purple gradients. More than one button in a place. Sound before anybody has pressed anything. Taking the scroll wheel away from visitors.

## 4. How to build it

Plain HTML, CSS and JavaScript modules. No framework. three.js 0.183.2, pinned. The result is a folder of static files with relative paths. The starter loads three.js and two fonts from jsDelivr. If my visitors are where that is slow or blocked, mainland China for example, put these files into `site/vendor/`; the list is in `HOW-IT-WORKS.md`, 2.

1. **Scale and two numbers.** World units: a person is 3 high, a letter 4.5, the lens is 1.6 above the water. All lengths below are in these units. `s` is the place (0 is the first, 1 the second, 1.5 halfway between the second and the third). `t` is seconds. One function `pose(s, t)` sets everything. The scroll position gives a goal, and `s` follows it, with `dt` in seconds: `s += (goal - s) * (1 - exp(-dt * 5.2))`.
2. **Scroll to place.** Each place is a `<section>` 150lvh high with a sticky inner box 100svh high that holds the words. Measure for each section the scroll position at which it is centred; between those, `s` is linear. Words are fully visible while `s` is within 0.19 of their place and gone at 0.34.
3. **Settling.** 0.65 seconds after the last scroll event, look where `s` is. Less than 0.1 from a place counts as arrived: do nothing. Otherwise fly to the next place in the direction the visitor was going, about 1.5 seconds. Never pull visitors back to the place they are leaving. A wheel turn, a finger or a key stops the flight at once.
4. **Camera.** Keys of position, yaw and field of view, joined by a monotone cubic, so that it never overshoots. Two keys for each place, at `i - 0.2` and `i + 0.2`, almost the same, so that it truly rests; one key at `i + 0.56`, where the lens passes the glass. Field of view 27 degrees at rest, 30 on a standing phone, 11 to 16 degrees wider in the pass. Work out all keys from the size of the window and from where the words really stand, and again on every resize and language change.
5. **Hour.** One value from 0 to 1 along `s` drives the colour of the sky, the sun, the strength of the light, the exposure and the glow. Nothing has its own idea of the time of day.
6. **Background.** One wide picture far behind the glass, slightly out of focus, whose lower edge is the far shore. If I have no picture yet, draw a sky, a sun, clouds, hills and a few lights in a shader. Layers at different distances: when the pointer or the camera moves to the side, near ridges slide more than far ones, and the glass more than both.
7. **Water.** A real mirror (`Reflector` from three's addons) with my own shader: small moving waves shift the reflection, a short vertical blur stretches it. Under the words the water turns dark and still, so that text has a contrast of 4.5 to 1 or better at every hour.
8. **Glass.** Outlines from a font (or an SVG of a mark) extruded with a bevel. `MeshPhysicalMaterial` with transmission 1, thickness about 1.15, ior 1.42, roughness 0.035, some dispersion and clearcoat. Its environment is a dark room with a few bright cards; for the daylight places add dark cards, or clear glass has no edge. Add a thin light on every edge, or the letters cannot be read. Letters rise out of the water one after another as the camera comes near.
9. **Figures.** Painted cut-outs on upright planes. They are finished art: draw them last, on top of the finished picture, in their own colours, without tone mapping, glow or fog. The scene sees only their reflection and a dark contact shadow under each sole. Bend the mesh so that chest and head rise by 0.005 of the height every four seconds, soles fixed. If there is a short film of a figure, it begins and ends in the pose of the still picture; fade from still to film in 0.16 s and back in 0.32 s.
   **My other pictures.** Look at what each one is and give it one of three jobs. A person or an object with the background removed is a figure (above). A wide landscape is the background (6). Any other photo or screenshot stands in the scene as a thick pane of glass with the picture in it, as high as the letters, on the water, with a mirror image; the words go beside it as at every other place. Never put a photo into the page as a rectangle with a border. If a photo has a person in it and I want that person as a figure, ask me for a version with the background removed, or remove it with a tool you have, and check the edge on dark and on white.
10. **Glow and edges.** Render the scene to a half-float target with four samples, then a light bloom, then the film curve (ACES). Bloom is stronger in the dark and nearly off in daylight.
11. **Header.** My name at the left (pressing it goes back to the start). At the right two or three links to places, the language, and a sound button if there is music. No bar behind it: only the top of the picture gets a little darker. Everything that can be pressed is at least 44 by 44 px.
12. **Language.** The first language is in the HTML. The others are in one file, under the same keys. Switching keeps the place, is remembered, and never flashes the wrong language on load. After a switch measure the words again and lay out the camera again.
13. **Keys, screen readers.** Page Down, Space, Home, End and the arrow keys work as on any page. Tab goes through the links in order and the camera follows the focus. A visible focus ring. A skip link. The canvas is hidden from screen readers.
14. **Music, only if I said yes.** No sound before the first click, tap or key press; that starts it, with a fade of 1.5 seconds. One button in the header turns it off, and that is remembered. It stops when the tab is hidden. If the file does not load, there is no sound button.
15. **Still page.** The same HTML with one picture for each place instead of the scene. Shown when the visitor prefers reduced motion, when there is no WebGL2, when scripts do not run, and when the browser takes the graphics context away (then in the same language, at the same place). Make the pictures from the scene itself, at least one wide and one tall for each place.
16. **Head of the page.** Title, description, and a share picture of 1200 by 630 px with its full address. If I said search engines should not find the page: `<meta name="robots" content="noindex, nofollow">`, and the same as an `X-Robots-Tag` response header, written as the configuration file of my host (ask me for the host if the form does not name it). Do not block the page in robots.txt: a crawler that is blocked never reads the noindex.
17. **Speed.** Words first: the page script stays small and the scene is loaded after the first paint. Build the glass of the later places in idle time, while the visitor looks at the first one. Limit the pixel ratio to 2. Render the mirror once per frame, at half size, with a simple material in place of glass. If frames take longer than 18 ms on average, lower the resolution of the mirror and of the scene in steps. After eight seconds without any input drop to 30 frames a second.

## 5. In this order

If my answer under HOW TO WORK is no, do not stop at the two places marked **Stop**: write the plan, look at your own pictures, mend what is wrong, and go on to the end. Otherwise stop there and wait.

1. Write `PLAN.md`: a table with one row for each place (what stands there, the hour, what people will remember, how the camera leaves it) and all words in all languages. **Stop. Show me the plan and wait.**
2. The first rough version. With the starter: my places, my words and the hours put in, glass and water as they are. Without it: the whole way with grey blocks in place of glass and plain planes in place of figures. In both cases: scrolling, settling, camera, words, phone layout. Take a picture of every place at 1440x900 and 390x844 and look at each one yourself. **Stop. Show me the pictures and wait.**
3. Add sky, water and glass. Then the figures. Then the passes between the places: take three pictures in each flight and fix whatever the lens cuts through and whatever hides the next object.
4. Add header, languages, keyboard, music, still page, head of the page.
5. Test everything in section 6. Fix. Test again.

For pictures and clips, write me the prompts and tell me sizes and file names; I will make them and put them in `art/`. Until then use simple placeholder shapes. Do not leave a hole or the words "coming soon".

## 6. Done means

You have checked each of these yourself, in a real browser, and you show me the pictures and the numbers:

- At 1440x900, 1920x1080, 1366x640, 390x844, 360x640, 320x568 and 844x390: every word readable, no word on a face or on a bright spot, no foot in the air, nothing cut by the header or the edge, no sideways scrolling.
- 55 or more frames a second on a normal laptop, at rest (before the idle slowdown) and in flight. No console errors.
- Scrolling a little and letting go always ends at a place, and the picture never moves against the direction of scrolling.
- With reduced motion on, with scripts off, and with `?still` in the address: the same words over still pictures.
- Every link, the email link, the language switch, the sound button and the Tab key were really pressed.
- Every picture in `art/` is on the site, or you told me why not. No sample sentence of the starter is left. If a placeholder shape stays because I have no picture yet, it is listed under "Missing".
- The sheet of pictures, all places in a row at 1440x900: no two look alike, and each one could be printed.
- Tell me plainly what you could not test, for example a real iPhone, and how to start and publish the site.
