# tuff

Live production app: https://tuff-zeta.vercel.app

A mobile-first, offline Word Search and Sudoku app. Built with Vite, TypeScript, HTML, and CSS. All 100 finished puzzles ship in the app bundle. No account, backend, API keys, database, or environment variables.

## Run locally

```sh
npm install
npm run dev
```

Open the local URL printed by Vite. On Windows PowerShell with restricted script execution, use `npm.cmd` in place of `npm`.

```sh
npm test
npm run build
npm run preview
npm run test:e2e
```

Browser tests use the installed Google Chrome and start the production preview on port 4173. Run the build first. Offline support is provided by the production build; the development server does not install an offline shell.

## Play

- Select either game, then any of its 50 unlocked levels. Easy: 1–15; Medium: 16–35; Hard: 36–50.
- Word Search: swipe a straight path or tap both endpoints. Both directions are accepted. Keyboard users can focus letter buttons and activate endpoints with Enter or Space.
- Sudoku: select a cell, then use the number pad or keyboard numbers. Notes toggles pencil marks; Undo reverses moves during the current session; Erase clears a cell. Arrow keys change the selection; N toggles notes.
- Replay resets the current board while preserving the completion record. Next Level advances through tier boundaries, returning to the picker after level 50.
- **Next Level** stays at the top-right while playing. You can move on without marking an unfinished puzzle complete. Solving either game automatically scrolls down to a **Level complete!** panel and a second **Next Level** button below the puzzle. Completed levels have green cards and checkmarks; puzzles in progress are amber. These marks survive reloads and replays.

## Install on Android

1. Open the production HTTPS URL in Chrome while online.
2. Wait for **Ready to play offline**.
3. Open Chrome’s menu → **Add to Home screen** → **Install** (wording may vary).
4. Launch **tuff** from its home-screen icon. All levels are available offline.

Progress belongs to the current browser profile/device and origin. Clearing site data, changing devices, or using another deployment hostname starts a separate save. Normal app updates keep saves. Browser storage may be evicted by the browser under storage pressure; this is not a cloud backup.

## Architecture

- `src/rules/words.ts`: straight-line selection, reverse matching, eight-direction occurrence verification.
- `src/rules/sudoku.ts`: conflicts, independent backtracking solution count, logical solver, symmetry/digit normalization.
- `src/data/`: fixed puzzle IDs, boards, solutions, word paths, and Sudoku deduction certificates.
- `src/storage.ts`: versioned per-puzzle localStorage records. Entries, notes, found words, replay-safe completion records.
- `src/main.ts` / `src/style.css`: interface and touch/keyboard controls.
- `scripts/generate.ts`: deterministic, seeded offline content authoring. Run `npm run generate` only when deliberately replacing the puzzle collection. Published IDs must not be reused for changed boards because player saves refer to them.
- `scripts/sw.mjs`: creates a content-versioned service worker after build. It precaches every essential asset, including the single JS bundle containing all puzzles. Readiness is reported only after every cached asset is present. Old app caches are removed on activation; localStorage is never cleared. An updated worker activates when existing app tabs close, avoiding mismatched assets mid-game.

## Sudoku grading

The logical solver prioritizes naked singles, then hidden singles, locked candidates, naked pairs, naked triples, and X-Wing. Easy boards finish with naked singles alone. Medium boards cannot finish with naked singles alone and finish with hidden singles and/or locked candidates. Hard boards cannot finish using the Easy/Medium technique set; all finish with additional pair/triple/X-Wing deductions and no guesses. Ratings describe this supported technique hierarchy, not a universal human difficulty scale.

`sudoku-proof.json` records the complete deduction trace. Tests replay deterministic grading, validate every placed digit and candidate elimination against the independently verified unique solution, and reject duplicate boards under square rotations, reflections, and digit relabeling.

## Deployment

`vercel.json` selects Vite, `npm run build`, and `dist`. Verify the signed-in CLI account and intended `tuff` project before deploying:

```sh
npx vercel whoami
npx vercel project inspect
npx vercel --prod
```

Physical Android installation and real-device touch behavior require a phone; desktop Chrome mobile emulation verifies the viewport and touch event path but is not a substitute for physical-device QA.
