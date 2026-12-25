import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import vm from 'node:vm';

const read = file => fs.readFileSync(path.resolve(file), 'utf8');
const registry = { window: {} };
vm.runInNewContext(read('content-library.js'), registry, { timeout: 1000 });
const library = registry.window.NLDG_LIBRARY;
const archiveUrls = [...read('newsletter.html').matchAll(/\bhref=["'](newsletter\/[^"'#?]+\.html)["']/gi)]
  .map(match => match[1]);
assert(archiveUrls.length, 'The newsletter archive must contain published issues.');
assert.equal(new Set(archiveUrls).size, archiveUrls.length, 'An issue appears more than once in the newsletter archive.');

function articleFor(url) {
  const records = [...read(url).matchAll(/<script\b([^>]*)>([\s\S]*?)<\/script>/gi)]
    .filter(match => /\btype=["']application\/ld\+json["']/i.test(match[1]))
    .flatMap(match => {
      const data = JSON.parse(match[2]);
      return data['@graph'] || [data];
    });
  return records.find(data => [data['@type']].flat().includes('Article'));
}

for (const file of fs.readdirSync('newsletter').filter(file => file.endsWith('.html'))) {
  const url = `newsletter/${file}`;
  if (articleFor(url)) assert(archiveUrls.includes(url), `${url}: the newsletter issue page is missing from the archive.`);
}

const issues = archiveUrls.map(url => {
  const entries = library.filter(item => item.type === 'Newsletter' && item.url === url);
  assert.equal(entries.length, 1, `Archived issue ${url} must have exactly one Newsletter registry entry.`);
  const issue = entries[0];
  assert.equal(library.filter(item => item.id === issue.id).length, 1, `${url}: newsletter IDs must be unique in the shared registry.`);
  assert.equal(issue.status, 'published', `${url}: archived issues must be registered as published.`);
  assert(issue.description?.trim(), `${url}: a discovery description is required.`);
  const article = articleFor(url);
  assert(article, `${url}: the published issue needs Article structured data.`);
  assert.equal(issue.title, article.headline, `${url}: registry title differs from the published issue.`);
  assert.match(issue.publishedAt || '', /^\d{4}-\d{2}-\d{2}$/, `${url}: a YYYY-MM-DD publication date is required.`);
  assert.equal(issue.publishedAt, article.datePublished?.slice(0, 10), `${url}: registry date differs from the published issue.`);
  return issue;
}).sort((a, b) => a.publishedAt.localeCompare(b.publishedAt));
assert.deepEqual(archiveUrls, [...issues].reverse().map(issue => issue.url), 'The newsletter archive must list issues newest first.');

for (const issue of library.filter(item => item.type === 'Newsletter' && item.status === 'published' && item.url.startsWith('newsletter/'))) {
  assert(archiveUrls.includes(issue.url), `${issue.url}: the published newsletter is missing from the archive.`);
}

// Exercise the real homepage renderer, including release-day and library-ready behavior.
const homeSource = read('home.js');
function selectedNewsletter(items, instant, { delayed = false } = {}) {
  const nodes = Object.fromEntries(['home-reading', 'home-featured', 'home-latest'].map(id => [id, { innerHTML: '' }]));
  const events = {};
  const context = {
    Date: class extends Date {
      constructor(...args) { super(...(args.length ? args : [instant])); }
    },
    document: { getElementById: id => nodes[id] || null },
    localStorage: { getItem: () => '{}' },
    window: {
      NLDG_CONTENT: delayed ? [] : items,
      NLDG_CONTENT_CARD: item => `${item.url}\n`,
      addEventListener: (name, listener) => { events[name] = listener; }
    }
  };
  vm.runInNewContext(homeSource, context, { timeout: 1000 });
  if (delayed) {
    context.window.NLDG_CONTENT = items;
    assert(events['nldg-library-ready'], 'Homepage must refresh when the shared library becomes ready.');
    events['nldg-library-ready']();
  }
  return nodes['home-reading'].innerHTML.trim().split('\n')[0];
}

const expectedOn = day => issues.filter(issue => issue.publishedAt <= day).at(-1)?.url || 'newsletter.html';
const dayBefore = day => new Date(Date.parse(`${day}T12:00:00Z`) - 86400000).toISOString().slice(0, 10);
for (const issue of issues) {
  for (const day of [dayBefore(issue.publishedAt), issue.publishedAt]) {
    assert.equal(selectedNewsletter(library, `${day}T12:00:00Z`), expectedOn(day), `Homepage selected the wrong newsletter on ${day}.`);
  }
}

const today = new Date().toLocaleDateString('en-CA', { timeZone: 'America/New_York' });
assert.equal(selectedNewsletter(library, `${today}T12:00:00Z`, { delayed: true }), expectedOn(today), 'Homepage must show the latest released issue after the library loads.');

const latest = issues.at(-1);
const nextMonth = new Date(`${latest.publishedAt.slice(0, 7)}-01T12:00:00Z`);
nextMonth.setUTCMonth(nextMonth.getUTCMonth() + 1);
nextMonth.setUTCDate(1 + (8 - nextMonth.getUTCDay()) % 7);
const nextDate = nextMonth.toISOString().slice(0, 10);
const next = { ...latest, id: 'newsletter-audit-next-release', url: `${latest.url}?audit=next-release`, publishedAt: nextDate };
const withNext = [...library, next];
const easternOffset = new Intl.DateTimeFormat('en-US', { timeZone: 'America/New_York', timeZoneName: 'longOffset' })
  .formatToParts(nextMonth).find(part => part.type === 'timeZoneName').value.replace('GMT', '');
const releaseMidnight = Date.parse(`${nextDate}T00:00:00${easternOffset}`);
assert.equal(selectedNewsletter(withNext, releaseMidnight - 60000), latest.url, 'A future monthly issue must stay off the homepage before its release date in Eastern time.');
assert.equal(selectedNewsletter(withNext, releaseMidnight, { delayed: true }), next.url, 'The homepage must automatically select a newly released monthly issue.');
assert.equal(selectedNewsletter([...library, { ...next, status: 'draft' }], `${nextDate}T12:00:00Z`), latest.url, 'Draft newsletters must not replace the released homepage issue.');

console.log(`Newsletter publication audit PASSED: ${issues.length} archive issues match the registry and published pages; homepage release dates, monthly rollover, drafts, and library refresh verified.`);
