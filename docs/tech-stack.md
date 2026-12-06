# Technology Stack: Picasso Visual Task Factory

Everything runs locally on one Node.js process. Only the vision model call leaves the machine.

## Layers

| Layer | Technology | Used for |
| --- | --- | --- |
| Language | TypeScript 6.0 (strict), JavaScript ES modules | Factory engine, verifier, UI. Node runs the `.ts` files directly with `--experimental-strip-types`, so there is no separate compile step for scripts. |
| Runtime | Node.js 22 | CLI batch runner, local API, tests, PNG rendering |
| Task engine | Custom TypeScript (`src/factory/`) | Seeded generation (Mulberry32 32-bit PRNG), matched-pair checks, verifier and answer parser |
| Image rendering | SVG + `@resvg/resvg-js` 2.6 (Rust resvg through N-API), bundled Bitstream Vera fonts | Deterministic, pixel-identical PNG dashboards with no headless browser and no system fonts |
| Integrity | Node `crypto` SHA-256 | Image hashes for replay and tamper detection |
| Vision model | Google Gemini API (`generateContent` REST), default model `gemini-3.8-flash` | Answers the question from the PNG. The request holds only the image, the question and a format line. |
| Resilience | Custom runner (`scripts/factory-runs.mjs`) | Bounded concurrency, backoff on 429/500/503 that honors `retryDelay`, a 180 s timeout, retry of only the failed calls into a new run |
| Storage | JSON manifests + PNG files on disk (`artifacts/`) | Saved runs, written atomically (temp file, then rename) after every record |
| Local API | Vite dev/preview server middleware (`scripts/factory-api.mjs`) | `/api/factory/image`, `/evaluate`, `/runs`, `/runs/:id/replay`. POSTs are accepted only from localhost, and the key stays server-side. |
| Web UI | React 19, React Router 7, Vite 8 | Reviewer (`/factory`) and saved-runs explorer (`/factory/runs`), with routes lazy-loaded |
| Styling & icons | Plain CSS for the factory pages, Tailwind CSS 4 for the base Picasso app, `lucide-react` icons, Barlow font | UI |
| CLI | Node `util.parseArgs` | `npm run factory:run -- --seed --count --index --concurrency --replay --retry` |
| Testing | Node built-in test runner (`node --test`) | 23 tests: engine, pair checks, parser, image determinism, scoring, offline end-to-end run with replay and tamper checks, retry, concurrency, provider backoff |
| Quality | ESLint 10 + typescript-eslint, `tsc -b` | Lint and type-check |
| Demo video | Gemini TTS (`gemini-3.8-flash-tts`), resvg slides, FFmpeg 9.1 (H.264/AAC, xfade, loudnorm) | Narrated 1080p walkthrough built from real factory output (`video/`) |

## Inherited from the Picasso base app

The Picasso dashboard app this builds on also uses:

- Recharts 3 and Framer Motion 12 for its adaptive dashboards;
- LangChain (`@langchain/core`, `@langchain/google-genai`) and `@google/generative-ai` for its AI theming pipeline;
- the Monaco editor in its playground.

The factory itself doesn't depend on these. Its charts are drawn as SVG so that every pixel is deterministic.

## Design choices

- **SVG + resvg instead of a headless browser:** the same inputs give identical bytes on any machine, with no browser to install and no font drift.
- **An independent verifier:** ground truth comes from the rows, never from the image, so a rendering bug can't silently change the answer key.
- **Files instead of a database:** a run is one folder that can be zipped, emailed and replayed. That's enough at hackathon scale.
- **A strict request boundary:** a test asserts that no task data or IDs reach the model request.
