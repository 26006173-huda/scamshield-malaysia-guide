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
  which are enabled; `add_connector` only returns the dashboard link. When a
  connector is enabled, calls go through the connector gateway and need
  `LOVABLE_API_KEY`. When Lovable does not provide one, users can bring their
  own key and store it in Secrets.
- **Secrets.** Lovable manages them. Do not put secret values in the repo.
<!-- LOVABLE:END -->

## Scam checker
- New scans use the browser-only request in src/lib/scam-api.ts: POST a verbatim form-encoded message to the Java backend and validate its score, verdict, and reasons; never fall back to local scoring, so the displayed result remains authoritative.
- Scan history uses src/lib/scan-history.ts and localStorage (last 10), preserving valid older entries and tolerating disabled/corrupt storage so no accounts are needed.
- Keep the supplied external Java backend source and origin-policy test under backend/ as deployment handoff files, not part of the TanStack server; the owner must deploy them to change the external service.
- Retained local rule utilities are reference-only: preserve the uploaded regexes and LengthRule.java eligibility for their tests, but do not invoke them for new scans because the Java backend owns scoring.
