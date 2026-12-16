# tuff

Live production app: https://tuff-zeta.vercel.app

A mobile-first offline puzzle app and personal book tracker. Built with Vite, TypeScript, HTML, and CSS. All 300 puzzles ship locally: 100 Word Searches, 100 Sudoku boards, 50 floor-plan murder mysteries, and 50 cryptograms. No account, backend, API keys, database, or environment variables.

## Engineering overview

Tuff is a TypeScript progressive web application combining algorithmic puzzle generation, interactive gameplay, and persistent offline data. Its current playable catalog contains **300 puzzles across four game types**: 100 Word Searches, 100 Sudoku boards, 50 floor-plan mysteries, and 50 cryptograms. The reading library adds local book tracking and preview-based bulk imports.

### Technical highlights

- **Custom puzzle solvers:** Sudoku uses a backtracking solution counter and a separate logical solver with six deduction techniques: naked singles, hidden singles, locked candidates, naked pairs, naked triples, and X-Wing. Floor-plan mysteries use constraint search over furniture, rooms, relative positions, and row/column occupancy. See [Sudoku rules](src/rules/sudoku.ts) and [floor-plan rules](src/rules/floorplan.ts).
- **Reproducible content generation:** Seeded generators create fixed collections with stable puzzle IDs. Sudoku canonicalization rejects duplicates under square rotations, reflections, and digit relabeling; it does not claim to cover every possible Sudoku equivalence. See [generation](scripts/generate.ts) and [second-collection generation](scripts/generate-second.ts).
- **Offline lifecycle management:** The build generates a service worker with a cache version derived from asset contents. Offline readiness is reported after required assets are present. App-cache replacement is separate from localStorage saves, and updates wait for existing tabs to close before activation. See [service-worker generation](scripts/sw.mjs).
- **Persistent gameplay:** Versioned save keys retain moves, pencil marks, found words, and completion records. Replay resets the board while keeping its completion history. New floor-plan IDs preserve compatibility with archived story-case saves. See [storage](src/storage.ts).
- **Validated book imports:** A custom CSV parser handles quoted commas, escaped quotes, multiline fields, BOM and CRLF. Import processing maps Goodreads metadata, normalizes values, identifies duplicate title/author pairs, and presents a preview before saving. Goodreads support is file compatibility, not an external API integration. See [book imports](src/book-import.ts).
- **Interaction and recovery:** Keyboard and pointer controls, responsive grids, reduced-motion-aware completion feedback, and storage-failure messages support practical use across screen sizes. See [application interactions](src/main.ts).

### Technology stack

| Area | Implementation |
| --- | --- |
| Language | TypeScript with strict checking, ES2022 target, and ES modules |
| Interface | HTML, CSS, SVG, DOM APIs, keyboard and pointer events |
| Build tooling | Vite, TypeScript compiler, Node.js, npm and tsx |
| Offline support | Service Worker, Cache API, MessageChannel and Web App Manifest |
| Persistence | Versioned localStorage puzzle records and a separate book library |
| Algorithms | Backtracking, constraint propagation/search, logical deduction, canonicalization and seeded generation |
| File processing | Browser File API, custom CSV parsing, normalization and duplicate detection |
| Tests | Node test runner and assertions; Playwright with Chrome |
| Hosting configuration | Vercel static deployment |

The application has no declared runtime npm dependencies. Development tools are listed in [package.json](package.json). It uses no application backend, cloud database, authentication service, or AI model.

### Data flow

```mermaid
flowchart LR
    Generators[Seeded content generators] --> Data[Bundled puzzle collections]
    Data --> UI[TypeScript screens and interactions]
    UI --> Rules[Puzzle rule modules]
    UI --> Saves[Versioned localStorage]
    Files[CSV or pasted books] --> Preview[Parse, validate, deduplicate and preview]
    Preview --> Saves
    Build[Vite production build] --> Worker[Content-versioned service worker]
    Worker --> Cache[Offline asset cache]
```

### Test scope and boundaries

The source defines **14 unit tests and 15 browser scenarios** across three unit-test files and seven browser-test files. One browser test declaration expands into separate Word Search and Sudoku scenarios.

Checks cover puzzle validity and solution counting, logical grading, save round trips, replay behavior, import parsing, responsive gameplay, offline cold starts, and application-update preservation. See [unit tests](tests) and [browser tests](tests/browser).

These counts describe defined tests, not a passing run or a coverage percentage. See [VERIFICATION.md](VERIFICATION.md) for historical verification notes. The upgrade scenario currently depends on the published app; browser configuration and one update-test path check also include Windows-specific assumptions. Physical-device behavior requires separate verification.

User data remains local to the browser profile and origin. There is no cloud synchronization or backup, and saved-data validation is partial. Future work should prioritize stronger storage validation and recovery, portable upgrade fixtures, clearer UI module boundaries, and automated CI checks.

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
