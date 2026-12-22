import assert from 'node:assert/strict';
import { promises as fs } from 'node:fs';
import path from 'node:path';
import { chromium } from 'playwright';

const base = process.env.AUDIT_BASE_URL || 'http://127.0.0.1:4173';
const output = path.resolve('navigation-layout-audit-results');
const viewports = [
  { width: 320, height: 740 }, { width: 375, height: 812 },
  { width: 768, height: 1024 }, { width: 844, height: 390 },
  { width: 1024, height: 768 }, { width: 1366, height: 936 },
  { width: 1920, height: 1080 }
];
const routes = [
  'index.html', 'new-believers.html', 'studies.html', 'study-library.html', 'devotionals.html',
  'articles.html', 'news.html', 'resource-center.html', 'play.html',
  'podcast.html', 'prayer.html', 'newsletter.html', 'contact.html', 'dashboard.html', 'leadership-toolkit-packet.html',
  'es/index.html', 'es/empezar.html', 'es/estudios-biblicos.html'
];
const failures = [];
const completed = [];
await fs.mkdir(output, { recursive: true });
const browser = await chromium.launch({ headless: true });

async function ready(page, route) {
  const response = await page.goto(`${base}/${route}`, { waitUntil: 'networkidle' });
  assert(response?.ok(), `${route} returned ${response?.status()}`);
  await page.waitForSelector('.nldg-language-switcher');
  if (!route.startsWith('es/')) {
    await page.waitForSelector('.footer-link-group');
    await page.waitForFunction(() => Boolean(document.querySelector('link[data-platform-styles]')?.sheet));
  }
}

try {
  for (const viewport of viewports) {
    const context = await browser.newContext({ viewport, serviceWorkers: 'block' });
    context.setDefaultTimeout(10000);
    await context.addInitScript(() => localStorage.setItem('nldg-intro-seen', 'true'));
    const page = await context.newPage();
    for (const route of routes) {
      const label = `${viewport.width}×${viewport.height} ${route}`;
      try {
        await ready(page, route);
        const fit = await page.evaluate(() => {
          const header = document.querySelector('header');
          const box = header.getBoundingClientRect();
          return {
            width: document.documentElement.clientWidth,
            pageWidth: Math.max(document.documentElement.scrollWidth, document.body.scrollWidth),
            headerHeight: box.height,
            headerPosition: getComputedStyle(header).position,
            languageWidth: document.querySelector('.nldg-language-switcher').getBoundingClientRect().width,
            controls: [...header.children].filter(element => element.tagName !== 'NAV' && element.getClientRects().length)
              .map(element => { const rect = element.getBoundingClientRect(); return { left: rect.left, right: rect.right, top: rect.top, bottom: rect.bottom }; })
          };
        });
        assert(fit.pageWidth <= fit.width + 2, `document overflows by ${fit.pageWidth - fit.width}px`);
        assert(fit.languageWidth <= 220, `language toggle stretches to ${fit.languageWidth}px`);
        for (let i = 0; i < fit.controls.length; i++) {
          const a = fit.controls[i];
          assert(a.left >= -1 && a.right <= fit.width + 1, 'header control leaves viewport');
          for (const b of fit.controls.slice(i + 1)) {
            assert(!(Math.min(a.right, b.right) - Math.max(a.left, b.left) > 2 && Math.min(a.bottom, b.bottom) - Math.max(a.top, b.top) > 2), 'header controls overlap');
          }
        }
        if (route.startsWith('es/') && await page.locator('[data-nldg-es-header]').count()) {
          const menu = page.getByRole('button', { name: 'Abrir menú', exact: true });
          await menu.focus();
          await page.keyboard.press('Enter');
          await page.waitForFunction(() => document.querySelector('#primary-navigation')?.contains(document.activeElement));
          assert(await page.getByRole('navigation', { name: 'Navegación principal', exact: true }).isVisible());
          assert(await page.locator('#primary-navigation a[href$="/es/contacto.html"]').isVisible());
          await page.keyboard.press('Escape');
          assert.equal(await menu.getAttribute('aria-expanded'), 'false');
          assert(await menu.evaluate(element => element === document.activeElement), 'Spanish menu lost keyboard focus');
        }
        if (!route.startsWith('es/')) {
          assert(fit.headerHeight <= (viewport.width > 900 ? 95 : 155), `header too tall: ${fit.headerHeight}px`);
          if (viewport.height < 500) assert.equal(fit.headerPosition, 'relative', 'landscape header obscures content');
          const footer = await page.locator('.footer-links').evaluate(element => ({ groups: element.querySelectorAll('.footer-link-group').length, orphans: [...element.children].filter(child => child.tagName === 'A').length }));
          assert.equal(footer.groups, 4);
          assert.equal(footer.orphans, 0, 'late script added an ungrouped footer link');
          assert.equal(await page.locator('.site-header .brand small').textContent(), 'A family ministry built to last.');
          const menu = page.getByRole('button', { name: 'Open site menu', exact: true });
          assert(!await page.locator('#primary-navigation').isVisible(), 'collapsed menu is visible');
          await menu.click();
          await page.waitForFunction(() => document.querySelector('#primary-navigation')?.contains(document.activeElement));
          for (const href of ['podcast.html', 'prayer.html', 'newsletter.html', 'contact.html', 'dashboard.html', 'search.html']) {
            assert(await page.locator(`#primary-navigation a[href="${href}"]`).isVisible(), `menu omits ${href}`);
          }
          await page.keyboard.press('Escape');
          assert.equal(await page.locator('.menu').getAttribute('aria-expanded'), 'false');
          assert(!await page.locator('#primary-navigation').isVisible(), 'Escape did not hide the menu');
          assert(await page.locator('.menu').evaluate(element => element === document.activeElement), 'Escape did not return focus');
          if (route === 'index.html') {
            await page.keyboard.press('Enter');
            await page.waitForFunction(() => document.querySelector('#primary-navigation')?.contains(document.activeElement));
            const navigation = await page.locator('#primary-navigation a').count();
            for (let i = 0; i < navigation; i++) {
              assert(await page.evaluate(() => document.activeElement?.closest('#primary-navigation') !== null), 'keyboard left menu before visiting its links');
              await page.keyboard.press('Tab');
            }
            await page.keyboard.press('Escape');
            await page.waitForSelector('#home-featured .favorite-toggle');
            const cards = await page.evaluate(() => {
              const urls = [...document.querySelectorAll('#home-reading article>a,#home-featured article>a,#home-latest article>a')].map(element => element.href);
              const featured = [...document.querySelectorAll('#home-featured article')].map(card => ({ top: card.getBoundingClientRect().top, link: card.querySelector(':scope>a').getBoundingClientRect().top, save: card.querySelector('.favorite-toggle').getBoundingClientRect().top }));
              const empty = document.querySelector('#home-continue-title');
              return { urls, featured, hiddenHeading: empty.getClientRects().length === 0 };
            });
            assert.equal(cards.urls.length, 9, 'homepage lost discovery cards');
            assert.equal(new Set(cards.urls).size, 9, 'homepage repeats a resource');
            assert(cards.hiddenHeading, 'empty Continue heading is exposed');
            for (const a of cards.featured) for (const b of cards.featured) {
              if (Math.abs(a.top - b.top) < 2) {
                assert(Math.abs(a.link - b.link) < 2, 'featured card links do not align');
                assert(Math.abs(a.save - b.save) < 2, 'featured card Save buttons do not align');
              }
            }
          }
          if (route === 'studies.html' || route === 'dashboard.html') {
            const scroller = page.locator('.section-navigation-inner');
            const overflow = await scroller.evaluate(element => element.scrollWidth > element.clientWidth + 2);
            if (overflow) {
              await page.getByRole('button', { name: 'Scroll navigation right', exact: true }).click();
              await page.waitForFunction(() => document.querySelector('.section-navigation-inner').scrollLeft > 5);
              await page.getByRole('button', { name: 'Scroll navigation left', exact: true }).click();
              await page.waitForFunction(() => document.querySelector('.section-navigation-inner').scrollLeft <= 1);
              await scroller.focus();
              const previous = await scroller.evaluate(element => element.scrollLeft);
              await page.keyboard.press('ArrowRight');
              await page.waitForFunction(previous => document.querySelector('.section-navigation-inner').scrollLeft > previous + 5, previous);
              const last = scroller.locator('a').last();
              await last.focus();
              assert(await last.evaluate(element => { const rect = element.getBoundingClientRect(); const parent = element.parentElement.getBoundingClientRect(); return rect.left >= parent.left - 2 && rect.right <= parent.right + 2; }), 'last navigation link cannot be revealed by keyboard focus');
            }
          }
          if (route === 'play.html') assert(await page.locator('.quick-launch-strip').evaluate(element => element.scrollWidth <= element.clientWidth + 2), 'Quick Launch still requires sideways scrolling');
          if (route === 'podcast.html') {
            assert(await page.locator('.podcast-actions').first().evaluate(element => { const [a, b] = [...element.querySelectorAll('a')].map(link => link.getBoundingClientRect()); return b.left - a.right >= 12 || b.top - a.bottom >= 12; }), 'podcast buttons touch');
          }
        }
        if (['index.html', 'dashboard.html', 'es/index.html'].includes(route) && [375, 1366].includes(viewport.width)) {
          await page.screenshot({ path: path.join(output, `${viewport.width}-${route.replaceAll('/', '-')}.png`) });
          if (route === 'index.html') await page.locator('footer').screenshot({ path: path.join(output, `${viewport.width}-footer.png`) });
        }
        completed.push(label);
      } catch (error) {
        failures.push(`${label}: ${error.message}`);
        console.error(`${label}: ${error.message}`);
        await page.screenshot({ path: path.join(output, `failure-${viewport.width}-${route.replaceAll('/', '-')}.png`) }).catch(() => {});
      }
    }
    await context.close();
    console.log(`Completed ${viewport.width}×${viewport.height}`);
  }

  // A new browser session retains localStorage but has no sessionStorage.
  const first = await browser.newContext({ serviceWorkers: 'block' });
  const visit = await first.newPage();
  await visit.goto(`${base}/index.html`, { waitUntil: 'domcontentloaded' });
  await visit.locator('#site-intro-skip').click();
  assert.equal(await visit.evaluate(() => localStorage.getItem('nldg-intro-seen')), 'true');
  const state = await first.storageState();
  await first.close();
  const returning = await browser.newContext({ storageState: state, serviceWorkers: 'block' });
  const returnPage = await returning.newPage();
  await ready(returnPage, 'index.html');
  assert(await returnPage.evaluate(() => !document.documentElement.classList.contains('show-site-intro')), 'returning visitor sees intro again');
  await returnPage.evaluate(() => {
    const study = window.NLDG_CONTENT.find(item => item.url === 'walking-with-jesus.html');
    localStorage.setItem('nldg-study-state', JSON.stringify({ [study.id]: { lastOpened: Date.now(), progress: 25 } }));
  });
  await returnPage.reload({ waitUntil: 'networkidle' });
  await returnPage.waitForSelector('#home-continue-journey:not([hidden])');
  assert((await returnPage.locator('#home-continue-title').textContent()).trim(), 'Continue Study lost its heading');
  await returning.close();
  const reduced = await browser.newContext({ reducedMotion: 'reduce', serviceWorkers: 'block' });
  const reducedPage = await reduced.newPage();
  await ready(reducedPage, 'index.html');
  assert(await reducedPage.evaluate(() => !document.documentElement.classList.contains('show-site-intro')), 'reduced-motion visitor sees intro');
  await reduced.close();
  completed.push('Intro persistence across sessions, reduced motion, and Continue Study heading');
} catch (error) {
  failures.push(error.stack || error.message);
} finally {
  await browser.close();
}

await fs.writeFile(path.join(output, 'report.md'), `# Navigation and layout audit\n\n${completed.length} passed; ${failures.length} failed.\n\n${failures.map(item => `- ${item}`).join('\n') || 'No failures.'}\n\n${completed.map(item => `- ${item}`).join('\n')}\n`);
console.log(`${completed.length} passed; ${failures.length} failed.`);
if (failures.length) { console.error(failures.join('\n')); process.exitCode = 1; }
