# Questions for Andrew and gates only he can open

- 2026-11-13 Q (offline bundle distribution): the full offline bundle (app, engine, data, library with page scans for all 101 books) is 4.6 GB. GitHub and Vercel cannot host that, and most people will not download it. Default I will build toward: (1) the website stays the normal way in; (2) a "lite" offline zip without page scans (text library only, probably under 1 GB) as the everyday download; (3) the full 4.6 GB bundle as a separate file for USB sticks and archives, hosted wherever you choose (a release file on GitHub is limited to 2 GB per file, so it would need splitting, or a torrent or your own site). Tell me if you want a different split or a host; until then I only build the zips locally and publish nothing.

## Autopilot log

- 2026-11-14 (twenty-first scheduled run): shipped nothing; 395 foreign uncommitted files remain (lessons, app/public/content, `.claude/settings.json`), none modified in the last 30 minutes, so they look abandoned rather than active. Left untouched per the loop rules. Waiting on Andrew: someone needs to review and commit or discard those lesson edits so autopilot can resume.

- 2026-11-14 (twentieth scheduled run): shipped nothing; 395 foreign uncommitted files remain (lessons, app/public/content, `.claude/settings.json`) and node processes are active. Left untouched per the loop rules. Nothing new waits on Andrew; the lesson edits need someone to review and commit them.

- 2026-11-13 (nineteenth scheduled run): shipped nothing; 393 foreign uncommitted files remain (lessons, app/public/content, `tools/fetch_ia_bulk.py`, `.claude/settings.json`), last edits 04:58 today, not mine. Left untouched per the loop rules. Nothing new waits on Andrew; the lesson edits need someone to review and commit them.

- 2026-11-13 (eighteenth scheduled run): shipped nothing; 392 foreign uncommitted files remain (lessons, app/public/content, `.claude/settings.json`), so another session's work is in progress. Left untouched per the loop rules. Nothing waits on Andrew.

- 2026-11-13 (seventeenth scheduled run): shipped nothing; 387 foreign uncommitted files remain (lessons, `tools/fetch_ia_bulk.py`, `.claude/settings.json`) and node processes are active. Left untouched per the loop rules. Nothing waits on Andrew.

- 2026-11-13 (sixteenth scheduled run): shipped nothing; `tools/fetch_scans.py` still running (PIDs 141892, 32416, 98244, 13224) and 367 foreign uncommitted files remain (lessons, `tools/fetch_ia_bulk.py`, `.claude/settings.json`). Left untouched per the loop rules. Nothing waits on Andrew.

- 2026-11-13 (fifteenth scheduled run): shipped nothing; python processes still running (PIDs 141892, 32416, 98244, 13224, 36988, 87412) and 366 foreign uncommitted files remain (lessons, `tools/fetch_ia_bulk.py`, `.claude/settings.json`). Left untouched per the loop rules. Nothing waits on Andrew.

- 2026-11-12 (fourteenth scheduled run): shipped nothing; `tools/fetch_scans.py` still running (PIDs 141892, 32416, 98244, 13224), a `validate_lessons.py` run is active, and about 367 foreign uncommitted files remain (lessons, `tools/fetch_ia_bulk.py`, `.claude/settings.json`). Left untouched per the loop rules. Nothing waits on Andrew.

- 2026-11-12 (thirteenth scheduled run): shipped nothing; `tools/fetch_scans.py` still running (PIDs 141892, 32416, 98244, 13224) and 386 foreign uncommitted files remain (lessons edited at 21:04, `pace_lessons.py`, `fetch_ia_bulk.py`). Nothing waits on Andrew.

- 2026-11-12 (twelfth scheduled run): shipped nothing; `tools/fetch_scans.py` still running (PIDs 141892, 32416, 98244, 13224) and foreign uncommitted edits remain. Nothing waits on Andrew.

- 2026-11-12 (eleventh scheduled run): shipped nothing; `tools/fetch_scans.py` still running (PIDs 141892, 32416) and foreign uncommitted edits remain. Nothing waits on Andrew.

- 2026-11-12 (tenth scheduled run): shipped nothing; `tools/fetch_scans.py` still running (PIDs 141892, 32416) and foreign uncommitted edits remain. Nothing waits on Andrew.

- 2026-11-12 (ninth scheduled run): shipped nothing; `tools/fetch_scans.py` still running (PIDs 134496, 85380) and foreign uncommitted edits remain. Nothing waits on Andrew.

- 2026-11-12 (eighth scheduled run): shipped nothing; `tools/fetch_scans.py` still running (PIDs 134496, 85380) and foreign uncommitted edits remain. Nothing waits on Andrew.

- 2026-11-12 (seventh scheduled run): shipped nothing; `tools/fetch_scans.py` still running (PIDs 134496, 85380) and foreign uncommitted edits remain. Nothing waits on Andrew.

- 2026-11-12 (sixth scheduled run): shipped nothing; `tools/fetch_scans.py` still running (PIDs 134496, 85380) and foreign uncommitted edits remain. Nothing waits on Andrew.

- 2026-11-12 (fifth scheduled run): shipped nothing; `tools/fetch_scans.py` still running (PIDs 134496, 85380) and foreign uncommitted edits remain. Nothing waits on Andrew.

- 2026-11-12 (fourth scheduled run): shipped nothing; `tools/fetch_scans.py` still running (PIDs 134496, 85380) and foreign uncommitted edits remain. Nothing waits on Andrew.
- 2026-11-12 (third scheduled run): shipped nothing; same blockers (`tools/fetch_scans.py` running, foreign uncommitted edits). Nothing waits on Andrew.
- 2026-11-12 (second scheduled run): shipped nothing. `tools/fetch_scans.py` still running (PIDs 134496, 85380) and uncommitted edits to `tools/fetch_ia_bulk.py`, `app/public/readiness.json`, `app/public/roadmap.json` are not mine, so I stopped. Nothing waits on Andrew.
- 2026-11-12 (scheduled run): shipped nothing (no commits). `tools/fetch_scans.py` was running (two python processes) and `git status` showed uncommitted edits I did not make (`tools/fetch_ia_bulk.py`, `app/public/readiness.json`, `app/public/roadmap.json`), so per the playbook I stopped rather than touch them or run `update_roadmap.py`. Nothing waits on Andrew.

I keep working without stopping and log here anything I need from you. **Answer any time by editing this file or telling me; I'll read it at the start of each work session.** Nothing here blocks the rest of the work unless marked **BLOCKS**.

Legend: **Q** question · **G** gate (an action or permission only you can give) · status: OPEN / ANSWERED / DONE.

## Open

| ID | Type | What I need | Why | Default I'm using meanwhile | Blocks |
|---|---|---|---|---|---|
| Q1 | Q | Your rough level (Chess.com/Lichess rating or "beats the 1200 bot") | Sets where your placement lands and which middle-tier lessons come first | Assume ~1200–1500 Lichess-scale | no |
| Q2 | Q | Your Lichess and/or Chess.com usernames | To import your real games (public data, no password needed) for baseline, opportunity detection, and opening stats at your level | None: game import is built so you paste a PGN or type a username | no |
| G1 | G | Take the baseline: ≥20 rapid games on Lichess + the mixed placement set I'll generate (route: app → Placement) | A before-measure we cannot recreate later | I build the placement; it stays "unmeasured" until you run it | no |
| G2 | G | ~~Authorize git commits and a remote~~ **ANSWERED (2026-10-25):** you said to use https://github.com/Wizard1999/LearnChessFree and that public is fine. Commits made and pushed | | | done |
| G3 | G | A **strong-player reviewer** (a name, or "I'll do it") for the first ~50 items and the lesson explanations | Engine agreement does not mean a good explanation | Items marked `needs-human` and shown with a "reviewed: no" badge | no (blocks *publishing*) |
| Q3 | Q | Content licence for original lessons: CC BY-SA 4.0 (proposed), or all-rights-reserved | Affects how we credit and whether others may reuse | Unlicensed/"project"; code is GPL-3.0-or-later | no |
| Q4 | Q | **Name.** My recommendation is **Long Diagonal** (fallback: Quiet Move); shortlist, checks and reasons in `docs/name-shortlist.md`. Pick one, or give me another, and I rename the app (one file, `app/src/brand.ts`, plus the page title and manifest) | The doctrine's wordmark and identity study need a name | Working title "Chess School" | no |
| Q5 | Q | Hosting target (GitHub Pages, Netlify, own server) | Affects base path and deploy script | Static build with relative base; no deploy yet | no |
| G4 | G | Lawful copies (or chapter lists) of in-copyright sources for tier 4–5 depth: Silman (both), Kotov, Heisman, Chernev, Stean, Vuković, Spielmann | Needed to move those from [recalled] to [read] | Ideas stay labeled [R] | no |
| Q6 | Q | Do you want **over-the-board master** statistics in the openings tree too? | The tree's top band is "2100+ (online)", not masters. Master data from the Lichess masters explorer needs an API token; other master collections have unclear reuse terms | Not included; the band is labelled "online" so nobody mistakes it for masters | no |
| Q7 | Q | Is it OK that **importing your games** calls the Lichess or Chess.com public API from your browser (only the username is sent, only when you press the button)? | Everything else in the app is offline and local | Yes, button-only, nothing automatic | no |
| G6 | G | Skim-review a sample of generated items: about 20 of the 150 "no tactic" quiet-position items (`content/items/quiet-*.json`) and 20 threat items (`threat-*.json`). Mark any you disagree with | These are machine-checked, not human-checked, and the "nothing is threatened" half is checked by the generator, not the validator | Shown with "Not yet reviewed by a person"; marked `needs-human` | no |
| G7 | G | OK to delete `library/data/openings-work/` (about 15 GB of working data from the openings build)? | Output is already in `app/public/openings/`; keeping it only helps re-running with more games | Left in place (gitignored) | no |
| Q8 | Q | Do you want the strand order of the Course map to follow the default route (a mid-level player tests out of the first 30 nodes) or stay grouped by strand as now? | Both are in the data; the map is grouped by strand with a "recommended next" box | Grouped by strand | no |
| G8 | G | Strong-player review of the **positional** items: the 133 engine-checked quiet-move items (accepted set within 30 cp, rule-of-thumb wording) and the working definitions in `docs/exercises-positional.md` section 5 (outposts, holes, backward pawns, hanging pairs, five named structures) | Chess usage varies; I simplified definitions so every claim is machine-checkable | Items marked `needs-human`; definitions as written | no |
| Q9 | Q | Cue policy for recognition items: keep "cue 3 = nothing in the prompt names the feature" (so recognition items are cue 1-2, and cue 3 is the which-statement-is-true and engine quiet-move items), or make cue 3 the majority? | The authoring guide forbids naming a theme in a cue-3 prompt; the positional bank is 366/167/223 at cue 1/2/3 | Keep the guide's rule | no |
| G9 | G | Skim `tools/validate.py` and `tools/structure.py` changes (new claim types, locked tablebase cache) and the structure-claims section of `docs/content-schema.md` | The validator is the project's safety net and was changed by an agent; it has a self-test (102 good claims accepted, 51 planted defects rejected) | In use | no |
| Q10 | Q | Identity study: after I build the three comparable treatments (warm editorial, darker tournament, restrained club), which do you prefer? Also the product name and wordmark (Q4) | The doctrine asks for a choice between coherent alternatives, and a wordmark needs a name | I proceed with the warm editorial treatment and the working title "Chess School" | no |
| G10 | G | Turn on GitHub Pages for the repository: Settings, Pages, Source = GitHub Actions (the workflow is `.github/workflows/pages.yml`, currently manual-only: after enabling Pages, run it from the Actions tab, or tell me and I will re-enable deploy-on-push) | Publishing the site is your call; the workflow only deploys after you enable it | Not published | no |
| G11 | G | Recruit about 5 people for the first usability round after the identity study (doctrine section 15): a mix of people who have never used a chess site and people who play online, plus one keyboard or screen-reader user | I cannot recruit; automated and expert checks are only substitutes | Heuristic review and automated checks, labelled as such | no |
| G5 | G | Maia-2 model weights licence check (needs a human read of the repository's LICENSE/weights terms) | Humanlike bots and rating-conditioned priors | Not used | no |

| Q11 | Q | Optional sign-in to keep progress across devices: which route? (A) none for now, use the export/import file (built); (B) the learner's own cloud storage (Google Drive / Dropbox / a folder) with their own login; (C) a small hosted backend with email magic-link or passkey sign-in; (D) self-hosted. Any of B-D needs an outside service, so it is your call and your money/privacy decision | The product works with no account (progress saves in the browser on first visit, nothing to set up). Sign-in would only add sync and recovery if the browser data is cleared. C is the simplest for learners; it means running or renting a server and storing their progress | A: nothing hosted. Export/import stays the only way to move progress | no |

| Q12 | Q | Course families (`docs/course-families.md`): is the order right (famous games, opening deep dives, history and meta, playstyles, advanced club courses), and may I start the famous-games pilot with about 8 games? | You asked for these; the plan builds them on the core curriculum without overlap | Proceed in that order, pilot first | no |
| Q13 | Q | Duplicate lessons found by `tools/check_overlap.py`: L-END-MATE-1 / L-END-MATEKQ-1, L-FND-COUNT-1 / L-SAF-COUNT-1, L-FND-THREAT-1 / L-LOOP-V1-1. Which of each pair is the keeper? | They teach the same skill at the same depth. Merging needs a read of both | Keep the earlier FND/END-MATE lesson in each pair and retarget the later one to a deeper depth, after you or I compare them | no |
| Q14 | Q | Playstyle course: are you happy that every claim about a named player must come from a stated game sample (numbers), with no opinions like "strong at endgames" unless measured? | It keeps the school's honesty rule. It makes the course data-heavy and a bit drier | Measured claims only | no |
| G12 | G | Open Library or purchased ebooks: if you want in-copyright books used as coverage checklists (topic lists only, no text), name the titles or provide them. The five new public-domain Gutenberg books are already registered | Rights rules in `library/REGISTRY.md` | Public-domain sources only | no |
| G13 | G | Reddit is refused by all my browsing tools. If you want Reddit-sourced misconceptions, paste threads into `docs/misconceptions-by-level.md` or tell me which to read via another route | The tool policy, not your setup | Not used | no |

| G14 | G | Install `server/feedback.php` on your website, set `endpoint` in `feedback-config.json`, and make one test submission (steps in `docs/feedback.md`). Check the `feedback-inbox` folder is not publicly downloadable | I cannot reach your host, and a public form needs your decision about abuse protection and retention | No endpoint: reviewers download a file and send it to you | no |

| G15 | G | Name clearance: do a trademark search (USPTO TSDR and your country's register, education and games classes) or ask a lawyer about "Scholarmate", because a research-community site of that name has held scholarmate.com and .net since 2006; pick and buy a domain (not .com, .net or .org: taken) if you want one; have a Latin reader check any Latin motto you may want later. See `docs/name-decision.md` | I can search the web and registries but cannot clear a trademark or buy anything | Proceed with the name for the beta on your own site | no |

| Q15 | Q | Sources library (`docs/library-plan.md`): may the app ship the full public-domain and openly licensed book texts inside itself (about 5 MB for ten books; works offline in the exe), with large datasets only linked? And do you want to name any specific books or courses to be listed as ideas-only sources? | Shipping makes the shelf work offline and lets people read the originals; it only ever covers rights-clear texts | Ship rights-clear texts, link datasets | no |

## Answered / done
- **All remaining open items (29 Oct 2026): Andrew approved my recommendations in one go.** Q3 licence: CC BY-NC-SA 4.0 for lessons and exercises, GPL-3.0-or-later for code, trademark rule for the name and emblem, contributor agreement before outside contributions (`LICENSES.md`, `FREE-FOREVER.md`; not yet checked by a lawyer). Q13: keep L-FND-THREAT-1, deepen L-LOOP-V1-1 (to do in the review wave). Q4, Q5, Q10, Q8 (radial map), Q9 (keep), Q11 (A: export/import), Q12 (order approved), Q14 (measured claims only), Q15 (ship texts, 3 MB cap), Q17 (all Analysis features), Q18 (as is), Q19 (unsigned portable exe), Q7 (import yes). Q6 changed to YES: over-the-board master statistics from top tournaments. G1, G6, G8 skipped; G2 answered; G4, G12, G13 none; G5 not used; G9 skipped; G10 moot (Vercel); G14 when ready; G15 before wide promotion. G16: all four refused books approved by hand by Andrew and stored.
- **G7 (delete about 3 GB of openings working data): NOT done.** My delete command was blocked by the tool's safety check; Andrew can delete `library/data/openings-work/full` and `raw` himself, or allow it.
- **Q1/Q2 (29 Oct 2026):** Andrew's level is unmeasured: beats new players comfortably, expects to struggle at a club. Lichess username: **Sugaku**; no Chess.com account. Used only for testing (game import, baseline), not for development.
- **G3/G11 (29 Oct 2026):** no named strong-player reviewer; the plan is to share with friends and post it online at a better state, and collect beta feedback through his website. G11 was answered earlier.
- **Q16 (29 Oct 2026):** the old URL stays up and redirects.
- **G17 (29 Oct 2026):** Collegiate shares the friendly palette in light and dark (done).
- **Q3 (29 Oct 2026, to be settled later):** intent stated: always credited, free for anyone to use, host or modify, never usable in a product for sale, Andrew keeps control only to keep it free and public forever. See the licensing note in the 29 October reply and `NOTICE`.
*(none yet)*

## Decisions I made autonomously (so you can veto them)
Logged in `DECISIONS-LOG.md` as I go; veto any by telling me.

## Added 29 October 2026 (evening)
| ID | Type | Question or gate | Why it matters | Default if you do not answer |
|---|---|---|---|---|
| G16 | G | Hand-check four texts the rights script refused: Capablanca *Chess Fundamentals* (the Gutenberg file carries a 1949 notice; the 1921 body should be public domain), Young *Chess Generalship* (contains an "all rights reserved" line), Fishburne *Checkmates for Three Pieces* and *for Four Pieces* (no year found). Open each on Gutenberg, read its notice, and tell me which may be stored | The fetch script is deliberately strict | They stay out of the library |
| Q16 | Q | Do you want the older URL `andrewvalentine.net/learnchessfree` retired or redirected to `/scholarmate`? Two copies exist | Two URLs for one app confuse testers and split feedback | I leave both |
| Q17 | Q | Analysis page: the missing features are a board editor with a piece palette, tablebase lookup (needs a call to an outside service), and comments on moves. Which do you want, and is the outside service acceptable for tablebases? | Local-first rule versus completeness | Board editor first, no outside calls |
| Q18 | Q | The credit reads "Created by Andrew Valentine". Do you also want a link from it (your site), an "About" page, and a line on the printable certificate? | Visibility of the credit | Masthead, footer, NOTICE only |
| Q19 | Q | The exe tray and file icon are the shield. Do you want a signed installer later (certificate costs money) or keep the portable exe with the SmartScreen note? | Windows warns on unsigned programs | Portable exe, no signing |
| G17 | G | Look at the Collegiate look in light and dark after the coral accent change and say whether crimson (light) should also match the default red | Colour consistency | Unchanged |

## Added 29 October 2026 (end of the long stretch)
| ID | Type | Question or gate | Why it matters | Default if you do not answer |
|---|---|---|---|---|
| G18 | G | Have a lawyer (or a trusted adviser) look at `LICENSES.md`, `FREE-FOREVER.md` and `NOTICE` before you post the project widely | The non-commercial lesson licence, GPL code and name rule are my proposal, not legal advice | Stay as drafted |
| G19 | G | Ask GitHub support to purge the three withdrawn books (Lasker's 1947 Manual, Edge scan, Murray scan) from the repo history, if the repo's public history matters to you | They were committed once before the rights check removed them; we never rewrite history | Leave as is |
| Q20 | Q | History and "meta" course (chess history, players, how ideas changed): who reviews the history claims? They cannot be machine-checked | Hard rule 1 needs a check or a named human reviewer | Not started |
| Q21 | Q | Opening deep dives: which openings first (suggest the Italian/Two Knights, Queen's Gambit, Sicilian Najdorf basics, French) and at what depth? | Each needs engine-checked claims and a clear scope | Not started |
| Q22 | Q | The Windows exe is rebuilt after each wave. Do you want me to stop committing the 16 MB binary (it is currently not tracked) and publish it only as a release you approve? | Publishing a download is an outward step | Not tracked, not published |

## Added 11 November 2026 (icons and pacing; answer when back, defaults apply)
| ID | Type | Question or gate | Why it matters | Default if you do not answer |
|---|---|---|---|---|
| G20 | G | Approve or redo the draft icons: En Passant, Good and Bad Bishops, Exchange Sacrifice, Perpetual Check, Battery, Hanging Pawns, Endgame candle (see `docs/icons/inventory.md`) | They replace weaker stand-ins | Stand-ins stay; the drafts are unused |
| Q23 | Q | Is the Checkmate icon (frightened king, spear) and Hidden danger (snake) too strong for Stage 2 learners? | Tone for the youngest | Kept as is |
| Q24 | Q | Stage 3 total is still about 10 h (parts only shorten sittings, D91). Which guided boards may move to Practice or review? | Real cut needs authoring judgement | Left as is; parts make each sitting 11-14 min |
| G21 | G | chess.com trial ends 15 Nov: cancel on 13 or 14 Nov; research agents need the browser signed in | Money and research | Research paused |
| Q25 | Q | Kasparov v Short 1993 famous game lesson was NOT written: the famous king-walk game is Short v Kasparov (PCA match, London 1993, ends in perpetual check after 36.Ne5), and two sources could not be reached (chessgames 403). A PGN from a second source would let a later run write it | Rule 1: no unverified claim | Skipped; retry when a second source is reachable |

## G22 — Opening series wave (12 Nov 2026): reviewer findings still open
17 new lessons (Caro-Kann 2-5, French 2-5, Scandinavian 2-4, London 2-4, Slav 2-4) shipped as bonus deep dives, all `needs-human`. Every item passes `tools/validate.py`; FENs/lines replayed and master counts checked by the reviewers. About 30 high-severity findings (mostly "chess accuracy" and teachability: confounded contrasts, incomplete accepted-move sets, loose wording) were raised and only partly fixed by the wave's fix pass. A later fix pass should re-read the journal at `subagents/workflows/wf_4fa0ab9e-5b5/journal.jsonl`. No input needed from Andrew; a strong player's sign-off (G3) is the gate.

## Q26 — Is the standalone Contrast lab worth keeping? (12 Nov 2026, Andrew doubts it)
Origin [V]: my own design call at the start (`03-product-design.md` M-C, `DECISIONS-LOG.md` A9, from the learning-science idea of minimal pairs and contrast cases). It was never put to Andrew as its own decision; it entered CLAUDE.md's goal line from that design. Evidence for its benefit: none; `03-product-design.md` says "Not established: that the cue ladder or contrast lab improves real chess strength". The one spike [V] showed 79% of broken-idea edits got a correct automatic reason, so about one in five edits gets no explanation. Beginners must already understand the idea to edit it usefully, which the lab does not teach.
Distinct parts: (a) the **contrast step inside lessons** (same position with one thing changed, answer revealed) is cheap, backed by what chess.com does in its Forks lesson [V] and costs the learner nothing; (b) the **standalone Lab page** needs the learner to design edits, which is the weak part.
Default (unless Andrew says otherwise): keep (a) everywhere; keep the Lab route but remove it from beginner-facing copy (product page, comparisons), leave it under More, and stop counting it as a headline feature. Remove the route if the simplicity pass (`docs/design-simplicity-pass.md`) needs the space.

## Q (13 Nov 2026): should an exercise that shows a position count as a board in the depth standard?
About 19 core lessons (stage checks L-SC-S2..S6, reflective skills such as SELF, PRA, GAME) have no board step, but their exercises (practice/item steps) show positions. Counting those would lift the core figure by about 5 points without new teaching, so I have NOT changed the measure.
Default if you do not answer: keep the strict measure; add a real board step only where a board helps the lesson, and leave reflective lessons as exceptions listed here.

## Gate: offline service worker in a real browser (13 Nov 2026)
Open `dist-offline/Scholarmate-offline/` with Start.bat in Chrome or Safari, wait a few seconds, then turn the network off and reload. If the school still loads, the service worker works. The built-in preview pane could not register it on any port but 5173, so I could not prove it. Default: nothing blocks on this; the app itself runs without the worker.
