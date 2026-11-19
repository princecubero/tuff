# tuff verification

## Floor plans and second collections: v1.2.0

- 300 playable puzzles: 100 Word Searches, 100 Sudoku boards, 50 floor-plan mysteries, 50 cryptograms. Collection 2 repeats the 15 Easy / 20 Medium / 15 Hard progression at levels 51–100.
- The original words, Sudoku boards, deduction certificates and cryptogram content are unchanged. New mysteries use `mg-*`; legacy `mm-*` records remain untouched and do not mark new cases complete.
- All 50 floor plans have a single solution verified by a constraint solver: legal furniture, all clues, one person per row/column, no empty room, and exactly two people in the victim’s room. Furniture and portraits use original SVG artwork. Map size increases from 6×6 to 8×8 to 9×9.
- Every added word appears exactly once. Every added Sudoku has one solution and the expected logical grade, with no symmetry/digit-renaming duplicate across both collections.
- Bulk paste and CSV/Goodreads imports handle quoted commas, escaped quotes, multiline reviews, BOM/CRLF, shelves, ratings, pages, finished dates, duplicate title/author pairs, and invalid rows. Preview makes no storage changes. Import adds all accepted rows in one save. Unknown finished dates remain blank.
- Browser checks cover map placement, selector, hints, removal, incomplete and wrong accusations, partial-save resume, completed green tiles, replay, final-level navigation, both new collection tier boundaries, CSV file selection, duplicate preview, existing books retained, and offline reopen.
- Upgrade verification loaded the previous production build, saved completed words and Sudoku entries/notes, and retained book-library, cryptogram and legacy story records. The new build was installed at the same origin, Chrome closed completely, and reopened offline. The saved values stayed byte-for-byte identical.
- TypeScript/build and all 14 unit tests pass. The complete 14-test browser suite passed; after final mobile-control and unpublished-content refinements, seven affected browser tests (including the new selector test) were rerun. Mobile layout checks include 320px without horizontal overflow. Physical Android testing remains unrun.

## Expansion: 20 November 2026

- 200 bundled puzzles: the original 50 Word Search and 50 Sudoku puzzles, plus 50 short fictional murder cases and 50 original substitution cryptograms. Existing puzzle data and stable IDs are unchanged.
- New content checks cover unique IDs, exact 15/20/15 tier counts, one evidence-matching suspect per case, cipher bijections, no self-mapped letters, and exact decoded messages.
- Browser checks cover new-game completion, wrong accusations, hints, save/resume, replay, tier boundaries, level 50, and offline play. Completed tiles and Next Level use the existing flow.
- Book checks cover adding/editing titles and authors, three shelves, page progress, finished dates, star ratings, notes, yearly goals, search, deletion confirmation, escaped text, and offline reopen.
- Existing Word Search and Sudoku saves remained byte-for-byte unchanged while using the new features.
- A separate installation-upgrade test loaded the previous live production app, solved Word Search level 1, entered Sudoku level 2 digits and pencil marks, installed this new build at the same origin, fully closed Chrome, and reopened offline. All original saves and their visible states survived.
- Desktop Chrome tests include 320px mobile emulation and screenshots. Physical Android testing remains unrun.
- New storage: `tuff:v1:mm-*`, `tuff:v1:cg-*`, and `tuff:library:v1`. No storage migration, reset, or clearing is performed.
- Final checks: 11 rule/data tests passed; TypeScript and production build passed; all 12 browser tests passed, including the previous-live-app upgrade test.

The earlier verification below records the original 100-puzzle release.

Verified on 9 November 2026 using the production Vite build and installed desktop Google Chrome, with mobile viewport/touch emulation.

| Check | Result |
| --- | --- |
| TypeScript and production build | Passed |
| 50 Word Search + 50 Sudoku; unique stable IDs | Passed |
| Each game has 15 Easy, 20 Medium, 15 Hard levels | Passed |
| Word Search grid sizes and word counts by tier | Passed |
| Every listed word occurs exactly once across eight directions | Passed |
| Endpoint selection in both directions | Passed |
| 50 Sudoku boards, each with exactly one solution | Passed |
| Sudoku deduction traces preserve the unique solution | Passed |
| Easy solved by naked singles | 15/15 |
| Medium needs hidden singles; locked candidates introduced | 20/20 hidden singles; 1 includes locked candidates |
| Hard cannot finish using only Easy/Medium techniques | 15/15; all require pairs; 2 also use triples; 1 also uses X-Wing |
| No Sudoku duplicates under rotations, reflections, or digit relabeling | Passed |
| All levels selectable; filters and progress | Passed |
| Sudoku notes, undo, erase, conflicts, immutable givens | Passed |
| Both games complete through actual UI interactions | Passed |
| Next Level transitions 15→16, 35→36, 50→picker | Passed for both games |
| Replay retains completion record | Passed |
| Next Level stays at the top-right during play and after solving | Passed for both games; advancing unfinished puzzles retains their in-progress state |
| Solve automatically scrolls down to the lower completion panel at 320 × 568 | Passed for both games, with keyboard focus on the lower Next Level button |
| Green completed cards and checkmarks persist after reload and replay | Passed for both games; in-progress cards use amber |
| Undo after solving cannot remove the completion record | Passed |
| Final Word Search touch does not activate new completion buttons | Passed through full solves and tier-boundary navigation |
| Saves isolate puzzles and survive reload | Passed |
| Offline readiness waits for full asset cache | Passed |
| Offline reopen and play previously unopened puzzles in both games | Passed |
| Offline moves survive closing and reopening | Passed |
| Full Chrome shutdown and offline restart preserve cached puzzles and notes | Passed |
| App update replaces cache while retaining player saves | Passed with two service-worker releases |
| Largest Word Search at 320px width, actual emulated touch swipe | Passed; no horizontal overflow |
| Mobile and desktop screenshot inspection | Passed; removed floating tabs from game screens to keep controls clear |
| Physical Android install, launcher and real-device swipes | Not run: no physical phone available |
| Live Vercel production URL / manifest / service worker / launcher icons | Passed: HTTP 200 at https://tuff-zeta.vercel.app |
| Live production gameplay, tier transitions, saves, offline touch play, full browser restart | All 5 production browser tests passed |

Production deployment: `dpl_9hJ5DkfxsRzfvdzJwR5EDtjZbPQZ`, status **Ready**, project `tuff` in `prince's projects`, verified CLI user `princecubero`. Vite preset, `npm run build`, output `dist`. Published 9 November 2026. Stable URL: https://tuff-zeta.vercel.app.

Commands: `npm test`, `npm run build`, `npm run test:e2e`. On this machine use `npm.cmd` because PowerShell blocks the `npm.ps1` alias. Browser tests use the installed Chrome channel; no separate browser download is needed.

The app is static: no server API, account system, cloud database, environment variables, or remote gameplay dependencies. Sudoku proof traces are kept in source for review but are not needed at runtime. All game content and essential assets are included in the offline cache.
