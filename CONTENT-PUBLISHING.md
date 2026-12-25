# Ministry Content Publishing

The shared content registry is the source of truth for ministry discovery. A published entry automatically feeds global search, homepage sections, topic and Scripture browsing, related-content recommendations, and the generated complete-content section of the site map.

## Publishing rhythm and homepage reading

- Devotionals publish every Monday.
- Beyond the Label publishes on the first Monday of each month at 6 AM America/New_York.
- Articles publish twice each month; specific dates are chosen during editorial planning.
- Bible studies publish after review and approval.

The homepage reading section selects the newest published Newsletter, Devotional, and Article by `publishedAt`, excluding collection hubs and future publication dates (America/New_York). It refreshes when the shared libraries finish loading. Keep each newsletter issue in the registry as well as the newsletter archive. Register articles and devotionals in their existing libraries. The homepage has working collection links if scripts cannot load or a category has no published entries.

### Newsletter release and homepage sync

Each approved newsletter release must include its complete issue page, its archive card in `newsletter.html`, and exactly one `Newsletter` entry in `content-library.js` in the same release PR. Use the approved release date for `publishedAt` and the issue's structured `datePublished`; keep its title, description, and URL consistent. Keep future-dated releases off the homepage until their date, and keep drafts out of published discovery.

Run `node scripts/newsletter-publication-audit.mjs` before staging is marked ready. The Site Quality workflow also runs it on every PR and main-branch push. It rejects missing or duplicate issue entries, mismatched publication metadata, and a homepage that fails to advance to the newest released issue. No monthly edit to homepage markup is needed.

After the production deployment, verify that the homepage Newsletter card shows the released issue's title and canonical link, and that search and the site map include it. Verify this before recording the newsletter as Published. Preserve the existing editorial approvals and release-time gates; a successful preview or merge alone does not verify a live release.

## Standard workflow

1. Copy `templates/content-page.template.html` and rename it for the new ministry resource.
2. Replace every `{{PLACEHOLDER}}` value and write the complete page.
3. Copy the object in `templates/content-entry.template.js` into `content-library.js`, or into the journey-specific library when the content belongs to an established journey.
4. Set `status: 'published'` only when the page is ready for visitors.
5. Run the site and accessibility audits.
6. Open the page on phone and tablet widths and verify print behavior when the resource is printable.

New content should not require manual edits to homepage sections, search, topic browsing, Scripture browsing, related-content blocks, or the complete-content site-map index.

## Default bilingual workflow for new Bible studies

Every new Bible study is bilingual by default.

- English is the canonical source edition.
- The Spanish counterpart is created as part of the same active study project once the English structure is stable; it is not deferred into a future translation backlog.
- Preserve the complete lesson and series structure in both languages, including Scripture references, teaching movements, questions, personal examination, weekly practice, leader guidance, cautions, and prayers.
- Spanish should read naturally while preserving the theology, pastoral intent, and safeguards of the English source. Nueva Traducción Viviente (NTV) is the Spanish editorial Scripture standard where Scripture text is quoted.
- Do not register the bilingual route or publish the Spanish edition until its files exist, the content has completed review, and the relevant audits pass.
- The English and Spanish editions should normally be prepared together and be ready within the same publishing cycle.
- If ministry timing requires English to publish first, that is an explicit exception. The Spanish edition remains part of the same active project until review and publication are complete.

For implementation details, route pairing, selector behavior, Spanish-page requirements, and bilingual testing, see `BILINGUAL-PUBLISHING.md`.

## Source fidelity for imported studies

When a Bible study is published from a Google Drive source document, the Drive document is the authoritative content source. Website formatting may change, but the content must remain complete.

- Preserve every visible Scripture reference from the source, including main passages, supporting Scriptures, references inside teaching text, questions, notes, and series guides.
- Do not summarize, shorten, paraphrase, or "clean up" source teaching text during import unless an editorial change has been explicitly approved.
- Preserve lesson-specific Purpose, Opening, Scripture Context, Teaching Movements, Discussion Questions, Personal Examination, Weekly Practice, Leader Guidance, cautions, and Closing Prayer.
- Do not replace lesson-specific material with reusable generic text merely to fit the shared renderer.
- Preserve series-guide content as well as lesson content, including interpretive commitments, recommended rhythm, facilitator safeguards, reading guidance, closing prayer, and other source sections.
- Use an empty `supporting` array only when the source lesson genuinely contains no separate supporting-Scripture list.
- If the renderer does not yet support a source section, extend the renderer or add an optional structured field rather than dropping the section.
- Before publication, compare the website data against the authoritative source section by section and record the result in `SOURCE-FIDELITY-AUDIT.md`.

## Required metadata

Every published entry needs:

- `id`: permanent lowercase identifier using hyphens
- `type`: Study, Devotional, Article, Guide, Resource, Podcast, Game, or another existing type
- `title`: public title
- `description`: one clear sentence
- `url`: internal page URL
- `category`: primary ministry grouping
- `series`: collection or journey name when applicable
- `scripture`: array of Scripture references
- `book`: primary Bible book or `Various`
- `topics`: lowercase discovery terms
- `audience`: intended readers or ministry users
- `featured`: `true` only for intentionally featured resources
- `status`: `draft` or `published`
- `publishedAt`: `YYYY-MM-DD`
- `updatedAt`: `YYYY-MM-DD`

Studies should also include `difficulty` and `duration` in minutes.

## Publishing rules

- Keep the `id` stable after publication because favorites and saved progress may depend on it.
- Use one canonical URL for each resource.
- Do not publish duplicate entries for the same page unless they represent meaningfully different resources.
- Add accurate Scripture and topic metadata rather than broad filler terms.
- Mark unfinished pages as `draft` so they do not appear in generated discovery areas.
- External links must open safely with `target="_blank"` and `rel="noopener noreferrer"`.
- Do not place private counseling notes, names, medical details, safeguarding reports, or other sensitive personal information into public resources or browser storage.

## Offline behavior

The service worker installs the application shell and major ministry hubs. Other pages are cached after a visitor opens them. Add a new page to the core cache only when it must work offline immediately after installation without first being visited.

## Release checklist

- Page title and description are accurate.
- One visible H1 is present.
- Heading levels are in order.
- Images have meaningful alt text or an empty alt attribute when decorative.
- Links and buttons work by keyboard.
- The page has no horizontal overflow on phone or tablet.
- Search finds the new entry by title, Scripture, and topic.
- The generated site-map index includes the new entry.
- Related content is relevant.
- Imported studies have been checked against their authoritative source for complete text and Scripture references.
- For every new Bible study, the Spanish counterpart has been built in the same project, reviewed, route-paired, and audited unless an explicit English-first exception is documented.
- Print output is checked when applicable.
- Automated audits pass before merge.
