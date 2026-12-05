# Kepo Studio

**A skill for AI agents (Claude Code, Codex, Cursor, Gemini CLI, Antigravity and
any agent that supports the Agent Skills format) that produces 2D animated
explainer videos that stay consistent from one video to the next, in any
language.**

Curious question as the title → casual, funny script → ElevenLabs voice-over →
2D animation with a fixed cast → on-screen text that matches the speech word for
word → MP4.

<p>
  <img src="docs/adegan-1.png" width="32%" alt="Infographic shot: a crowd of figures with one highlighted">
  <img src="docs/adegan-2.png" width="32%" alt="Medium close-up: a character at a study desk with a blurred background">
  <img src="docs/adegan-3.png" width="32%" alt="Over-the-shoulder shot in an exam room">
</p>
<p>
  <img src="docs/pemeran.png" width="560" alt="Default cast: Bima, Kepo, Kirana, the Duck, crowd figures">
  <img src="docs/demo.gif" width="180" alt="9:16 animation from the template: whip-pan between sets">
</p>

Every scene is a **layered set**: blurred background and foreground, a sharp
subject, vignette, soft light and chibi characters. The framing is cinematic
(medium close-up, over-the-shoulder, crowd infographic), with one camera that
moves through the world instead of slides cutting to black.

## Any language

The video language is a single setting in your channel profile. Indonesian is
the default, but the skill writes the script, the on-screen text, the term
cards and the voice-over in whatever language you choose: English, Spanish,
Japanese, Arabic, and so on.

- The script rules (hook, structure, humour, pacing) are about tone and rhythm,
  not about one language. Speaking-rate tables cover many languages.
- Mouth movement and word timing work for languages with or without spaces
  between words (Latin scripts, CJK, Thai, Hangul).
- Non-Latin scripts use the matching Noto font; right-to-left languages are
  supported.
- Voice-over uses ElevenLabs multilingual voices.

## Characters that act, dressed for the topic

The cast never freezes. While the narrator speaks, characters breathe, blink,
shift their weight, nod on stressed words and react to each sentence: scratching
their head at a question, slapping their forehead at a mistake, jumping at an
"aha". Gestures are pinned to the exact word in the transcript, so the acting
follows the narration second by second.

Characters are props, not lecturers. When the narration says "you put your keys
in the fridge", the character holds the keys and puts them in an open fridge.
They yawn when it says "sleepy", lie down in bed for "sleep", sweep with a broom,
drink from a mug, and carry papers into a filing-cabinet drawer. Hand props
(keys, mug, paper, book, phone, broom, hose) and world props (fridge, bed, small
desk, filing cabinet, subscribe button, paper pile, presentation screen) are
built in, and a character can lie in bed with one option (`berbaring: true`).
Every video ends with an end card: a character presses the subscribe button and
the channel logo appears.

## A logo from your mascot

No logo yet? `assets/logo.html` builds one from the same mascot that stars in
your videos, in your profile colors: a wordmark (the mascot stands in for the
"o"), a light version for dark backgrounds, a round avatar for your profile
picture, a badge, and a curious question-mark icon. Each renders as a
transparent PNG (`render.mjs … logo.png --transparan --skala 2`). The logo
sting then picks the version that reads on its background by itself.

<p>
  <img src="docs/akting.gif" width="420" alt="Characters acting in sync with the narration: nod, shrug, surprise, walk">
</p>

When the video talks about a time, place or profession, the whole world changes
with it. A segment on ancient China puts the cast in Tang-style robes and hats,
in a palace hall with red pillars, lanterns and a moon gate. Ancient Egypt,
Rome, royalty, Nusantara, doctor, scientist, chef, worker, astronaut and cowboy
costumes are built in. New themes follow the same recipe: costume + hat + set +
props in a matching palette.

<p>
  <img src="docs/tema.png" width="49%" alt="Themed scene: characters in ancient Chinese costume in a palace hall">
  <img src="docs/kostum.png" width="49%" alt="Costume sheet: all built-in costumes and hats">
</p>

## Explainer toolkit

Ready-made components for explaining things: speech balloons, term cards,
bullet cards, icon badges (crossed out for "don't"), a ring of icons around a
subject, percentage bars, "N out of 100" icon grids, a brain with zones that
light up, floating icons, zoom insets, mosaic panels, a newspaper held to the
camera, in-world signs, stress scribbles, source labels, colour-wipe and iris
transitions, a 2–3 second logo sting with its own jingle (the narration pauses
for it, and every word, scene and subtitle after it shifts along by itself) and a
subscribe call to action.

<p>
  <img src="docs/komponen.png" width="640" alt="Components: concept scene, street scene, night scene, diagram">
</p>

## A world for every video

Built-in sets are recipes, not a catalogue. Each video gets sets that act out
its own narration, so no two videos look like the same template:
- everyday places: bedroom (morning/night), bathroom, classroom with a ticking
  clock, kitchen with running water, street, shop;
- metaphor worlds: a stage with spotlights, a DJ studio with speakers and a
  disco ball, a side-view head cross-section, an on-air booth, sheet music;
- one-off sets can be registered straight from a video's `video.js`.

The storyboard rules ask for every spoken activity to be acted out ("washing
the dishes" means washing dishes at a sink), numbers drawn by their meaning
("90%" lights 90 of 100 icons), and 3–4 memorable moments per video, such as
the camera diving into a character's head (`masuk: 'kepala'`), a disco ball
dropping, spotlights switching on one by one, or musical notes floating up.
The director also warns when a scene's start phrase matches an earlier word
and would cut the previous scene short.

## Videos written as data

The agent does not hand-write animation code. It fills in one data file,
`video.js`: the scenes, and for each spoken phrase the camera shot, what each
character does and which text appears:

```js
{ set: 'server', mulai: 'Ternyata', masuk: 'whip', bicara: 'kepo',
  tokoh: { kepo: {}, bebek: { posisi: 'kanan' } },
  ketukan: [
    { frasa: 'Ternyata', kepo: 'lambai', label: 'dibuat beda' },
    { frasa: 'Kipasnya besar', kamera: 'medium:kepo', kepo: 'tunjuk',
      poin: { judul: 'Rahasia server', poin: ['Kipasnya besar', 'Ruangannya dingin'] } },
  ] }
```

A built-in director (`sutradara.js`) turns that into the finished animation and
enforces the style rules in code, so quality does not depend on which agent
wrote the file:
- characters never freeze;
- on-screen labels must match the spoken words;
- the camera never leaves the set and nobody is cut off at the edge;
- text always lands in empty space without covering a character.

Before any voice-over exists, timing is estimated from the script, so you can
review a full sketch before spending voice credits.

## Subtitles and thumbnails

Every render also writes `out/video.srt` next to the MP4, built from the same
per-word transcript that drives the labels and the characters' mouths:
- at most 2 lines of 42 characters per caption (16 for Chinese, Japanese, Thai);
- breaks at sentence ends, pauses and commas;
- works in any language.

Upload it as captions on YouTube, TikTok or Facebook.

`thumbnail.html` turns the same `video.js` into a thumbnail:
- the video's own set, blurred and darkened;
- a big character with a strong expression and a sticker-style outline;
- 2–5 bold words with one accented keyword.

It renders in 16:9 for YouTube and 9:16 as a Reels/Shorts cover. Use variants
for A/B tests:

```js
thumbnail: [
  { judul: 'Server *nggak capek*?', tokoh: { kepo: { ekspresi: 'kaget' } }, ikon: 'petir' },
  { judul: 'Nyala **24 jam**?!', tokoh: { bima: { ekspresi: 'kaget' }, kepo: { ekspresi: 'aha' } } },
],
```

<p>
  <img src="docs/thumbnail.jpg" width="100%" alt="Two thumbnail variants rendered from the demo video">
</p>

## Why this skill

If every video comes from a different prompt, every video looks different:
characters change shape, colours drift, the narration style wanders. This skill
locks it all into one package (style guide, cast, animation template and render
tool), so any agent produces videos that feel like they come from the same
studio.

Your channel identity (name, colours, logo, narrator voice, mascot, language)
lives in **one profile file** in your content folder, not in the skill. One
skill can serve many channels, each with its own look.

## Contents

```
skills/kepo-studio/
├── SKILL.md                    # workflow and core rules (read by the agent)
├── profil-template.md          # copy to your own profil-channel.md
├── references/
│   ├── naskah.md               # story structure, narrator voice, humour, speaking rates
│   ├── gaya-visual.md          # sets, topic themes, framing, camera, components, text
│   ├── karakter.md             # cast, costumes, acting
│   ├── format-adegan.md        # the scene format: how a video is written as data
│   ├── audio-elevenlabs.md     # voice-over, per-word timing, music
│   └── qa.md                   # checklist before delivery
├── assets/
│   ├── template.html           # player page + render contract (left as is)
│   ├── thumbnail.html          # thumbnail from the same video.js (16:9 / 9:16, A/B variants)
│   ├── logo.html               # channel logo from the mascot (wordmark, light, avatar, badge)
│   ├── video.js                # the video itself, written as data (runnable example)
│   ├── sutradara.js            # "director": turns video.js into sets, camera, text, acting
│   ├── karakter.js             # chibi SVG cast (front/side/back), costumes & hats, viseme lip-sync, acting API
│   ├── dunia.js                # layered sets with depth of field
│   ├── komponen.js             # explainer components, transitions, logo, CTA
│   ├── sfx/                    # 13 built-in MIT sound effects (pop, whoosh, ding, logo jingle, …)
│   ├── contoh-adegan.html      # 14 reference scenes (?adegan=1…14)
│   └── karakter-preview.html   # model sheet
└── scripts/
    ├── render.mjs              # HTML → MP4 (auto-ducked music, SFX, .srt) / QA stills / thumbnail image
    ├── sfx-logo.mjs            # synthesises the logo jingle (assets/sfx/logo.wav), --nada to change key
    ├── subtitle.mjs            # per-word transcript → .srt / .vtt (any language)
    └── transkrip.mjs           # per-word transcript → transcript.js
```

The file and API names are in Indonesian (the project's origin); the videos
they produce can be in any language.

## Install

One command installs it for every project on your machine and for every agent
(Claude Code, Codex, Cursor, Gemini CLI, Antigravity and others), with no
prompts:

```bash
npx skills add wahyujhoo17/kepo-studio -g --all
```

To get the latest version:

```bash
npx skills update -g
```

### For rendering video

Rendering MP4 needs Node.js 18+, Google Chrome or Chromium, and ffmpeg, plus a
one-time `npm install` in the skill's `scripts` folder. The agent offers this
step the first time it renders. To do it yourself:

```bash
npm install --prefix ~/.agents/skills/kepo-studio/scripts
```

No ffmpeg yet? `brew install ffmpeg` (macOS), `winget install Gyan.FFmpeg`
(Windows) or your distribution's package manager (Linux).

### Manual install (optional)

```bash
git clone https://github.com/wahyujhoo17/kepo-studio.git
```

```bash
ln -s "$PWD/kepo-studio/skills/kepo-studio" ~/.claude/skills/kepo-studio
```

## Usage

Just ask your agent, in any language, for example:

> Make a 60-second Reel: "Why can a server run 24 hours without getting tired?"

> Haz un Reel de 60 segundos: "¿Por qué un servidor puede funcionar 24 horas sin cansarse?"

The agent will:
1. create `profil-channel.md` with you (once), including the video language,
2. write the script and ask for your approval,
3. write the scenes in `video.js` and show you a sketch (timed from the script,
   no voice yet),
4. generate the voice-over with your channel's voice; the same `video.js`
   now follows the real word timing,
5. check the result against the QA checklist, then render `out/video.mp4`
   with `out/video.srt` subtitles,
6. render 2–3 thumbnail variants for you to choose from.

ElevenLabs is used through the ElevenLabs connector/MCP in your agent. No
ElevenLabs? Record your own voice and transcribe it with any tool that gives
per-word timing (e.g. Whisper); `transkrip.mjs` understands that format.

## Customising

- **Colours, cast names, logo, CTA, voice, language** → your `profil-channel.md`.
- **Cast shapes, costumes, hats** → `assets/karakter.js` (then check
  `karakter-preview.html` and `contoh-adegan.html?adegan=14`).
- **New sets or topic themes** → `assets/dunia.js`, following the recipe in
  `references/gaya-visual.md`.
- **Style rules** → files in `references/`; bump `version` in `SKILL.md`.

## Ethics

The general explainer style (curious question + science + humour) is free for
anyone to use. This skill deliberately does not copy any channel's **identity**:
other people's characters, mascots, running gags, catchphrases and logos. When
you give it a reference video, the agent studies its rhythm and structure, then
creates all identity elements from scratch. Facts must be checked and sources
cited. Historical and cultural costumes should be respectful and accurate, with
no stereotypes or ethnic caricature.

## License

MIT; see [LICENSE](LICENSE). Plus Jakarta Sans and Noto fonts are loaded from
Google Fonts (SIL Open Font License). GSAP is loaded from a CDN under its own
license.
