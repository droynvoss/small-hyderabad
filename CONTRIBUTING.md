# Contributing to Small Hyderabad

[Back to README](README.md) · [Sources and credits](CREDITS.md) · [License](LICENSE)

1. [Report a map issue](#report-a-map-issue)
2. [Run locally](README.md#run-locally)
3. [Submit a change](#submit-a-change)

## Report a map issue

Search [existing issues](https://github.com/droynvoss/small-hyderabad/issues) first. If the issue is new, [open a report](https://github.com/droynvoss/small-hyderabad/issues/new/choose) with the place name, a **Share** link from the map and what needs fixing. A screenshot or a public reference helps, especially for entrances and signs.

For a movement issue, include the route or flight number, date and Hyderabad time. For a visual glitch, include your device and browser.

## Submit a change

- Keep each pull request focused. Explain what changed and include before-and-after views for visual edits.
- Check both street and neighbourhood views. Look for duplicate labels, blocked entrances, overlapping buildings and vehicles appearing before roads.
- Credit new assets in [CREDITS.md](CREDITS.md) with the creator, source, license and any edits. Only use work you have permission to share.
- Keep credentials, local settings and private data out of reports, screenshots and commits.

If your landmark is listed in `scripts/landmark-previews.mjs`, run `node scripts/landmark-previews.mjs` to refresh its zoomed-out model.

Run `npm test` and `npm run build` for code changes. For map edits, also run `npm run check:clearance` and `npm run test:map`. The browser checks need the dev server running and Chrome, Chromium or Edge installed.

[Back to top](#contributing-to-small-hyderabad)
