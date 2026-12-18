# Aicyclopedia workbench

A task-first prototype for Aicyclopedia-owned workflows. The repository's Express server serves `workbench/index.html` at `/` and its assets and workflow pages at their relative paths. You can also serve this directory as a static website (for example, `python3 -m http.server 8000 --directory workbench`). No front-end build step is required.

- The homepage filters workflows by task, category, and synonyms.
- Saved tasks use this browser's localStorage. There is no account or cross-device sync.
- Ad Leak Finder is a browser-local, rules-based Google Ads Search terms CSV review. It does not upload data, connect to Google Ads, or change campaigns.
- PointsGPT, TaxGPT, Permit Help, Bill Dispute Helper, and Lead Follow-up Review are clearly marked as in development.

Merging this branch changes what the repository's Express app serves at its root. It does not change the current WordPress site or configure a domain. Publication and any future account, billing, live data integrations, and outcome tracking are separate work.
