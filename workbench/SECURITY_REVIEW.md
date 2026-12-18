# Launch review

This workbench is a preview in the GitHub repository. It is not yet the live WordPress site.

- No analytics, ad pixels, third-party embeds, remote font requests, account creation, checkout, or server-side collection of task descriptions is implemented in the workbench.
- Saved tasks use browser localStorage after the visitor chooses Save. The Ad Leak Finder CSV stays in the browser.
- The search field and file chooser do not submit their contents to a server. No consent checkbox is needed for a form submission that does not occur. Add clear consent and updated policy language before adding any server-side intake.
- This code does not set nonessential cookies. A cookie banner would be misleading now; review hosting cookies and applicable law again before public launch or adding analytics.
- Header, search, cards, modal, saved-task controls, and analyzer are keyboard operable. Decorative symbols have text equivalents or are hidden from assistive technology. Contrast and focus styles were reviewed in source, but browser and assistive-technology QA are still required.
- No stock photography or externally licensed images are used. No testimonials, outcome statistics, live award-inventory claims, tax-filing claims, or paid-product claims are made.
- Privacy, terms, cookies, refunds, and accessibility pages describe the prototype. They need final review when a hosting provider, contact mailbox, billing, or integrations are chosen.
- The planned contact mailbox is daniel@aicyclopedia.com and is not active yet. Do not present it as a working support channel until configured.
- The public repository previously contained a development environment file with real-looking API and Supabase credentials. It has been removed from the current branch and ignored, but Git history retains it. Rotate the affected credentials before trusting this repository or deploying an API.
- The separate live WordPress site has unrelated gambling copy visible on its homepage. Clean and audit that site before pointing traffic at a new experience or migrating the domain.

This checklist is an implementation review, not a legal opinion or a claim of complete accessibility or compliance.
