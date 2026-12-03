import test from 'node:test';
import assert from 'node:assert/strict';
import { createHash } from 'node:crypto';
import { mkdir, readFile } from 'node:fs/promises';
import { join } from 'node:path';
import { chromium } from 'playwright';

const base = process.env.SAMDAN_TEST_URL || 'http://127.0.0.1:4173';
const output = process.env.SAMDAN_SCREENSHOTS;
if (output) await mkdir(output, { recursive: true });
const cases = [
  { name: 'desktop', viewport: { width: 1440, height: 900 } },
  { name: 'mobile', viewport: { width: 390, height: 844 }, isMobile: true, hasTouch: true },
];

test('Edge keeps the shared header above anchor destinations on desktop and mobile', { timeout: 30000 }, async (t) => {
  const browser = await chromium.launch({ channel: 'msedge' });
  t.after(() => browser.close());
  for (const { name, ...options } of cases) {
    const page = await browser.newPage({ ...options, reducedMotion: 'reduce' });
    await page.goto(base);
    await page.locator('.header-cta').click();
    await page.waitForURL('**/studio.html#quote');
    const top = await page.locator('.header').evaluate((header) => header.getBoundingClientRect().top);
    assert.equal(top, 0, `${name}: header should stay at the viewport top`);
    assert.ok(await page.locator('#quote-title').evaluate((title) =>
      title.getBoundingClientRect().top >= document.querySelector('.header').getBoundingClientRect().bottom));
    await page.close();
  }
});

async function noHorizontalOverflow(page) {
  const { content, viewport } = await page.evaluate(() => ({
    content: document.documentElement.scrollWidth,
    viewport: innerWidth,
  }));
  assert.ok(content <= viewport + 1, `Horizontal overflow: ${content} > ${viewport}`);
}

for (const item of cases) {
  test(`Edge ${item.name}: hero, filters, live 3D, plan, quote, portfolio`, { timeout: 100000 }, async (t) => {
    const browser = await chromium.launch({ channel: 'msedge', args: ['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader'] });
    t.after(() => browser.close());
    const page = await browser.newPage(item);
    const errors = [];
    const outbound = [];
    const failed = [];
    page.on('pageerror', (error) => errors.push(error.message));
    page.on('console', (message) => { if (message.type() === 'error') errors.push(message.text()); });
    page.on('request', (request) => { if (request.url().startsWith('http') && !request.url().startsWith(base + '/')) outbound.push(request.url()); });
    page.on('response', (response) => { if (response.status() >= 400) failed.push(response.url()); });
    const screenshot = async (name, options = {}) => {
      if (output) await page.screenshot({ path: join(output, `${item.name}-${name}.png`), ...options });
    };

    await page.goto(base);
    const manifest = await page.request.get(base + '/media-manifest.json').then((response) => response.json());
    if (manifest.includes('higgsfield-hero.mp4')) {
      await page.locator('#hero-mode').waitFor();
      assert.equal(await page.locator('#hero-art video').count(), 0);
      assert.equal(await page.locator('#hero-scene canvas').count(), 0);
      await page.locator('#hero-mode').click();
      await page.locator('.is-webgl canvas').waitFor();
      assert.equal(await page.locator('#hero-mode').getAttribute('aria-pressed'), 'true');
      await page.locator('#hero-mode').click();
      assert.equal(await page.locator('#hero-mode').getAttribute('aria-pressed'), 'false');
      await page.evaluate(() => window.scrollTo(0, document.getElementById('hero-track').offsetHeight - innerHeight + 80));
      await page.locator('.has-film video').waitFor();
      const range = await page.request.get(base + '/private/higgsfield-hero.mp4', { headers: { Range: 'bytes=0-99' } });
      assert.equal(range.status(), 206);
      assert.equal((await range.body()).length, 100);
      await page.evaluate(() => window.scrollTo(0, 0));
    }
    await page.evaluate(() => document.fonts.ready);
    await noHorizontalOverflow(page);
    await screenshot('home');
    await page.evaluate(() => window.scrollTo(0, document.getElementById('hero-track').offsetHeight - innerHeight + 80));
    await page.waitForFunction(() => document.getElementById('hero-stage').textContent === 'جزيرة مطبخ');
    if (manifest.includes('higgsfield-hero.mp4')) await page.waitForFunction(() => document.querySelector('#hero-art video').currentTime > 3);
    await page.goto(base + '/materials.html');
    await page.locator('[data-material]').first().waitFor();
    await noHorizontalOverflow(page);
    await screenshot('materials');
    const lens = page.getByRole('button', { name: 'عدسة تكبير الخامة' });
    await lens.click();
    assert.equal(await page.locator('.lens-overlay').isVisible(), true);
    await lens.press('ArrowRight');
    assert.equal(await page.locator('.lens-overlay').evaluate((element) => element.style.getPropertyValue('--lens-x')), '58%');
    await lens.press('Escape');
    assert.equal(await page.locator('.lens-overlay').isVisible(), false);
    const catalog = page.locator('#material-filters');
    await catalog.locator('[name=type]').selectOption('كوارتز');
    await catalog.locator('[name=color]').selectOption('فاتح');
    assert.equal(await page.locator('[data-material]').count(), 1);
    await catalog.locator('[name=query]').fill('ممممم');
    await page.getByRole('button', { name: 'مسح عوامل التصفية' }).click();
    await page.getByRole('button', { name: 'أضف للمقارنة' }).click();
    await page.locator('[data-material=noir-vein]').click();
    await page.getByRole('button', { name: 'أضف للمقارنة' }).click();
    assert.equal(await page.locator('#compare-list article').count(), 2);
    await page.getByRole('link', { name: 'جرّب على سطحك' }).click();

    const config = page.locator('#config-form');
    const planner = page.locator('#plan-form');
    const canvas = page.locator('#config-scene canvas');
    await page.locator('#config-scene[data-state=ready]').waitFor();
    assert.equal(await config.locator('[name=material]').inputValue(), 'noir-vein');
    await canvas.scrollIntoViewIfNeeded();
    const digest = async () => createHash('sha256').update(await canvas.screenshot()).digest('hex');
    const beforeTexture = await digest();
    await config.locator('[name=material]').selectOption('ivory-vein');
    await page.waitForFunction(() => document.querySelector('#config-swatch img').complete);
    assert.notEqual(await digest(), beforeTexture);
    const beforeRotation = await digest();
    await page.locator('[data-view=right]').click();
    assert.notEqual(await digest(), beforeRotation);
    await page.locator('[data-view=in]').click();
    await page.locator('[data-view=reset]').click();
    await noHorizontalOverflow(page);
    await screenshot('studio');

    for (const product of ['sink', 'coffee', 'island', 'counter']) await config.locator('[name=product]').selectOption(product);
    await planner.locator('[name=shape]').selectOption('u');
    await config.locator('[name=length]').fill('300');
    await config.locator('[name=length]').press('Tab');
    await planner.locator('[name=left]').fill('160');
    await planner.locator('[name=left]').press('Tab');
    await planner.locator('[name=right]').fill('180');
    await planner.locator('[name=right]').press('Tab');
    assert.equal(await planner.locator('[name=length]').inputValue(), '300');
    assert.match(await page.locator('#plan-area').innerText(), /٣[٫.]١٢|3[.]12/);
    await planner.locator('[name=edge]').selectOption('round');
    await planner.locator('[name=thickness]').selectOption('30');
    await planner.locator('[name=cutSink]').check();
    await planner.locator('[name=cutHob]').check();
    await planner.locator('[name=install]').check();
    assert.equal(await page.locator('.plan-hole').count(), 2);
    assert.match(await page.locator('#selection-summary').innerText(), /موقد/);
    await page.locator('#planner').scrollIntoViewIfNeeded();
    await screenshot('planner');

    const form = page.locator('#quote-form');
    await form.locator('[name=customer]').fill('عميل اختبار');
    await form.locator('[name=city]').fill('الرياض');
    await form.locator('[name=contact]').fill('123');
    assert.equal(await form.locator('[name=contact]').evaluate((field) => field.checkValidity()), false);
    await form.locator('[name=channel]').selectOption('email');
    await form.locator('[name=contact]').fill('local@example.invalid');
    await form.locator('[name=quantity]').fill('2');
    await form.locator('[name=attachment]').setInputFiles({ name: 'sample-plan.pdf', mimeType: 'application/pdf', buffer: Buffer.from('%PDF-1.0') });
    await form.getByRole('button', { name: /راجع الملخص/ }).click();
    await page.locator('#quote-dialog[open]').waitFor();
    assert.match(await page.locator('#quote-review').innerText(), /sample-plan\.pdf/);
    await page.getByRole('button', { name: 'تأكيد المحاكاة المحلية' }).click();
    const [download] = await Promise.all([page.waitForEvent('download'), page.getByRole('button', { name: 'نزّل الملخص' }).click()]);
    assert.equal(download.suggestedFilename(), 'samdan-quote.txt');
    const summary = await readFile(await download.path(), 'utf8');
    assert.match(summary, /محاكاة محلية مكتملة/);
    assert.match(summary, /٣[٫.]١٢|3[.]12/);
    await page.keyboard.press('Escape');
    assert.equal(await page.locator('#quote-dialog').isVisible(), false);
    await page.reload();
    await page.locator('#selection-summary dl').waitFor();
    assert.equal(await page.locator('#quote-form [name=customer]').inputValue(), '');
    assert.equal(await page.locator('#plan-form [name=shape]').inputValue(), 'u');

    await page.goto(base + '/portfolio.html');
    await page.locator('[data-project]').first().waitFor();
    await page.locator('[data-project] img').first().evaluate((image) => image.decode());
    await noHorizontalOverflow(page);
    await screenshot('portfolio');
    await page.locator('#gallery-next').click();
    assert.equal(await page.locator('#gallery-prev').isEnabled(), true);
    await page.getByRole('button', { name: 'أركان القهوة', exact: true }).click();
    await page.locator('[data-project=coffee]').click();
    await page.getByRole('link', { name: /أريد تصميمًا مشابهًا/ }).click();
    await page.locator('.quote-image').waitFor();
    assert.match(await page.locator('#selection-summary').innerText(), /ركن قهوة/);
    assert.equal(await page.locator('#config-form [name=product]').inputValue(), 'coffee');
    assert.deepEqual(errors, []);
    assert.deepEqual(failed, []);
    assert.deepEqual(outbound, []);
  });
}

test('Reduced motion and missing WebGL retain a usable local journey', { timeout: 35000 }, async (t) => {
  const browser = await chromium.launch({ channel: 'msedge', args: ['--disable-webgl'] });
  t.after(() => browser.close());
  const page = await browser.newPage({ reducedMotion: 'reduce', viewport: { width: 320, height: 568 } });
  await page.goto(base);
  assert.equal(await page.locator('.scroll-link').isVisible(), false);
  assert.equal(await page.locator('#hero-scene canvas').count(), 0);
  await noHorizontalOverflow(page);
  await page.getByRole('link', { name: 'صمّم سطحك', exact: true }).last().click();
  await page.locator('#config-scene[data-state=unavailable]').waitFor();
  assert.ok(await page.locator('#viewer-status').isVisible());
  assert.equal(await page.locator('#viewer-tools button:not(:disabled)').count(), 0);
  await page.locator('#config-form [name=product]').selectOption('counter');
  await page.locator('#plan-form [name=shape]').selectOption('l');
  assert.match(await page.locator('#selection-summary').innerText(), /شكل L/);
  await noHorizontalOverflow(page);
  const response = await page.request.post(base + '/');
  assert.equal(response.status(), 405);
});

for (const item of cases) {
  test(`Edge ${item.name}: a place photo can start a quote without dimensions`, { timeout: 35000 }, async (t) => {
    const browser = await chromium.launch({ channel: 'msedge' });
    t.after(() => browser.close());
    const page = await browser.newPage({ ...item, reducedMotion: 'reduce' });
    const nonRead = [];
    const outgoing = [];
    const errors = [];
    page.on('request', (request) => {
      if (request.method() !== 'GET') nonRead.push(request.url());
      if (request.url().startsWith('http') && !request.url().startsWith(base + '/')) outgoing.push(request.url());
    });
    page.on('pageerror', (error) => errors.push(error.message));
    await page.goto(base);
    await page.evaluate(() => sessionStorage.setItem('samdan-surface-v1', JSON.stringify({ product: 'counter', length: 377, depth: 63 })));
    await page.getByRole('link', { name: 'ابدأ بصورة المكان' }).click({ timeout: 5000 });
    await page.getByRole('heading', { name: 'ابدأ بصورة المكان' }).waitFor();
    await noHorizontalOverflow(page);
    const form = page.locator('#quote-form');
    await form.locator('[name=product]').selectOption('sink');
    await form.locator('[name=city]').fill('الرياض');
    await form.locator('[name=install]').check();
    await form.locator('[name=customer]').fill('عميل اختبار');
    await form.locator('[name=contact]').fill('0501234567');
    const submit = form.getByRole('button', { name: /راجع الملخص/ });
    await submit.click();
    assert.equal(await page.locator('#quote-dialog').isVisible(), false);
    const file = form.locator('[name=place]');
    assert.equal(await file.evaluate((field) => field.validity.valueMissing), true);
    await file.setInputFiles({ name: 'not-a-photo.pdf', mimeType: 'application/pdf', buffer: Buffer.from('%PDF-1.0') });
    assert.equal(await file.evaluate((field) => field.validity.customError), true);
    const pixel = Buffer.from('iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAQAAAC1HAwCAAAAC0lEQVR42mP8/x8AAwMCAO+jQioAAAAASUVORK5CYII=', 'base64');
    await file.setInputFiles({ name: 'place.png', mimeType: 'image/png', buffer: pixel });
    await submit.click();
    await page.locator('#quote-dialog[open]').waitFor();
    const preview = await page.locator('#quote-review').innerText();
    assert.match(preview, /المقاسات تحتاج تأكيدًا/);
    assert.match(preview, /مغسلة/);
    assert.match(preview, /التركيب\s+مطلوب/);
    assert.match(preview, /place\.png/);
    assert.doesNotMatch(preview, /٣٧٧|377|م²|السماكة/);
    await page.locator('#quote-confirm').click();
    const [download] = await Promise.all([page.waitForEvent('download'), page.locator('#quote-download').click()]);
    const text = await readFile(await download.path(), 'utf8');
    assert.match(text, /المقاسات تحتاج تأكيدًا/);
    assert.match(text, /place\.png/);
    assert.doesNotMatch(text, /٣٧٧|377|م²/);
    await page.keyboard.press('Escape');
    await page.locator('#photo-measurements summary').click();
    await form.locator('[name=photoLength]').fill('187');
    await submit.click();
    await page.locator('#quote-dialog[open]').waitFor();
    const partial = await page.locator('#quote-review').innerText();
    assert.match(partial, /المقاسات تحتاج تأكيدًا/);
    assert.match(partial, /١٨٧|187/);
    assert.doesNotMatch(partial, /العرض التقريبي/);
    await page.keyboard.press('Escape');
    await form.locator('[name=photoWidth]').fill('72');
    await submit.click();
    await page.locator('#quote-dialog[open]').waitFor();
    assert.match(await page.locator('#quote-review').innerText(), /العرض التقريبي\s+(٧٢|72) سم/);
    assert.deepEqual(nonRead, []);
    assert.deepEqual(outgoing, []);
    assert.deepEqual(errors, []);
    await page.reload();
    assert.equal(await page.locator('#quote-form [name=place]').inputValue(), '');
    assert.equal(await page.locator('#quote-form [name=customer]').inputValue(), '');
  });
}
