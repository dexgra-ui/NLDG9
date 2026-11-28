# My Journey: Unified Account + Personal Study Guide

**Status:** Draft architecture and preview implementation. Not approved for merging.

## Product intent

My Journey should feel like a personal study guide, not an administrative dashboard, streak tracker, or list of disconnected features. The first visible path is:

1. **Continue the Word** — return to an ongoing lesson, saved reading, or study focus.
2. **Reflect and question** — remember what Scripture revealed and what needs further exploration.
3. **Respond and pray** — turn understanding into action, prayer, and meaningful spiritual growth.
4. **Return and review** — access notes, highlights, favorites, lesson reflections, and progress in the same account across devices.

No spiritual scores, competitive badges, or required public sharing. Sign-in remains optional. Use an accessible, calm interface with simple prompts and concise, readable Scripture links.

## Shared account foundation (implemented in this preview)

- `public.journey_account_records` stores **one record per user, category and stable ID**, not one replaceable account-wide blob.
- Owner-scoped RLS for read/create/update/delete; browser uses the existing Supabase publishable key only.
- A secure, fail-closed client reads account records, supports version-checked writes, and avoids silently resolving stale cross-device conflicts by last-writer-wins.
- A new My Journey guide header shows continuation, reflection, prayer, a cross-device **study focus** field, and counts from account records.
- Optional **Review & Transfer My Journey** lists existing browser categories with counts. All categories initially unchecked. Confirmed imports keep browser originals, do not replace existing account records, and verify readback.
- Downloadable private JSON backup of eligible browser records.
- Account switches and authorization errors never fall back to showing the prior account's private records.

## Existing browser sources inventoried

| Source | Categories |
| --- | --- |
| `personalization.js` | Profile, favorites, visited history, collections, completed resources, prayers, reading plans, streak, per-study state, Stage 2A browser notes |
| `journey-7-3.js` | Reflection Journal, spiritual goals, Scripture memory, saved study sessions |
| `lesson-reflections.js` | Four guided answers for each studied lesson |
| Study series | Known series progress keys for After the Benediction, Preferences & Idols, and Faith When Your Heart Is Hurting |
| `journey-account-notes.mjs` | Stage 2A account-backed journal notes, already cloud-scoped |

**Not yet complete:** exhaustive inventory of every book/series/local-progress key, upload reconciliation of old browser notes with Stage 2A records, and full read/write adapters for *all* study pages. The dashboard must explicitly say this is a transfer preview. Do not claim complete account syncing yet.

## Safe one-time transfer and reconciliation

1. User signs in, but nothing uploads automatically.
2. Account data loads before displaying private account sections. On a shared browser, legacy local records must not automatically appear under another user's account.
3. User previews source categories and counts; can download a browser backup; selects only their own categories.
4. Import inserts missing account records without silently overwriting rows already there; original local entries remain unchanged.
5. Verify each batch and report partial failure clearly. Retrying cannot create duplicates.
6. Handle the same person's older records across multiple website origins via an explicit export/import workflow (to build), not invisible cross-origin access.
7. Review conflicting copies before applying them. Deleted items require verified remote deletion, not just a successful HTTP response.

## Release gates

- Integrate the same cloud data layer in **every** study and My Journey editor before announcing complete synchronization.
- Stage 2A account notes must continue to save, read and delete reliably.
- Test new account, guest, existing account with mixed local data, another household account, signed out, expired OTP, interrupted network, two-device stale-write conflicts and no data loss.
- Verify mobile accessibility, dark/light legibility, keyboard use, focus management, Spanish routes, import volume, paging, backend row-level security and a clean 9/9 GitHub audit run.
- Publish only after **explicit separate merge approval**, and keep production unchanged until then.
