# Bugs

The real cause of each bug, once it is found, so the next session reads it before guessing.

Newest first. One entry per bug, in this shape:

```
## YYYY-MM-DD · Area
- **Symptom:** what someone saw.
- **Real cause:** why it happened.
- **Fix:** what changed, with the PR number (or commit if there was no PR).
```

This repo is public: no secrets, tokens, home network details or personal data in here.

---

## 2026-12-28 · Prediction: injuries and playoff projections
- **Symptom:** The season review found that players ruled out in `injury_adjustments.json` still scored in some engines (the market engine kept IR players at full value), and the Dec 16, 22 and 23 editions had NaN for the projected weekly best-ball mean and SD (`bb`, `wksd` in `agg.json`), so the Dec 16 brief quoted a different number as its "projected week".
- **Real cause:** Only `src_blend_build.py` and `src_prod_build.py` read `injury_adjustments.json`; the sleeper_kfix, espn and market projections went into `sim4.py` untouched. Separately, `sim4.py` averaged `bb_avg` and `wk_sd` over the simulated weeks up to 14 only, an empty list once Weeks 1-14 were all locked.
- **Fix:** `sim4.py` zeroes `weeks_out` for every engine (idempotent for blend and production; soft multipliers stay in blend_inj) and, in the playoffs, averages the remaining playoff weeks. `run_engine.sh` now stops on a failed simulation (`set -euo pipefail`). (PR number added after it opens)

## 2026-12-22 · Prediction: playoff weeks and gateway token
- **Symptom:** The Week 16 run stopped twice. The gateway wrapper refused the upload token, and `fetch_data.py` crashed on a missing `m26_w15.json`.
- **Real cause:** The gateway now issues `gwup1.<expiry>.<id>.<sig>` tokens; `gateway_files.py` only accepted 64-hex ones. Separately, the MCP snapshot (and the direct-API path) only hold matchups for Weeks 1–14, and `sim4.py` always simulated the Week 15 playoff games, even after they were played, so finished playoff results were never locked.
- **Fix:** The wrapper accepts both token shapes (host and filename guards unchanged). Played playoff weeks come from `sleeper-draft__get_matchups` as `m26_wN.json`; `fetch_data.py` checks for them, `sim4.py` locks played playoff games to their real scores and keeps records and PF to Weeks 1–14, and `src_agg.py` caps the record at 14 games. Runbook step 1 updated. (#15)

## 2026-11-28 · Repo: tracked Wrangler cache file
- **Symptom:** `worker/.wrangler/cache/wrangler-account.json` was a tracked file in this public repo. It held the Cloudflare account id and the account name, and the account name contains an email address.
- **Real cause:** Wrangler wrote the file during a local run and it was committed with the Worker (7c7c7e9). `.wrangler/` in `.gitignore` keeps new files out but does not untrack one already committed.
- **Fix:** Removed from tracking. Nothing read it: the deploy takes `CLOUDFLARE_ACCOUNT_ID` from the workflow. The old commit still shows the file; clearing that would mean rewriting history. (#13)

## 2026-10-28 · Standings
- **Symptom:** From the Thursday game until Sunday's games were final, the standings showed the manager who was behind as already having lost that week.
- **Real cause:** Any week with points was counted as a played game, so the nightly refresh locked in an in-progress matchup as decided.
- **Fix:** Weeks count only up to Sleeper's `league.settings.last_scored_leg`; the live week stays on the remaining schedule until then. Test in `worker/test/weeks.test.mjs`. (#8)

## 2026-10-02 · Page: Weekly Brief tab
- **Symptom:** The Weekly Brief tab, and season buttons added later, did nothing when `/data` failed to load.
- **Real cause:** The season tab click handlers were attached only after the `/data` fetch succeeded, and only to the buttons that existed then.
- **Fix:** One delegated click listener on `#seasonTabs`, set up before the fetch. (#6, commit 082ecee)

## 2026-10-02 · Worker: Weekly Brief
- **Symptom:** The Weekly Brief tab showed a 502 error.
- **Real cause:** `prediction/runs/index.json` did not exist on `main` yet, and the Worker treated that 404 as a failure.
- **Fix:** A missing index now means "no brief yet". Test in `worker/test/tabs.test.mjs`. (#6, commit 5c85012)

## 2026-09-23 · Prediction: run folder date
- **Symptom:** A same-day cloud run could overwrite the Week 3 edition.
- **Real cause:** The run folder was named by UTC date, so the Tuesday-evening Week 3 edition landed under Wednesday's date, the same folder a later cloud run that day would write into.
- **Fix:** Editions are filed under the Pacific date. (#1, commit a89d34c)

## 2026-09-04 · Worker: KV writes
- **Symptom:** The cron was on track to use up the Cloudflare KV free tier (1,000 writes a day) on quiet days.
- **Real cause:** Every refresh rewrote each season, the snapshot and the `lastRefresh` stamp, even when nothing had changed. Also, if ESPN could not be reached the cron assumed a game day and ran every 5 minutes.
- **Fix:** Write a key only when its JSON changed; stamp `lastRefresh` only for manual presses; fall back to hourly when ESPN fails. (commit 3d283e8, no PR)

## 2026-09-03 · Career table
- **Symptom:** Two different managers who held the same seat in different seasons showed as one person in the career table.
- **Real cause:** `CAREER_ALIAS` in `worker/src/compute.cjs` merged the seat's old owner into the new one.
- **Fix:** Alias removed; career stats are per person. (commit a360b58, no PR)
