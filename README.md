# sunrise-site

**English** · [中文](README.zh.md)

A personal site that is one camera move. You scroll, the camera flies over a lake from stop to stop, and night turns into morning. Fill in a form about yourself, paste it to your AI, and it builds yours from the starter in this folder.

![Scroll down and night turns into morning](cover.jpg)

by JC · See it live: [jc.mythslabs.ai](https://jc.mythslabs.ai) · [X](https://x.com/SunshiningDay)

The characters on jc.mythslabs.ai come from [Prometheus](https://prometheus.mythslabs.ai).

## Example: jc.mythslabs.ai

Press play: 39 seconds, with sound.

https://github.com/user-attachments/assets/11a6de5e-00e0-4745-9f02-b3d57625e342

Video not playing? [Open the site](https://jc.mythslabs.ai) and scroll it yourself.

<table>
<tbody><tr>
<td width="50%"><img src="images/case-1.jpg" alt="The sun comes up inside a glass ring"><br>Stop 4, first light. The sun rises in a glass ring, and the camera flies through it.</td>
<td width="50%"><img src="images/case-2.jpg" alt="500K in glass at sunrise"><br>Stop 5, sunrise. 500K fills the frame. The camera goes over the top.</td>
</tr></tbody>
<tbody><tr>
<td width="50%"><img src="images/case-3.jpg" alt="Kaikai, Impakt's mascot, waves beside the word Impakt"><br>Stop 6, morning. Kaikai, Impakt's mascot, waves. The camera flies between Kaikai and the letters.</td>
<td width="50%"><img src="images/case-4.jpg" alt="The Prometheus flame by day, with characters around it"><br>Stop 8, full day. A glass flame, characters around it. The camera passes on the left.</td>
</tr></tbody>
</table>

The characters on the water are artwork made separately. The starter comes with a small figure drawn by code. How to make your own is in `ART-PROMPTS.md`.

<details>
<summary><b>The form, filled in</b> (click to open)</summary>

<br>

The form was written after the site was finished. Here it is, filled in with the words that are public on the site and without the email address. The site has nine stops, one more than the form suggests.

```
ABOUT ME
Name: Jeremy Chou
My initials for the opening: JC
What I do, in one line: Founder & CEO, Myths Labs
The one thing they should do at the end: Write to me
Where that button goes: Write to me (your email address goes here)

MY PLACES
  Stop 2
  Big glass object: 3M
  My role and the year: President of Greater China, Synereo, 2018
  Headline: WildSpark grew to 3 million users in total.
  One fact that backs it up: WildSpark was the first app from Synereo, later renamed HyperSpace.

  Stop 3
  Big glass object: 1M+
  My role and the year: Advisor, 2018 to 2019
  Headline: HyperSpace passed a million users in total.
  One fact that backs it up: Synereo renamed itself HyperSpace at the end of 2018 and gave its second app the same name.

  Stop 4
  Big glass object: the Zero Degree mark, a large ring and a small red one
  My role and the year: CGO & CSO, 2020 to 2022
  Headline: I co-founded Zero Degree New Energy Tech, valued at over RMB 1 billion.
  One fact that backs it up: We designed small self-driving electric yachts for scenic areas, and signed more than ten top-tier destinations before the first prototype was delivered.

  Stop 5
  Big glass object: 500K
  My role and the year: Director for Asia-Pacific, 2020 to 2023
  Headline: Chains.com passed 500,000 users in its third month.
  One fact that backs it up: More than 200,000 people had joined the waitlist before it opened in 2022. It had users all over the world.

  Stop 6
  Big glass object: the Impakt wordmark
  My role and the year: General Partner, now
  Headline: Impakt is an AI fitness and health coach.
  One fact that backs it up: Version 1.0 came out in October 2026. In November the company was on The Shining Founders, a show on Hunan TV and Mango TV.
  Link: https://www.impakt.com

  Stop 7
  Big glass object: the MUSE mark
  My role and the year: Creator, open source
  Headline: MUSE keeps AI coding agents in step.
  One fact that backs it up: Roles, memory and skills are all plain Markdown.
  Link: https://github.com/myths-labs/muse

  Stop 8
  Big glass object: the Prometheus flame
  My role and the year: Founder & CEO, now, full time
  Headline: Prometheus gives any AI a body people can see and talk to.
  One fact that backs it up: OpenClaw's founder personally merged our plugin into its official community plugin list.
  Link: https://prometheus.mythslabs.ai

The turning point of the story is stop number: 4

LOOK
The place: still water, a city on the far shore
First hour and last hour: night to full day
Three colours: ice white, cream gold, mint
Font: Figtree
Who stands in the scene: characters from Prometheus, and Kaikai, Impakt's mascot, at stop 6

FACTS
Languages: English, Chinese
Other links for the page: https://www.linkedin.com/in/jeremyhmchou  https://github.com/myths-labs
Music: yes
Web address: https://jc.mythslabs.ai
```

</details>

## Make yours

You need Claude Code, Cursor or Codex. You do not have to write code.

1. **Get the folder.** Press the green **Code** button on this page, choose **Download ZIP**, unzip it.
2. **Open that folder in your AI tool.** It is the one with `PROMPT.md` in it.
3. **Fill in the form at the top of `PROMPT.md`:** who you are, your five to eight stops, where the button at the end goes. Leave empty what you do not know yet. The example above has one filled in.
4. **Copy the whole file and paste it into the chat.** The AI shows you a plan first, then a rough version, and goes on when you say yes.

You have no pictures? Start anyway. The sky, the lake and a small figure are drawn by code. If you have some, put them into a new folder `art/` before step 4.

**To see the starter first,** type this into the chat: `Start starter/ and open it in my browser.`

## Good to know

- The glass takes Latin letters and numbers, up to about six. The words beside it can be in any language.
- The AI has to look at its own work in a browser. It may ask to install a tool for that, Playwright for example.
- The picture does not move? If the address ends in `?still`, take that out and load the page again.
- The starter loads three.js and two fonts from jsDelivr. If that is slow where your visitors are, say so in the form, and the AI puts the files into your site.
- The result is the folder `site/`, plain files that any static host takes. Ask your AI to publish it where you like.

## What is in here

- `PROMPT.md` and `PROMPT.zh.md` are for you, then your AI: the prompt, in English and in Chinese. One of them is enough.
- `starter/` is for your AI: a small site that runs, with four stops, glass letters, water, a drawn sky and two languages.
- `HOW-IT-WORKS.md` is for your AI: every part of the technique, with numbers and traps.
- `ART-PROMPTS.md` is for you and your AI: prompts for your own figure, background and clips.
- `CHECKLIST.md` is for your AI: how to test the result.

## Licence

The text and the starter code are under the [MIT licence](LICENSE). The characters, the music and the logos on jc.mythslabs.ai are not covered by it. Please do not copy them. The cover, the example pictures (`cover.jpg`, `images/`) and the video are here for show only, and the characters, logos, music and voice in them are not under MIT either.

The starter loads these from a CDN, each under its own licence: [three.js](https://github.com/mrdoob/three.js) (MIT), [Figtree](https://github.com/erikdkennedy/figtree) (SIL Open Font License 1.1), and Helvetiker for the glass letters, which comes with three.js (MgOpen licence). If you put the files into your own site, keep their licence texts beside them.
