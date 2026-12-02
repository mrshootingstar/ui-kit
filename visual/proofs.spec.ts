import { createRequire } from 'node:module';
import { expect, test, type Page } from '@playwright/test';

const axePath = createRequire(import.meta.url).resolve('axe-core/axe.min.js');
const story = (id: string) => `/iframe.html?id=proofs--${id}&viewMode=story&globals=mode:light;contrast:medium`;

async function open(page: Page, id: string, heading: string) {
  await page.emulateMedia({ reducedMotion: 'reduce' });
  await page.goto(story(id));
  await expect(page.getByRole('heading', { level: 1, name: heading })).toBeVisible();
  await page.evaluate(() => document.fonts.ready);
}

/** Every interactive kind: its target box, and the element (and pseudo-element) that draws its focus ring. */
const kinds = [
  { kind: 'button', target: '.kit-button', ring: '' },
  { kind: 'icon button', target: '.kit-icon-button', ring: '' },
  // Status chips are not interactive, so they are not targets.
  { kind: 'chip', target: '.kit-chip:not([data-kind="status"])', ring: '.kit-chip__container' },
  { kind: 'connected button', target: '.kit-connected-button', ring: '' },
  { kind: 'checkbox', target: '.kit-checkbox', ring: '.kit-checkbox__box' },
  { kind: 'radio', target: '.kit-radio', ring: '.kit-radio__control' },
  { kind: 'switch', target: '.kit-switch', ring: '.kit-switch__track' },
  { kind: 'field', target: '.kit-field__container', ring: '' },
  { kind: 'link', target: '.kit-link', ring: '' },
  { kind: 'slider thumb', target: '.kit-slider__thumb', ring: '', pseudo: '::before' },
  { kind: 'navigation item', target: '.kit-navigation__item', ring: '' },
  { kind: 'disclosure', target: '.kit-disclosure__trigger', ring: '' },
  { kind: 'card action', target: '.kit-card__action', ring: '' },
  { kind: 'list action', target: '.kit-list-item__action', ring: '' },
] as const;

test('without tokens: every interactive kind keeps a 24px target and a visible focus ring', async ({ page }) => {
  await open(page, 'without-tokens', 'Without tokens');
  const root = page.locator('[data-proof="naked"]');
  // Every rendered target; overlays that are closed render nothing, so nothing is skipped.
  const targets = root.locator(kinds.map((each) => each.target).join(', '));
  expect(await targets.count()).toBeGreaterThan(30);
  const boxes = await targets.evaluateAll((nodes) =>
    nodes.map((node) => ({ name: `${node.className} "${node.textContent?.slice(0, 24) ?? ''}"`, ...(node.getBoundingClientRect().toJSON() as DOMRect) })),
  );
  const small = boxes.filter((box) => Math.round(box.width) < 24 || Math.round(box.height) < 24);
  expect(small).toEqual([]);

  // One Tab puts React Aria in keyboard mode, so each programmatic focus below shows its ring.
  await page.keyboard.press('Tab');
  const rings = [];
  for (const { kind, target, ring, ...rest } of kinds) {
    const pseudo = 'pseudo' in rest ? rest.pseudo : null;
    rings.push(
      await root.evaluate(
        async (proof, { kind, target, ring, pseudo }) => {
          const focusable = (node: Element) =>
            (node.matches('a[href], button, input, textarea, [tabindex]') ? node : node.querySelector('a[href], button, input, textarea, [tabindex]')) as HTMLElement | null;
          const node = [...proof.querySelectorAll(target)].find((each) => {
            const control = focusable(each);
            return control && !each.closest('[data-disabled]') && !control.matches(':disabled');
          });
          if (!node) return { kind, missing: true };
          focusable(node)!.focus();
          await new Promise((done) => requestAnimationFrame(() => requestAnimationFrame(done)));
          const drawn = ring ? node.querySelector(ring)! : node;
          const style = getComputedStyle(drawn, pseudo);
          const box = drawn.getBoundingClientRect();
          return {
            kind,
            outline: style.outlineStyle,
            width: parseFloat(style.outlineWidth),
            sized: pseudo ? parseFloat(style.inlineSize) > 0 && parseFloat(style.blockSize) > 0 : box.width > 0 && box.height > 0,
          };
        },
        { kind, target, ring, pseudo },
      ),
    );
  }
  const unseen = rings.filter((each) => !('outline' in each) || each.outline !== 'solid' || each.width < 2 || !each.sized);
  expect(unseen).toEqual([]);
});

test('round serif preset: a token file alone gives round corners, a serif face, and passes axe', async ({ page }) => {
  await open(page, 'round-serif-preset', 'Round serif test preset');
  const button = page.locator('[data-proof="round-serif"] .kit-button').first();
  const style = await button.evaluate((node) => ({ radius: getComputedStyle(node).borderTopLeftRadius, font: getComputedStyle(node).fontFamily }));
  expect(style.radius).toBe('16px');
  expect(style.font).toMatch(/Georgia/);
  await page.addScriptTag({ path: axePath });
  // WCAG 1.4.3 exempts inactive controls; a disabled slider's or swatch group's label is not tied to a native disabled input, so axe cannot tell.
  const violations = await page.evaluate(async () => {
    type Axe = { run: (context: object, options?: object) => Promise<{ violations: { id: string; nodes: { target: string[] }[] }[] }> };
    const { axe } = window as unknown as { axe: Axe };
    // A MonthGrid day's visual items are aria-hidden supplements; the day's label is its date, which its name contains,
    // and describeDay speaks the items. axe's label-in-name heuristic still counts hidden text, so only those cells skip it.
    const dayWithItems = '.kit-calendar__cell:has(.kit-month-grid__items)';
    const whole = await axe.run({ include: ['[data-proof="round-serif"]'], exclude: ['.kit-slider[data-disabled]', '.kit-color-swatches[data-disabled] .kit-color-swatches__label', dayWithItems] });
    const days = await axe.run({ include: [`[data-proof="round-serif"] ${dayWithItems}`] }, { rules: { 'label-content-name-mismatch': { enabled: false } } });
    return [...whole.violations, ...days.violations].map((violation) => `${violation.id}: ${violation.nodes.map((node) => node.target.join(' ')).join(', ')}`);
  });
  expect(violations).toEqual([]);
});

for (const story of ['bar-five-long', 'bar-footer-long']) {
  test(`navigation bar at 200% text on a phone: stays inside the window, items never overlap (${story})`, async ({ page }) => {
    await page.setViewportSize({ width: 412, height: 800 });
    await page.goto(`/iframe.html?id=components-navigation--${story}&viewMode=story&globals=mode:light;contrast:medium`);
    await page.addStyleTag({ content: 'html { font-size: 200% !important; }' });
    const items = page.locator('.kit-navigation__item');
    await expect(items).toHaveCount(5);
    await page.evaluate(() => document.fonts.ready);
    expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBeLessThanOrEqual(412);
    const boxes = await items.evaluateAll((nodes) => nodes.map((node) => node.getBoundingClientRect().toJSON() as DOMRect));
    for (const [i, box] of boxes.entries()) {
      expect(box.width).toBeGreaterThanOrEqual(48);
      if (i > 0) expect(box.left).toBeGreaterThanOrEqual(boxes[i - 1]!.right - 0.5);
    }
  });
}

test('dialog at 200% text on a phone: stays inside the window with every action reachable', async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 });
  await page.goto('/iframe.html?id=components-dialog--long-content&viewMode=story&globals=mode:light;contrast:medium');
  await page.addStyleTag({ content: 'html { font-size: 200% !important; }' });
  await expect(page.getByRole('dialog')).toBeVisible();
  await page.evaluate(() => document.fonts.ready);
  const boxes = await page.locator('.kit-dialog, .kit-dialog__actions .kit-button').evaluateAll((nodes) => nodes.map((node) => node.getBoundingClientRect().toJSON() as DOMRect));
  expect(boxes.length).toBe(3);
  for (const box of boxes) {
    expect(box.left).toBeGreaterThanOrEqual(-0.5);
    expect(box.right).toBeLessThanOrEqual(390.5);
  }
  expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBeLessThanOrEqual(390);
  const dialog = page.locator('.kit-dialog');
  expect(await dialog.evaluate((node) => node.scrollWidth - node.clientWidth)).toBeLessThanOrEqual(0);
});

for (const { story, mark, label } of [
  { story: 'components-radiogroup--default', mark: '.kit-radio__dot', label: '.kit-radio__label' },
  { story: 'components-checkbox--checked', mark: '.kit-checkbox__box', label: '.kit-checkbox__label' },
]) {
  test(`${story} at 200% text: the mark keeps its gap to the label`, async ({ page }) => {
    await page.setViewportSize({ width: 390, height: 844 });
    await page.goto(`/iframe.html?id=${story}&viewMode=story&globals=mode:light;contrast:medium`);
    await page.addStyleTag({ content: 'html { font-size: 200% !important; }' });
    await expect(page.locator(label).first()).toBeVisible();
    const gap = await page.evaluate(({ m, l }) => document.querySelector(l)!.getBoundingClientRect().left - document.querySelector(m)!.getBoundingClientRect().right, { m: mark, l: label });
    expect(gap).toBeGreaterThanOrEqual(8);
  });
}

const noSideways = async (page: Page, width: number) => expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBeLessThanOrEqual(width);

test('sheet at 200% text on a phone: a bottom sheet inside the window, actions reachable', async ({ page }) => {
  await page.emulateMedia({ reducedMotion: 'reduce' });
  await page.setViewportSize({ width: 390, height: 844 });
  await page.goto('/iframe.html?id=components-sheet--long-content&viewMode=story&globals=mode:light;contrast:medium');
  await page.addStyleTag({ content: 'html { font-size: 200% !important; }' });
  await expect(page.getByRole('dialog')).toBeVisible();
  await page.evaluate(() => document.fonts.ready);
  const boxes = await page.locator('.kit-sheet, .kit-sheet .kit-button').evaluateAll((nodes) => nodes.map((node) => node.getBoundingClientRect().toJSON() as DOMRect));
  expect(boxes.length).toBeGreaterThan(1);
  for (const box of boxes) {
    expect(box.left).toBeGreaterThanOrEqual(-0.5);
    expect(box.right).toBeLessThanOrEqual(390.5);
  }
  const sheet = page.locator('.kit-sheet');
  expect((await sheet.evaluate((node) => node.getBoundingClientRect().toJSON() as DOMRect)).bottom).toBeLessThanOrEqual(844.5);
  // Every action is reachable: scrolled into view inside the sheet, it lies within the window.
  for (const action of await page.locator('.kit-sheet__actions .kit-button').all()) {
    await action.scrollIntoViewIfNeeded();
    const box = await action.evaluate((node) => node.getBoundingClientRect().toJSON() as DOMRect);
    expect(box.top).toBeGreaterThanOrEqual(-0.5);
    expect(box.bottom).toBeLessThanOrEqual(844.5);
  }
  await noSideways(page, 390);
});

test('sheet on a wide window: a side sheet at the inline end', async ({ page }) => {
  await page.emulateMedia({ reducedMotion: 'reduce' });
  await page.setViewportSize({ width: 1280, height: 800 });
  await page.goto('/iframe.html?id=components-sheet--open&viewMode=story&globals=mode:light;contrast:medium');
  const box = await page.locator('.kit-sheet').evaluate((node) => node.getBoundingClientRect().toJSON() as DOMRect);
  expect(box.right).toBeGreaterThanOrEqual(1279);
  expect(box.width).toBeLessThan(640);
});

for (const id of ['components-tabs--scrolling', 'components-tabs--links', 'components-tabs--with-counts']) {
  test(`${id} at 200% text on a phone: the page never scrolls sideways, tabs stay targets`, async ({ page }) => {
    await page.setViewportSize({ width: 390, height: 844 });
    await page.goto(`/iframe.html?id=${id}&viewMode=story&globals=mode:light;contrast:medium`);
    await page.addStyleTag({ content: 'html { font-size: 200% !important; }' });
    await expect(page.locator('.kit-tabs__tab, .kit-tab-links__link').first()).toBeVisible();
    await page.evaluate(() => document.fonts.ready);
    await noSideways(page, 390);
    const heights = await page.locator('.kit-tabs__tab, .kit-tab-links__link').evaluateAll((nodes) => nodes.map((node) => node.getBoundingClientRect().height));
    for (const height of heights) expect(height).toBeGreaterThanOrEqual(48);
  });
}

test('large top app bar: collapses once the band scrolls away and reopens at the top', async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 });
  await page.goto('/iframe.html?id=components-largetopappbar--collapse-on-scroll&viewMode=story&globals=mode:light;contrast:medium');
  const bar = page.locator('.kit-large-top-app-bar');
  await expect(bar).toBeVisible();
  await expect(bar).not.toHaveAttribute('data-collapsed');
  const scroll = (top: number) => bar.evaluate((node, y) => node.parentElement!.scrollTo({ top: y }), top);
  await scroll(600);
  await expect(bar).toHaveAttribute('data-collapsed');
  const row = await page.locator('.kit-large-top-app-bar__bar').evaluate((node) => node.getBoundingClientRect().top - node.parentElement!.parentElement!.getBoundingClientRect().top);
  expect(Math.abs(row)).toBeLessThanOrEqual(1);
  await scroll(0);
  await expect(bar).not.toHaveAttribute('data-collapsed');
});
