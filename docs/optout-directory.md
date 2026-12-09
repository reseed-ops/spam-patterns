# Opt-out directory: data and review workflow

`/opt-out` is generated from one dataset, `data/optout-directory.json`. The
directory table, its filters, the email generator and the AI prompt
generator all read it; nothing on the page lists an organization any other
way. `src/optout-data.ts` validates the file when the server starts (a bad
edit stops startup) and `test/optout-data.test.ts` runs the same checks in CI.

## Schema (version 1)

Top level: `schema_version`, `dataset_version` (`YYYY.MM.DD`), `updated`,
`publisher`, `scope`, `categories`, `entries`, `resources` (the "Stop it
coming back" list), `official_links` (FTC, FCC, IdentityTheft.gov) and
`research_backlog`.

Each entry:

| Field | Meaning |
|---|---|
| `id` | Stable kebab-case ID. Never reuse or rename: visitors' saved progress is keyed by it. |
| `name`, `aliases`, `covered_brands` | Display name and other names the search box matches. |
| `category`, `jurisdictions` | One category ID; `GLOBAL`, `US` and/or `US-CA` (California residents only). |
| `methods` | `web-form`, `email`, `phone`, `mail`, `portal`, `account-settings`, `in-product`. `email` and `phone` must match the fields below. |
| `official_url`, `official_url_label`, `more_links` | https only, no credentials, ports or IP hosts. |
| `email`, `email_source` | An organization's published address and where it was read. Never a personal mailbox. |
| `request_types` | `suppression`, `deletion`, `sale-sharing`, `access`, `de-indexing`, `advertising-opt-out`, `marketing-opt-out`, `credit-freeze`, `settings`, `account-deletion`. The email generator offers only the first four (plus follow-up) and only for people-search and broker entries. |
| `verification`, `eligibility`, `processing_note`, `irreversible`, `summary`, `caveats` | English display text, translated through `src/i18n/` (keyed by the English). |
| `fee` | `{kind: free|paid|unknown, amount, currency}`. Unknown means the source does not say. |
| `account_required`, `processing_time_days` | `null` unless the source states it. |
| `verification_status` | See below. |
| `last_verified` / `last_checked` | When the facts were last confirmed / when the link was last fetched. |
| `source_urls`, `review_notes` | Evidence. Review notes are for maintainers and are not shown. |

Unknown is `null`. Do not guess an address, a fee, a verification step or a
processing time.

## Verification statuses

- **verified**: the official page itself confirms the destination and the instructions.
- **source-confirmed**: an authoritative outside source confirms it (FTC, CPPA registry, a state agency).
- **restricted**: the site blocks automated checks (403, CAPTCHA, bot wall). Not the same as broken; check it by hand in a normal browser.
- **needs-review**: the link works but a claim could not be re-confirmed.
- **discontinued**: the service or route is confirmed gone. Move it to `research_backlog`.
- **pending-review**: not researched. Belongs in `research_backlog`, never in `entries`.

A 200 response is not proof. Read the page and confirm the specific claim.

## Review workflow

1. At least every three months, and whenever a visitor reports a problem on
   GitHub, re-check every entry whose `last_checked` is oldest first.
2. Fetch the page; if blocked, open it in a normal browser. Never bypass a
   CAPTCHA or sign-in.
3. Confirm each fact shown (summary, email, fee, verification, processing).
   Update `last_checked` always and `last_verified` only when the facts were
   confirmed; adjust `verification_status`; record what you saw in
   `review_notes`.
4. Changed English text needs Spanish and Vietnamese entries in
   `src/i18n/optout.ts` (the i18n tests fail otherwise).
5. Bump `dataset_version` and `updated`, add a line to "Recent changes" in
   `src/optout-page.ts`, run `npm test`.
6. To add an organization from the backlog: research it to this standard,
   then move it from `research_backlog` to `entries`.
