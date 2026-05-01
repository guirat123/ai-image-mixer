# AI Image Mixer

Drag, drop, and fuse two images into a new AI-mixed creation — fully in the
browser, with **no API keys** and **no backend**.

## Features

- **Modern glassmorphism UI** with a deep dark theme, animated background orbs,
  smooth hover/focus transitions, and a fully responsive layout.
- **Dual drag-and-drop zones** that accept JPG, PNG, and WebP via drop, click,
  or paste from clipboard.
- **Canvas blending engine** with four style presets (Realistic, Anime,
  Cyberpunk, Fantasy), each combining a different composite mode, color grade,
  and finishing tonemap.
- **Blend strength slider** that smoothly ramps the mix between the two images.
- **AI-generated fusion prompt**: opt in to load a small image-captioning model
  (Xenova/vit-gpt2 via [Transformers.js][tjs]) directly in your browser. When
  off, prompts are still generated heuristically from per-image color analysis.
- **History panel** — your last 10 mixes are saved as thumbnails in
  `localStorage`.
- **One-click PNG download** of the result.
- **Loading and error states** for every long-running step.

## Stack

- React 19 + Vite 8
- Plain CSS (CSS variables, no framework) — small bundle, fast cold start
- HTML5 Canvas for compositing
- [`@huggingface/transformers`][tjs] (lazy-loaded, optional)

[tjs]: https://github.com/huggingface/transformers.js

## Constraints

- `no_backend: true` — every byte runs in the browser
- `no_api_keys: true` — nothing to configure
- `runs_fully_in_browser: true` — including the optional captioning model

## Getting started

```bash
npm install
npm run dev      # http://localhost:5173
npm run build    # production bundle in dist/
npm run preview  # preview the production build locally
npm run lint
```

The initial page load is ~210 KB of JS — the Transformers.js library
(~850 KB) and ONNX runtime (~21 MB wasm) are only fetched if and when the user
opts in to AI prompt generation, and they are cached by the browser afterwards.

## Project layout

```
src/
  components/        # presentational React components
  hooks/             # useCaptioner (Transformers.js wrapper)
  utils/
    blend.js         # canvas blending engine + style presets
    image.js         # file loading + image color analysis
    prompt.js        # heuristic prompt builder
    history.js       # localStorage-backed history (max 10)
  styles/            # global + app CSS (glassmorphism dark theme)
  App.jsx            # main composition
  main.jsx           # React entry
```

## How the mixing works

For each generation, both images are drawn onto a shared canvas at a
balanced aspect ratio. The first image is laid down with the preset's color
filter; the second is composited on top using the preset's blend mode
(`screen`, `overlay`, `difference`, or `soft-light`) at an alpha derived from
the slider. A second pass blends the second image with `source-over` to keep
the slider perceptible across non-linear modes, and a final pass applies a
tonemapping filter and a subtle preset-tinted overlay.

When AI prompt generation is enabled, the result is paired with a fusion
prompt built from BLIP-style image captions; otherwise the prompt is built
from a fast color/brightness analysis of each input.
