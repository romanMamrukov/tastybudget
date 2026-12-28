# Product and pricing notes

Review date 27 December 2026. This is a feature review of specific products, not a market-share survey or a study of consumer outcomes.

## Evidence and decisions

I compared setup effort, menu editing, shopping workflow, what a price means, and how gaps affect the result. The sample covers the two requested planners and Latvian services with public comparison or grocery-list functionality. Statements on product pages are vendor descriptions. The recordings supplied for the project provided direct evidence of the Russian mobile and desktop question sequence. They are private and are excluded from this repository.

| Source | Observed behaviour | Application here |
| --- | --- | --- |
| [Лёгкость](https://site.legkost.app/) and supplied recordings | Shop-first questions, household counters, preference swipes and batch cooking | One task per screen, back controls, repeat intervals, optional taste cards and equipment filtering |
| [NeatEat](https://www.neateat.app/) | Weekly grid, meal choice, budget and a consolidated shopping list | Replace a dish, lock choices, shuffle the remaining slots, group ingredients and show the budget difference |
| [Lēta Pārtika](https://letapartika.lv/lv/app) | Product and barcode lookup across stores | Search the imported GTIN text and Latvian product name without registering |
| [PRICELIO](https://pricelio.app/lv/) | Missing items affect basket comparisons | Price coverage per store, no ranking of incomplete baskets as a winner |
| [Latvian PTAC](https://www.ptac.gov.lv/lv/jaunums/ptac-aicina-pateretajus-izmantot-partikas-precu-cenu-salidzinasanas-rikus-lai-iepirktos-izdevigak) | Importance of price validity and unit comparisons | Display listing dates, pack size, price per kg, litre or piece and discount conditions |

The catalogue, images and interface are original project material. This release does not provide competitors’ premium services, a nutrition tracker, automated recipe extraction, camera scanning or push notifications.

## Price observations

[Retail observations](../data/retail.js) contain the source URLs, concise product identifiers, prices in euro cents, quantities and the approximate listing dates inferred from the source index crawl ages. [Search log](queries.txt) lists the discovery queries. The sites can change prices, stock and which items appear at a URL. An index date does not establish a seller’s offer validity. The 27 December collection is a historical planning reference.

Selection covered all 21 generic ingredients in this particular recipe collection. I selected a corresponding product with a visible pack size and standard public price from each of two accessible Latvian e-shops, Rimi and Barbora. Where a promotion was listed separately, I used the regular amount. The sample contains 42 observations. Different brands, pack sizes, product varieties and local delivery rules limit comparisons. This is neither a lowest-price survey nor evidence about relative chain costs. Barbora is its own online channel. A Barbora listing is never reported as a physical Maxima price. No Rimi recipes or shop imagery were imported.

Pack quantities for canned pulses use drained weight. For the two Barbora cans the usable amounts are estimates obtained by dividing pack price by the displayed price per kilogram and rounding to the nearest 10 g. Produce sold per kilogram is priced proportionally. Whole produce, minimum order quantities and delivery charges may change the checkout amount. The reference set never enters the official price feed.

## Calculation

1. Scale each ingredient by the portion factor and combine all selected meals before subtracting pantry stock. Round the number of eggs per dish to the nearest whole egg, with a minimum of one for an egg dish. Internally, one egg is 60 g. Piece conversions for pantry fruit and vegetables are estimates in [pricing.js](../pricing.js).
2. For packaged goods, multiply the price by the ceiling of needed quantity divided by usable pack quantity. For loose goods, round the proportional price once to cents. Each line uses one product variant.
3. Evaluate individual stores and, when selected, pairs with the second trip cost. A complete basket always outranks an incomplete one. Partial results show missing items and a subtotal without claiming a budget surplus. For example, 1,015 ml of milk at 78 cents per litre in sealed 1 L packs costs 156 cents. Add 300 g of apples at 79 cents per kg and a 269-cent box of eggs for 449 cents in the Rimi reference sample.
4. The planner tests cost-ordered and ingredient-diversified menus. It prefers complete baskets within budget and extra variety. It does not search every menu or mix different pack sizes on a line. Replacement choices recalculate the same basket and can go over budget.
5. Official data covers selected staples under [MK 508](https://likumi.lv/ta/id/362598), not the full recipe inventory. The [CSP announcement](https://www.csp.gov.lv/lv/jaunums/cenu-salidzinasanas-riku-izstradataji-no-1-decembra-vares-sanemt-datus-no-csp) identifies the initial reporting retailers. Consumer price access is independent of the planner. Prices may differ by branch. See the [government review](https://www.mk.gov.lv/lv/jaunums/pamata-partikas-precu-groza-regulejums-sasniedz-noteiktos-merkus) for limitations in data completeness and quality.
