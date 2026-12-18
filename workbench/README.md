# Aicyclopedia workbench

A task-first prototype for Aicyclopedia-owned workflows. The repository's dependency-free Node server serves `workbench/index.html` at `/` and the other pages at their relative paths. Run `npm start` (or `node app.js`). `npm run build` checks JavaScript syntax; there is no front-end compilation or package dependency.

- The homepage filters workflows by task, category, and synonyms.
- Saved tasks use this browser's localStorage. There is no account or cross-device sync.
- Ad Leak Finder is a browser-local, rules-based Google Ads Search terms CSV review. It does not upload data, connect to Google Ads, or change campaigns.
- PointsGPT, TaxGPT, Permit Help, Bill Dispute Helper, and Lead Follow-up Review are clearly marked as in development.
- Site information pages describe the current preview. The planned support mailbox is not active yet.

Merging this code changes what the repository's server serves at its root. It does not change the separate WordPress site or configure a domain. Publication, payments, live integrations, and outcome tracking are separate work.
