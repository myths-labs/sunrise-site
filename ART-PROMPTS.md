# Making the pictures and clips

For any character of your own. You need a strong image model that accepts reference pictures, an image-to-video model that accepts a first and a last frame, a tool that removes backgrounds, and ffmpeg.

Replace everything in [square brackets]. Write the prompts in full sentences. Long lists of style words make pictures look like everybody else's.

Files the site expects:

| File | Size | Format |
|---|---|---|
| background, one for each hour | 3344 x 982 or wider, about 3.4 to 1; phone copy at half size | JPEG, quality 80 to 85, 70 to 250 KB |
| figure, still | 2:3 upright, 1440 px high or more; phone copy 864 px | PNG or WebP with transparency |
| figure, clip | 2:3 or 9:16, 960 to 1280 px high, 24 frames a second, 3 to 4.5 s | MP4, H.264, packed (see step 5) |
| share picture | 1200 x 630 | JPEG, under 200 KB |

Make them in this order. Every step uses the one before.

## 1. The character, once and for all

Make one good picture first and use it as the reference for everything after. Never describe the character again from memory: give the model the picture.

> Full-body character design of [who: age, build, hair, face, expression]. [He/She/They] wears [clothes, piece by piece, with colours]. One hero colour, [colour], and two quiet ones, [colour] and [colour]. Style: [painted anime illustration / clean 3D animation look / flat graphic illustration], crisp outlines, soft light from the upper left, clear shapes that can be read at the size of a thumb.
> The whole figure is in the frame, from the top of the hair to the soles of the shoes, with empty space on all sides. Standing upright, weight on both feet, arms a little away from the body, looking at the viewer. Both hands visible, five fingers each. Eye-level camera, long lens, no perspective distortion.
> Background: one flat, even [mid grey] with no shadow, no floor line, no gradient, no text.

Make 8, choose 1. Look at the face first, then at the hands, then at the shoes. A picture with a wrong hand is not almost good; it is out.

Using a real person, yourself included: work from your own photos, and get a yes from anybody else.

## 2. The figure for the scene

> The same character as in the reference picture: same face, same hair, same clothes, same colours, same style. Change only the pose: [relaxed, one hand in the coat pocket, a slight smile].
> Whole body in a 2:3 upright frame. The feet stand flat on the ground, both soles visible, at 6 to 10 percent above the lower edge. The head ends 6 percent below the upper edge. The lens is at hip height and level, because in the scene we look at the figure from near the ground.
> Soft, neutral light, no coloured light, no strong shadow on the body, no shadow on the ground.
> Background: one flat, even [green, #00B140], which does not appear anywhere on the character. No floor, no reflection, no text.

Choose a ground colour the character does not have. For white or silver hair take a dark ground. For green clothes take magenta or mid grey.

Neutral light matters. The site does not light the figure again. An orange rim of light looks fine at sunrise and wrong at night.

## 3. The background plate

First the night:

> A wide, still landscape seen from just above the surface of [a lake]. The lower edge of the picture is exactly the far shoreline: no water in the picture, nothing in front. Left: [an old harbour town with one church tower and lamps along the quay]. Middle: low and open, distant hills. Right: [wooded hills and one small island]. Large clouds. It is night: deep blue sky, warm lights in the windows, a trace of violet at the horizon.
> Panorama, 3.4 to 1. Slightly out of focus as if a lens were focused on something near. No people, no boats, no text, no moon.

Then the day, made **from the night picture**, not from words:

> The same picture, the same place, every house, hill and cloud at exactly the same spot. Change only the hour: a clear late morning, blue sky, white clouds, sunlit walls, fresh green. No lights in the windows. Do not move, add or remove anything.

Lay both over each other at 50 percent. If a house moved, make the day again. Dawn needs no picture; the shader makes it from these two.

In the starter write the two file names into `PLATES` in `js/scene.js`.

Leave the middle low. The glass stands there. Leave out the sun and the moon; the scene draws them. Make the picture without water; the scene mirrors it.

## 4. The clips

Give the still from step 2 as the first frame **and** as the last frame.

Idle:

> The character stands still and breathes. The chest rises and falls slowly. One blink. Hair and the hem of the coat move a little, as in a light wind. The feet do not move at all. The camera does not move, no zoom. The background stays one flat, even colour. The film ends in exactly the pose it began with. 4 seconds.

Wave:

> The character looks at the viewer, raises the [right] hand to the height of the head, waves twice, slowly and warmly, smiles, and lowers the hand again until it is exactly where it was. The other hand and both feet do not move. The clothes follow the arm. The camera does not move, no zoom, no cut. The background stays one flat, even colour. 4 seconds.

One movement in a clip. "Waves, then turns, then laughs" gives mud. If the site breathes by itself (the starter does), you need only the wave.

If the last frame is not quite the first: cut the clip where it comes closest, or play it to the highest point of the gesture and make the way back from a second clip.

## 5. Cutting out

**Still.** Any good background remover, then look at the edge at 200 percent on a dark **and** on a white ground. Repair by hand: gaps between arm and body, between the legs, between strands of hair, and the ground colour that shines through thin hair or lace. Save as PNG or WebP with transparency. The starter turns it into the packed layout by itself (`loadArt`).

**Clip on a green ground.** This keys the ground, takes the green out of the edges, puts the colour on black at the left and the outline at the right:

```
ffmpeg -i wave_green.mp4 -an -filter_complex "[0:v]scale=-2:1280,chromakey=0x00B140:0.13:0.05,despill=type=green,format=rgba,split[a][b];[b]alphaextract,format=gbrp[m];[a]premultiply=inplace=1,format=gbrp[c];[c][m]hstack,scale=out_color_matrix=bt709:out_range=tv,format=yuv420p" -c:v libx264 -preset slow -crf 17 -colorspace bt709 -color_primaries bt709 -color_trc bt709 -color_range tv -movflags +faststart wave.mp4
```

The two numbers after the colour are how much is taken away and how soft the edge is. Raise the first in steps of 0.02 until the ground is black everywhere in the right half, and no further, or holes appear in the figure. Take the exact colour of the ground from the first frame; models rarely hit the one you asked for.

Hair on a coloured ground is hard. If the key does not hold, cut out frame by frame with a video matting tool and pack the result the same way.

**Still and clip must match.** Open the still and the first frame of the clip on top of each other. Same place, same size, soles on the same line. If they differ by a few pixels, move and scale the still. If you cannot make them match, use the first frame of the clip as the still.

## 6. Check every picture and every clip

Open each at full size. A contact sheet hides all of this.

- **Hands.** Five fingers, thumbs on the right side, nothing melted into the clothes, nails the right way round. In a clip step through the whole wave frame by frame: fingers join and split at the turning points.
- **Face.** Same person as the reference. Both eyes look at the same point. Teeth are one row, not a grid. In a clip: does the face change when the head moves?
- **Feet.** Both soles whole and on one line, the same height in every frame of the clip. No extra shoe lace that ends in the air. If a sole slides by even two pixels, one sees it in the water.
- **Edges.** No colour of the ground, no white line, no missing strand. Look on dark blue and on white.
- **Loose bits.** Hair ends, straps, jewellery that is not attached to anything.
- **Same light.** Lay all figures beside each other. One that is much warmer or more contrasty than the rest falls out of the picture.
- **Text.** No letters or signs on clothes that were not asked for.
- **Edges of the frame.** Nothing touches them. Not even in the widest moment of the clip.

If one of these is wrong, make it again. Do not hope that nobody will notice. The figures are what people look at first.

## 7. The share picture

Do not make it with a model. Open the finished site at 1200 x 630 on the first place and take a screenshot. The name must be readable when the picture is 300 px wide.

## 8. Rights

Keep a list: for each file, the tool, the date, the reference pictures and the terms of use you read. Do not name a living artist or somebody else's character in a prompt. Use a company mark only from its owner's own file, with a yes from the owner.
