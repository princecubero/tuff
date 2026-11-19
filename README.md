# tuff

Live production app: https://tuff-zeta.vercel.app

A mobile-first offline puzzle app and personal book tracker. Built with Vite, TypeScript, HTML, and CSS. All 300 puzzles ship locally: 100 Word Searches, 100 Sudoku boards, 50 floor-plan murder mysteries, and 50 cryptograms. No account, backend, API keys, database, or environment variables.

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

- Select any of the four games, then any unlocked level. Word Search and Sudoku have two collections: levels 1–50 and 51–100. Each collection has 15 Easy, 20 Medium, and 15 Hard levels. Mysteries and cryptograms each have 50 levels.
- Word Search: swipe a straight path or tap both endpoints. Both directions are accepted. Keyboard users can focus letter buttons and activate endpoints with Enter or Space.
- Sudoku: select a cell, then use the number pad or keyboard numbers. Notes toggles pencil marks; Undo reverses moves during the current session; Erase clears a cell. Arrow keys change the selection; N toggles notes.
- Murder Mystery: use room, furniture and relative-position clues to place every person on a floor plan, one per row and column. No room is empty, and the victim shares a room with exactly one other person: the killer. Select a person using their clue card or the selector above the map, then tap an available square. Tap an occupied square to select its person; remove or move them as needed. Red tokens indicate row/column conflicts. Check the complete scene and accusation to finish. Hints reveal a placement. Easy maps are 6×6, Medium 8×8, Hard 9×9; every case has exactly one verified solution.
- Cryptogram: select a coded letter and use the letter pad or keyboard to assign its decoded letter. Repeated letters update together. Each answer letter maps to one coded letter. Hints reveal one mapping; completing the original message solves the level automatically. Later tiers use longer messages.
- Replay resets the current board while preserving the completion record. Next Level advances through tier boundaries, returning to the picker after the final level (100 for Word Search/Sudoku, 50 for mysteries/cryptograms).
- **Next Level** stays at the top-right while playing. You can move on without marking an unfinished puzzle complete. Solving any game automatically scrolls down to a **Level complete!** panel and a second **Next Level** button below the puzzle. Completed levels have green cards and checkmarks; puzzles in progress are amber. These marks survive reloads and replays.

## Books

Open **Books** in the bottom navigation or **My books** on the home screen. Add titles and authors manually; organize them into **Want to read**, **Reading**, and **Finished**. Edit pages read, total pages, a 1–5 star rating, personal notes, and a finished date. The yearly goal counts books on the Finished shelf whose finished date is in the current year. Marking a book finished fills its page count when a total is known. Search by title or author. Delete requires a second confirmation. All library features work offline.

Use **Import books** for bulk paste (`Title | Author`, one book per line) or CSV / Goodreads files. Preview before importing; existing title-and-author duplicates and repeated rows are skipped. Goodreads shelves, page counts, ratings, reviews and finished dates are retained. CSV requires a Title column; optional columns are Author, Shelf, Pages, Pages Read, Rating, Notes and Finished (YYYY-MM-DD). Undated finished books do not count toward a yearly goal. Imports add to your library in one save and never replace existing books.

## Existing saves

Word Search and Sudoku puzzle content and IDs remain unchanged. Their existing `tuff:v1:ws-…` and `tuff:v1:su-…` keys are preserved. Floor-plan mysteries use new `mg-…` IDs, while cryptograms retain `cg-…` IDs. Previous story-case `mm-…` records are retained in storage but are not counted as completed floor plans; the library uses its own `tuff:library:v1` key. App updates replace only app caches, never localStorage. Open the same production hostname in the same browser/profile to retain existing progress; do not clear site data to update. The upgrade browser test exercises the currently published app upgrading to the new build with completed words, Sudoku entries, pencil marks, cryptograms, old story records and the book library intact.

## Install on Android

1. Open the production HTTPS URL in Chrome while online.
2. Wait for **Ready to play offline**.
3. Open Chrome’s menu → **Add to Home screen** → **Install** (wording may vary).
4. Launch **tuff** from its home-screen icon. All levels are available offline.

Progress belongs to the current browser profile/device and origin. Clearing site data, changing devices, or using another deployment hostname starts a separate save. Normal app updates keep saves. Browser storage may be evicted by the browser under storage pressure; this is not a cloud backup.

## Architecture

- `src/rules/words.ts`: straight-line selection, reverse matching, eight-direction occurrence verification.
- `src/rules/sudoku.ts`: conflicts, independent backtracking solution count, logical solver, symmetry/digit normalization.
- `src/rules/cryptogram.ts`: letter mapping, collision handling, decoding, and completion.
- `src/data/new-puzzles.ts`: archived story scenarios and 50 original substitution cryptograms.
- `src/rules/floorplan.ts`, `src/floorplan-view.ts`, `src/floorplan.css`: placement constraints, independent uniqueness solver, interactive maps and original SVG furniture/portraits.
- `src/book-import.ts`: quoted CSV parser, Goodreads metadata mapping, duplicate detection and local import preview.
- `src/extra-games.ts`, `src/features.css`: new puzzle screens and responsive styling.
- `src/books.ts`: local library records, page normalization, yearly goals, safe text rendering, and book editor.
- `src/data/`: fixed puzzle IDs, boards, solutions, word paths, and Sudoku deduction certificates.
- `src/storage.ts`: versioned per-puzzle localStorage records. Entries, notes, found words, replay-safe completion records.
- `src/main.ts` / `src/style.css`: interface and touch/keyboard controls.
- `scripts/generate.ts`: deterministic, seeded offline content authoring. Run `npm run generate` only when deliberately replacing the puzzle collection. Published IDs must not be reused for changed boards because player saves refer to them.
- `scripts/sw.mjs`: creates a content-versioned service worker after build. It precaches every essential asset, including the single JS bundle containing all puzzles. Readiness is reported only after every cached asset is present. Old app caches are removed on activation; localStorage is never cleared. An updated worker activates when existing app tabs close, avoiding mismatched assets mid-game.

## Sudoku grading

The logical solver prioritizes naked singles, then hidden singles, locked candidates, naked pairs, naked triples, and X-Wing. Easy boards finish with naked singles alone. Medium boards cannot finish with naked singles alone and finish with hidden singles and/or locked candidates. Hard boards cannot finish using the Easy/Medium technique set; all finish with additional pair/triple/X-Wing deductions and no guesses. Ratings describe this supported technique hierarchy, not a universal human difficulty scale.

`sudoku-proof.json` and `sudoku-proof-second.json` record the complete deduction trace. Tests replay deterministic grading, validate every placed digit and candidate elimination against the independently verified unique solution, and reject duplicate boards under square rotations, reflections, and digit relabeling.

## Deployment

`vercel.json` selects Vite, `npm run build`, and `dist`. Verify the signed-in CLI account and intended `tuff` project before deploying:

```sh
npx vercel whoami
npx vercel project inspect
npx vercel --prod
```

Physical Android installation and real-device touch behavior require a phone; desktop Chrome mobile emulation verifies the viewport and touch event path but is not a substitute for physical-device QA.

Second collections can be reproduced with `npm run generate:second`; floor plans with `npm run generate:mysteries`. Do not change published puzzles under existing IDs.
