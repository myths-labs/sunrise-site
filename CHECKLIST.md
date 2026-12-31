# Checklist

Test the built site from a small server, not as a file. Test in a real browser, with your own eyes. "The page loads" is not a test.

Mark each line pass or fail, with a picture or a number. One fail and it is not done.

## 1. Pictures

Sizes: 1440x900, 1920x1080, 1366x640 (a laptop with its bars), 768x1024, 390x844, 360x640, 320x568, 844x390 (phone lying down). In every size every place at rest, in every language.

| Look for | Pass |
|---|---|
| Words | every line readable, none on a face, on a bright spot or outside the window |
| Glass | whole word in the window, 2 percent of air at the side, not under the header |
| Figures | whole, from hair to soles. Nobody hides anybody's face |
| Feet | on the water, a dark spot under every sole, the reflection begins at the sole |
| Edges | no green or white line around a figure |
| Shore | no black or broken line where water meets land |
| Sideways | the page is not wider than the window |

Then three pictures in every flight, at a third, half and two thirds of the way.

| Look for | Pass |
|---|---|
| Lens | does not go through a solid letter or a figure |
| Middle | never an empty picture. The light or the next object can be seen |
| Words | gone before the next thing arrives |

## 2. Contrast

Hide the words, take a screenshot, compare the colour of the text with the worst 3 x 3 pixels behind each line. Two moments, two seconds apart, because water moves.

Pass: 4.5 to 1 or more, everywhere, header included.

## 3. Movement

| Do | Pass |
|---|---|
| Three notches of the wheel from any place, let go | lands on the next place within 3 seconds |
| The same upwards | lands on the one before |
| One tiny scroll | stays where it is, no fidgeting |
| Scroll again while it flies | your hand wins at once |
| Scroll a little, wait, scroll a little on | never once goes backwards |
| Page Down, Page Up, Space, Home, End, arrows | as on any page, then rest at a place |
| Every link in the menu | flies there, the focus is on the headline |
| Tab, from the first link to the last | visible ring, and the camera goes along |
| Search for a word of the last place with the browser | the page goes there and the word is visible |
| Make the window narrower at place 3 | still at place 3 |

## 4. Speed

| Measure | Pass |
|---|---|
| Frames a second, at rest and in flight, 1440x900 with two pixels to a point | 55 or more |
| The same on a phone | 55 or more |
| Longest single frame in a flight | under 50 ms, after everything has loaded |
| Loaded before the first moving picture | under 2.5 MB on a desktop, 1.5 MB on a phone |
| Words on a slow line (1.6 Mbit/s, 150 ms) | within 1.5 s |
| Leave it alone for a minute | the fan does not start |

## 5. Figures

| Do | Pass |
|---|---|
| Look at a figure for 10 seconds | it breathes. Feet do not move |
| Let a clip play, watch its beginning and its end | no jump, no flash, no change of colour, no black frame |
| Step through a wave frame by frame | five fingers in every frame |
| By night, at sunrise, by day | skin and white cloth have the colours of the original picture |

## 6. Sound, if there is any

Use headphones, and measure as well: a number is worth more than an impression.

| Do | Pass |
|---|---|
| Open the page and only scroll | silence, and no error in the console |
| First click, tap or key press | the music comes up softly within two seconds |
| The sound button, off, then reload | stays off |
| Another tab, then back | silent there, goes on here from the same spot |
| Listen across the seam of the loop | not to be heard |
| Take the file away | no button, no error that a visitor notices |
| iPhone with the silent switch on | silent |

## 7. Without the scene

| Do | Pass |
|---|---|
| System setting "reduce motion" on | still pictures, same words, nothing moves |
| Scripts off | same, in the first language, no dead buttons |
| `?still` in the address | same |
| Take the graphics context away on the way (`WEBGL_lose_context`) | still page, same language, same place |
| No connection to the CDN | still page, not a black window |
| A connection to the CDN that hangs without an error | still page after 20 seconds |

## 8. Languages, links, head

| Do | Pass |
|---|---|
| Switch the language at every place | same place, whole page in one language, glass stands on the words again |
| Reload | language is remembered, no flash of the other one |
| Press every link and the email link | right address, opens |
| `<title>`, description | right in the page source |
| Send the link to yourself in the messenger you use | picture, title and text appear |
| If the page is private: look at the headers | `X-Robots-Tag: noindex` on every file |
| Search the delivered files | no key, no private number, no note to yourself |

## 9. A real phone

A narrow window on a laptop is not a phone. Take one iPhone and one Android phone.

| Do | Pass |
|---|---|
| Open the link in the phone's browser | first moving picture within 6 s on mobile data |
| Scroll slowly so that the browser's bars disappear and come back | no jump |
| Scroll with a quick flick | lands at a place, does not shiver |
| Open it from inside a messenger (WeChat, Telegram, WhatsApp) | same picture, films play |
| Turn the phone on its side and back | same place, nothing cut |
| Use it for three minutes | not hot, no reload |
