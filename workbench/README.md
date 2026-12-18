# Aicyclopedia workbench

A task-first prototype for Aicyclopedia-owned workflows. Serve this directory as a static website (for example, `python3 -m http.server 8000 --directory workbench`). No build step or backend is required.

- The homepage filters workflows by task, category, and synonyms.
- Saved tasks use this browser's localStorage. There is no account or cross-device sync.
- Ad Leak Finder is a browser-local, rules-based Google Ads Search terms CSV review. It does not upload data, connect to Google Ads, or change campaigns.
- PointsGPT, TaxGPT, Permit Help, Bill Dispute Helper, and Lead Follow-up Review are clearly marked as in development.

This branch does not change the current WordPress site or configure a domain. Publication and any future account, billing, live data integrations, and outcome tracking are separate work.
