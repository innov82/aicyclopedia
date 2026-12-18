# Aicyclopedia app

The canonical repository is `innov82/aicyclopedia`. This folder was copied from a Lovable project, but there is no automatic Git sync between the Lovable editor and this repository. Keep changes reviewed and reconciled before deployment.

- The workflow catalogue and task search live in `src/lib/workflows.ts`; pages read from it rather than hard-coding workflow copy.
- Workflow logic is pure TypeScript in `src/lib/` with tests in `src/test/`; routes render that logic.
- A working workflow gets its own static route file (`workflows.<slug>.tsx`); `workflows.$slug.tsx` serves products still in development.
- Visitor data stays in the browser (localStorage and files read in memory). Do not add external transmission without changing the UI and privacy disclosures.
- Never put secrets in the repository or browser bundle.
