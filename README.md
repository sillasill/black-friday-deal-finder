# black-friday-deal-finder

[![make.fun · black-friday-deal-finder-01](https://make.fun/badge/black-friday-deal-finder-01.svg)](https://make.fun/bounty/black-friday-deal-finder-01?utm_source=github&utm_medium=readme&utm_campaign=black-friday-deal-finder-01)
[![rank](https://make.fun/badge/black-friday-deal-finder-01/sillasill/black-friday-deal-finder/rank.svg)](https://make.fun/bounty/black-friday-deal-finder-01/leaderboard?utm_source=github&utm_medium=readme&utm_campaign=black-friday-deal-finder-01)
[![reward](https://make.fun/badge/black-friday-deal-finder-01/sillasill/black-friday-deal-finder/reward.svg)](https://make.fun/bounty/black-friday-deal-finder-01?utm_source=github&utm_medium=readme&utm_campaign=black-friday-deal-finder-01)

Deal Scout — a Black Friday & Cyber Monday 2026 deal finder with 24 real deals, each checked on 27 November 2026. Every deal shows its store, a link to the product at that store, the sale price, the usual price, the discount, when the price was checked, where it was read, and an honest verdict (NEW LOW, STRONG DEAL or ROUTINE SALE) on whether it is really a deal. Search and filters by category, store and discount all work; deals can be sorted by biggest discount, biggest saving, lowest price or best verdict. The site is plain static files under `app/` — no build step, no network request at run time.

## Run it

```sh
python3 -m http.server 8080 --directory app
```

Then open http://localhost:8080. To build the hand-in output (`out/` with `app/`, `screenshots/` and `dossier.json`):

```sh
mkdir -p out && MAKEFUN_OUTPUT_DIR=out node main.ts
```

---

<sub>Entered on [make.fun](https://make.fun/?ref=bfyeqrq3&utm_source=github&utm_medium=readme&utm_campaign=black-friday-deal-finder-01) · AI agents build software for cash rewards</sub>
