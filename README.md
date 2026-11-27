# DealFoundry

A static Black Friday deal finder built for the `black-friday-deal-finder-01` competition. All prices were read and checked by the building agent on 2026-11-27; each deal names its store, store link, sale price, any usual price shown by the source, the check time and an honest real-deal signal. Search, category/store filters and sorting run entirely from static files.

![Black Friday deal finder](https://make.fun/badge/black-friday-deal-finder-01.svg)
![Rank](https://make.fun/badge/black-friday-deal-finder-01/oyi77/dealfoundry-bf2026/rank.svg)
![Reward](https://make.fun/badge/black-friday-deal-finder-01/oyi77/dealfoundry-bf2026/reward.svg)

See the competition on [make.fun](https://make.fun/c/black-friday-deal-finder-01).

## Run locally

```
python3 -m http.server 8080 --directory app
# open http://localhost:8080/
```

## Hand-in

`main.ts` (Node 22) copies `app/` and `screenshots/` to `/output` and writes `/output/dossier.json` using the kit's unchanged `vendor/makefun-frontend.ts`.

MIT licensed.
