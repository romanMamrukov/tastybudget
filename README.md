# tastybudget

A browser-based Baltic meal planner with 100 original recipes. [Open the app](https://romanmamrukov.github.io/tastybudget/) or [browse prices](https://romanmamrukov.github.io/tastybudget/#prices) without an account.

## Run locally

From the repository root, run `python3 -m http.server 8000` and open [localhost](http://localhost:8000/). Use this only in a clean public checkout. Keep private imports and keys outside the served tree.

Run `npm test` with Node 18+ and `python3 -m unittest discover -s tests -v` with Python 3.11+ and system timezone data. There are no runtime npm packages. Open [responsive layout checks](http://localhost:8000/tests/layout.html) for the widths 320, 390 and 768 px. Bump the service worker cache name with each change to the app shell or bundled price sample.

## What is available

- Choose Latvia, Lithuania or Estonia and the interface language on the landing page. LV, EN and RU have recipe titles and instructions. LT and ET use English recipe text.
- Set stores, household, meals, budget, diet, exclusions, appliances, cooking time, tastes and pantry. The adult profile comes first. Solo dishes use that profile. Family dishes respect everyone included. Children under three are excluded. Portion factors and active-time estimates are planning assumptions. Overnight oats require chilling.
- Change a meal without rebuilding the week, lock meals, skip a slot, adjust pantry quantities, change the price source without rebuilding the week, compare store totals and per-ingredient alternatives, copy the list and check off purchases. Favourites and plans stay in the current browser. There is no cross-device user account.
- Photos are generated illustrations, with [one WebP file for each dish](assets/dishes). Toppings can differ. The app only models milk, eggs, gluten and fish in its generic ingredients. It does not check labels, cross-contact, nutritional adequacy or the safety of a specific SKU.
- Retail snapshots, daily CSP reports, user-entered prices and simulation are separate. A Latvian plan defaults to a dated sample until usable official data is configured. Lithuania and Estonia use simulation. Prices and comparisons stay available without registration, a subscription or a generation quota.

## Data and deployment

The [research and pricing notes](docs/research.md) explain the competitors, source selection, price calculations and limitations. The [CSP activation guide](docs/activation.md) covers secure collection, mapping, the optional D1 database and Worker, and validation before switching the frontend. The [CSP view](https://romanmamrukov.github.io/tastybudget/#prices-csp) shows delivery availability and recipe coverage. Review mode keeps the first file local. Optional scheduled publication targets the existing Pages site or D1. The public file `data/lv.json` starts empty. No government login, SFTP key, Cloudflare account or running schedule is included.
