<!-- LOVABLE:BEGIN -->
> [!IMPORTANT]
> This project is connected to [Lovable](https://lovable.dev). Avoid rewriting
> published git history — force pushing, or rebasing/amending/squashing commits
> that are already pushed — as it rewrites history on Lovable's side and the
> user will likely lose their project history.
>
> Commits you push to the connected branch sync back to Lovable and show up in
> the editor, so keep the branch in a working state.

## What Lovable manages

Rules outside this block are the project's own. Change the pieces below in
Lovable, not by hand. With the [Lovable MCP](https://mcp.lovable.dev)
connected, `send_message` asks Lovable to do it; otherwise ask the user to
use the editor.

- **Database.** Do not add or edit `supabase/migrations/` or `drizzle/`.
  Ask Lovable to change the schema.
- **Generated files.** Do not edit a file whose header says it is automatically
  generated.
- **AI gateway.** Keep model calls on Lovable's gateway, and keep
  `LOVABLE_API_KEY` out of browser code.
- **Connectors.** Lovable provides native connectors. `list_connectors` shows
  which are enabled; `get_connector_setup_url` only returns the dashboard link. When a
  connector is enabled, calls go through the connector gateway and need
  `LOVABLE_API_KEY`. When Lovable does not provide one, users can bring their
  own key and store it in Secrets.
- **Secrets.** Lovable manages them. Do not put secret values in the repo.
<!-- LOVABLE:END -->

## Project rules

- The workflow catalogue and task search live in `src/lib/workflows.ts`; pages read from it rather than hard-coding workflow copy. Why: one source keeps statuses honest everywhere.
- Workflow logic is pure TypeScript in `src/lib/` (e.g. `ad-leak.ts`) with tests in `src/test/`; routes only render. Why: rules stay testable without a browser.
- Every product is in development and is served by `workflows.$slug.tsx`, which renders the job, example, inputs, outputs and steps from the catalogue. Why: one page shape keeps products comparable and statuses honest.
- Hands-on previews are components in `src/components/previews/`, registered by slug in its `index.tsx` and mounted by `workflows.$slug.tsx`; their logic is pure TypeScript in `src/lib/previews/` with tests. They use fixed rules and templates (no AI, no network) and keep input in React state only. Why: previews must be usable without a backend and must not store or send what visitors type.
- The Ad Leak Finder CSV tool stays unrouted in `src/components/ad-leak-finder-tool.tsx` with its logic and tests. Why: the owner has not asked for it to be public.
- Visitor data stays in the browser (Workspace in localStorage via `src/lib/workspace-store.ts`, preview input in memory); there is no backend. Why: the product promises nothing is uploaded.
- Colors come from the semantic tokens in `src/styles.css` (`primary` is the single blue accent); no extra accent hues. Why: the owner rejected the mixed navy/coral palette.
- Unmatched legacy page paths redirect permanently to `/` through `src/routes/$.tsx`; declared routes, robots, static assets and framework endpoints stay outside that fallback. Why: the owner chose homepage redirects for the old directory/news site migration.
