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

for (const story of ['bar-five-long', 'bar-footer-long', 'bar-with-footer-menu']) {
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

for (const story of ['display', 'display-open']) {
  test(`date-time picker display at 200% text on a phone: a filled bar with a display-size figure that wraps inside it, nothing sideways (${story})`, async ({ page }) => {
    await page.setViewportSize({ width: 412, height: 900 });
    await page.goto(`/iframe.html?id=components-datetimepicker--${story}&viewMode=story&globals=mode:light;contrast:medium`);
    await page.addStyleTag({ content: 'html { font-size: 200% !important; }' });
    await page.evaluate(() => document.fonts.ready);
    expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBeLessThanOrEqual(412);
    const trigger = page.locator('.kit-date-time-picker__trigger');
    const look = await trigger.evaluate((node) => {
      const probe = document.createElement('span');
      probe.style.fontSize = 'var(--kit-sys-typescale-display-small-size)';
      document.body.append(probe);
      const display = getComputedStyle(probe).fontSize;
      probe.remove();
      return { fill: getComputedStyle(node).backgroundColor, figure: getComputedStyle(node.querySelector('.kit-date-time-picker__figure')!).fontSize, display };
    });
    expect(look.fill).not.toBe('rgba(0, 0, 0, 0)');
    expect(look.figure).toBe(look.display);
    const [bar, figure] = await Promise.all([trigger.boundingBox(), page.locator('.kit-date-time-picker__figure').boundingBox()]);
    expect(bar!.height).toBeGreaterThanOrEqual(48);
    expect(figure!.x).toBeGreaterThanOrEqual(bar!.x);
    expect(figure!.x + figure!.width).toBeLessThanOrEqual(bar!.x + bar!.width + 0.5);
    expect(await page.locator('.kit-date-time-picker__figure').evaluate((node) => node.scrollWidth <= node.clientWidth + 1)).toBe(true);
    if (story === 'display-open') {
      const dialog = page.getByRole('dialog');
      await expect(dialog.getByRole('group', { name: 'Time' })).toBeVisible();
      const box = await dialog.boundingBox();
      expect(box!.x).toBeGreaterThanOrEqual(0);
      expect(box!.x + box!.width).toBeLessThanOrEqual(412.5);
      expect(await dialog.evaluate((node) => node.scrollWidth <= node.clientWidth + 1)).toBe(true);
    }
  });
}

test('chip container token: an unchosen chip takes --kit-comp-chip-container, a chosen one keeps its selected fill', async ({ page }) => {
  await page.goto('/iframe.html?id=components-chip--filled-container&viewMode=story&globals=mode:light;contrast:medium');
  const fill = (name: string) =>
    page.getByRole('button', { name }).evaluate((node) => {
      const container = node.querySelector('.kit-chip__container') ?? node;
      const probe = document.createElement('div');
      probe.style.backgroundColor = 'var(--kit-sys-color-surface-container-low)';
      document.body.append(probe);
      const expected = getComputedStyle(probe).backgroundColor;
      probe.remove();
      return { actual: getComputedStyle(container).backgroundColor, expected };
    });
  const unread = await fill('Unread');
  expect(unread.actual).toBe(unread.expected);
  expect(unread.actual).not.toBe('rgba(0, 0, 0, 0)');
  const mine = await fill('Mine');
  expect(mine.actual).not.toBe(mine.expected);
});

for (const [width, columns] of [[1100, 12], [700, 8]] as const) {
  test(`grid row spans on a ${columns}-column grid: a tall item spans the rows of the items beside it, in DOM order`, async ({ page }) => {
    await page.setViewportSize({ width, height: 800 });
    await page.goto('/iframe.html?id=layout-grid--row-spans&viewMode=story&globals=mode:light;contrast:medium');
    const items = page.locator('.kit-grid__item');
    await expect(items).toHaveCount(4);
    const boxes = await items.evaluateAll((nodes) => nodes.map((node) => node.getBoundingClientRect().toJSON() as DOMRect));
    const [lead, wide, tall, below] = boxes as [DOMRect, DOMRect, DOMRect, DOMRect];
    if (columns === 12) {
      // lead | wide | tall in the first row; the second span 5 under wide, beside both tall items.
      expect(wide.left).toBeGreaterThan(lead.right);
      expect(tall.left).toBeGreaterThan(wide.right);
      expect(below.left).toBeCloseTo(wide.left, 0);
      expect(below.top).toBeGreaterThan(wide.bottom);
      expect(lead.bottom).toBeCloseTo(below.bottom, 0);
      expect(tall.bottom).toBeCloseTo(below.bottom, 0);
    } else {
      // lead takes the full width; then tall spans the rows of wide and the item below it.
      expect(wide.top).toBeGreaterThan(lead.bottom);
      expect(tall.left).toBeGreaterThan(wide.right);
      expect(below.left).toBeCloseTo(wide.left, 0);
      expect(tall.bottom).toBeCloseTo(below.bottom, 0);
      expect(tall.top).toBeCloseTo(wide.top, 0);
    }
  });
}

test('grid row spans on a compact grid: every item takes one row, in DOM order', async ({ page }) => {
  await page.setViewportSize({ width: 412, height: 800 });
  await page.goto('/iframe.html?id=layout-grid--row-spans&viewMode=story&globals=mode:light;contrast:medium');
  await expect(page.locator('.kit-grid__item')).toHaveCount(4);
  const boxes = await page.locator('.kit-grid__item').evaluateAll((nodes) => nodes.map((node) => node.getBoundingClientRect().toJSON() as DOMRect));
  const [lead, wide, tall, below] = boxes as [DOMRect, DOMRect, DOMRect, DOMRect];
  // lead full width; wide | tall side by side in one row; the last item alone in the next row.
  expect(wide.top).toBeGreaterThan(lead.bottom);
  expect(tall.top).toBeCloseTo(wide.top, 0);
  expect(tall.bottom).toBeCloseTo(wide.bottom, 0);
  expect(below.top).toBeGreaterThan(tall.bottom);
  expect(below.left).toBeCloseTo(wide.left, 0);
});

test('card include: an empty slot has no fill and a dashed edge; an included card a fill, a solid edge and a square check badge', async ({ page }) => {
  await page.goto('/iframe.html?id=components-card--include-as-tiles&viewMode=story&globals=mode:light;contrast:medium');
  await expect(page.getByRole('button', { name: 'Remove Notes' })).toBeVisible();
  const look = (name: string) =>
    page.getByRole('button', { name }).evaluate((node) => {
      const card = node.closest('.kit-card')!;
      const style = getComputedStyle(card);
      const box = node.getBoundingClientRect();
      return {
        fill: style.backgroundColor,
        edge: style.borderTopStyle,
        edgeWidth: style.borderTopWidth,
        corner: style.borderTopLeftRadius,
        button: { width: box.width, height: box.height, corner: getComputedStyle(node).borderTopLeftRadius },
        plus: Boolean(card.querySelector('.kit-card__plus')) && getComputedStyle(card.querySelector('.kit-card__plus')!, '::after').width !== 'auto',
      };
    });
  const empty = await look('Add Photos');
  expect(empty.fill).toBe('rgba(0, 0, 0, 0)');
  expect(empty.edge).toBe('dashed');
  expect(empty.edgeWidth).toBe('2px');
  expect(empty.plus).toBe(true);
  expect(empty.button.height).toBeGreaterThanOrEqual(48);
  const included = await look('Remove Notes');
  expect(included.fill).not.toBe('rgba(0, 0, 0, 0)');
  expect(included.edge).toBe('solid');
  expect(included.edgeWidth).toBe('2px');
  // The tiles take the 12px tile corner; the badge inside keeps the 4px house corner and a 24px+ target.
  expect(included.corner).toBe('12px');
  expect(included.button.corner).toBe('4px');
  expect(included.button.width).toBeGreaterThanOrEqual(24);
  expect(included.button.height).toBeGreaterThanOrEqual(24);
  // The badge sits inside the card's top end corner, clear of the content.
  const [badge, card, content] = await Promise.all([
    page.getByRole('button', { name: 'Remove Notes' }).boundingBox(),
    page.locator('.kit-card[data-include="included"]').boundingBox(),
    page.locator('.kit-card[data-include="included"] .kit-card__content').evaluate((node) => {
      const box = node.getBoundingClientRect();
      return { right: box.right - parseFloat(getComputedStyle(node).paddingRight) };
    }),
  ]);
  expect(badge!.x + badge!.width).toBeLessThanOrEqual(card!.x + card!.width);
  expect(badge!.y).toBeGreaterThanOrEqual(card!.y);
  expect(content.right).toBeLessThanOrEqual(badge!.x);
});

test('day marks on a wide month grid: a glyph, an icon and the text per mark, and the count', async ({ page }) => {
  await page.setViewportSize({ width: 1200, height: 900 });
  await page.goto('/iframe.html?id=components-monthgrid--with-day-marks&viewMode=story&globals=mode:light;contrast:medium');
  const day = page.locator('.kit-calendar__cell', { has: page.locator('.kit-day-marks__more') }).first();
  await expect(day).toBeVisible();
  const text = day.locator('.kit-day-marks__text').first();
  await expect(text).toBeVisible();
  await expect(day.locator('.kit-day-marks__icon').first()).toBeVisible();
  // Each status a different glyph: its clip and whether it is filled, not only its colour.
  const shapes = await page.locator('.kit-day-marks__item').evaluateAll((nodes) =>
    Object.fromEntries(
      nodes.map((node) => {
        const glyph = getComputedStyle(node.querySelector('.kit-day-marks__glyph')!);
        const fill = glyph.backgroundColor !== 'rgba(0, 0, 0, 0)' ? 'filled' : glyph.backgroundImage !== 'none' ? 'half' : 'hollow';
        return [node.getAttribute('data-status'), `${glyph.clipPath} ${fill}`];
      }),
    ),
  );
  expect(Object.keys(shapes).sort()).toEqual(['draft', 'error', 'neutral', 'success', 'warning']);
  expect(new Set(Object.values(shapes)).size).toBe(5);
});

for (const scale of [1, 2]) {
  test(`day marks at ${scale * 100}% text in a 390px window: marks collapse to glyphs, nothing overflows its cell`, async ({ page }) => {
    await page.setViewportSize({ width: 390, height: 900 });
    await page.goto('/iframe.html?id=components-monthgrid--with-day-marks&viewMode=story&globals=mode:light;contrast:medium');
    if (scale === 2) await page.addStyleTag({ content: 'html { font-size: 200% !important; }' });
    await expect(page.locator('.kit-day-marks').first()).toBeAttached();
    await page.evaluate(() => document.fonts.ready);
    expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBeLessThanOrEqual(390);
    await expect(page.locator('.kit-day-marks__text').first()).toBeHidden();
    const escaped = await page.locator('.kit-day-marks').evaluateAll((nodes) =>
      nodes.filter((node) => {
        const cell = node.closest('.kit-calendar__cell')!.getBoundingClientRect();
        return [...node.children].some((child) => {
          const box = child.getBoundingClientRect();
          return box.width > 0 && (box.left < cell.left - 0.5 || box.right > cell.right + 0.5);
        });
      }).length,
    );
    expect(escaped).toBe(0);
    if (scale === 1) {
      // Collapsed: the busiest day's glyphs sit side by side in one row, not stacked as a list.
      const tops = await page
        .locator('.kit-day-marks', { has: page.locator('.kit-day-marks__more') })
        .first()
        .locator('.kit-day-marks__glyph')
        .evaluateAll((nodes) => nodes.map((node) => Math.round(node.getBoundingClientRect().top)));
      expect(tops.length).toBeGreaterThanOrEqual(2);
      expect(tops[1]).toBe(tops[0]);
    }
  });
}

for (const [width, scale] of [[1000, 1], [412, 2]] as const) {
  test(`media grid at ${scale * 100}% text in a ${width}px window: chosen items show a ring and a filled box, boxes stay targets, nothing sideways`, async ({ page }) => {
    await page.setViewportSize({ width, height: 900 });
    await page.goto('/iframe.html?id=components-mediagrid--pick-with-order&viewMode=story&globals=mode:light;contrast:medium');
    if (scale === 2) await page.addStyleTag({ content: 'html { font-size: 200% !important; }' });
    await expect(page.getByRole('row')).toHaveCount(6);
    await page.evaluate(() => document.fonts.ready);
    expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBeLessThanOrEqual(width);
    const look = await page.getByRole('row').evaluateAll((rows) =>
      rows.map((row) => {
        const box = row.querySelector('.kit-media-grid__box')!;
        const check = row.querySelector('.kit-media-grid__check')!.getBoundingClientRect();
        return {
          selected: row.getAttribute('aria-selected') === 'true',
          ring: getComputedStyle(row.querySelector('.kit-media-grid__thumb')!, '::after').boxShadow,
          fill: getComputedStyle(box).backgroundColor,
          target: [check.width, check.height],
          square: Math.abs(row.querySelector('.kit-media-grid__thumb')!.getBoundingClientRect().width - row.querySelector('.kit-media-grid__thumb')!.getBoundingClientRect().height) < 1,
        };
      }),
    );
    const chosen = look.filter((item) => item.selected);
    const open = look.filter((item) => !item.selected);
    expect(chosen).toHaveLength(2);
    for (const item of chosen) expect(item.ring).not.toBe('none');
    for (const item of open) expect(item.ring).toBe('none');
    expect(new Set(chosen.map((item) => item.fill)).size).toBe(1);
    expect(chosen[0]!.fill).not.toBe(open[0]!.fill);
    const faded = await page.locator('.kit-media-grid__item[data-unavailable] .kit-media-grid__thumb').evaluate((node) => getComputedStyle(node).opacity);
    expect(Number(faded)).toBeLessThan(1);
    for (const item of look) {
      expect(item.target[0]).toBeGreaterThanOrEqual(24);
      expect(item.target[1]).toBeGreaterThanOrEqual(24);
      expect(item.square).toBe(true);
    }
  });
}

test('grid at 200% text in a 1100px window: the columns collapse as in a narrow window, items stack in DOM order', async ({ page }) => {
  await page.setViewportSize({ width: 1100, height: 900 });
  await page.goto('/iframe.html?id=layout-grid--row-spans&viewMode=story&globals=mode:light;contrast:medium');
  await page.addStyleTag({ content: 'html { font-size: 200% !important; }' });
  await expect(page.locator('.kit-grid__item')).toHaveCount(4);
  const [lead, wide] = await page.locator('.kit-grid__item').evaluateAll((nodes) => nodes.map((node) => node.getBoundingClientRect().toJSON() as DOMRect));
  expect(wide!.top).toBeGreaterThan(lead!.bottom);
  expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBeLessThanOrEqual(1100);
});

for (const scale of [1, 2]) {
  test(`date-time picker compact display bar with an inline description at ${scale * 100}% text in a 390px window: beside the bar, within 72px at 100%, one line, the kit face`, async ({ page }) => {
    await page.setViewportSize({ width: 390, height: 800 });
    await page.goto('/iframe.html?id=components-datetimepicker--display-compact-inline&viewMode=story&globals=mode:light;contrast:medium');
    if (scale === 2) await page.addStyleTag({ content: 'html { font-size: 200% !important; }' });
    const trigger = page.getByRole('button', { name: /^Post time / });
    await expect(trigger).toBeVisible();
    await page.evaluate(() => document.fonts.ready);
    expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBeLessThanOrEqual(390);
    const look = await page.locator('.kit-date-time-picker').evaluate((root) => {
      const probe = document.createElement('span');
      probe.style.fontFamily = 'var(--kit-sys-typescale-body-medium-font)';
      document.body.append(probe);
      const face = getComputedStyle(probe).fontFamily;
      probe.remove();
      const trigger = root.querySelector('.kit-date-time-picker__trigger')!;
      const description = root.querySelector<HTMLElement>('.kit-field__description')!;
      const line = parseFloat(getComputedStyle(description).lineHeight);
      return {
        height: root.getBoundingClientRect().height,
        bar: trigger.getBoundingClientRect().height,
        font: getComputedStyle(trigger).fontFamily,
        face,
        descriptionLines: Math.round(description.getBoundingClientRect().height / line),
        descriptionTop: description.getBoundingClientRect().top,
        barBottom: trigger.getBoundingClientRect().bottom,
      };
    });
    expect(look.font).toBe(look.face);
    expect(look.bar).toBeGreaterThanOrEqual(48);
    expect(look.descriptionLines).toBe(1);
    // The reason stays beside the bar, never wrapping under it, at any text size.
    expect(look.descriptionTop).toBeLessThan(look.barBottom);
    if (scale === 1) expect(look.height).toBeLessThanOrEqual(72);
  });
}

test('month grid today tokens: today takes the themed fill and ink, a selected today keeps the selected fill', async ({ page }) => {
  const fills = async () =>
    page.locator('.kit-calendar__cell:has(> .kit-calendar__date[data-today])').evaluate((cell) => {
      const probe = (value: string) => {
        const node = document.createElement('div');
        node.style.backgroundColor = value;
        cell.append(node);
        const color = getComputedStyle(node).backgroundColor;
        node.remove();
        return color;
      };
      return { fill: getComputedStyle(cell).backgroundColor, ink: getComputedStyle(cell).color, tertiary: probe('var(--kit-sys-color-tertiary)'), onTertiary: probe('var(--kit-sys-color-on-tertiary)'), selected: probe('var(--kit-comp-month-grid-selected-container)') };
    });
  await page.goto('/iframe.html?id=components-monthgrid--today-filled&viewMode=story&globals=mode:light;contrast:medium');
  await expect(page.locator('.kit-calendar__date[data-today]')).toBeVisible();
  const today = await fills();
  expect(today.fill).toBe(today.tertiary);
  expect(today.ink).toBe(today.onTertiary);
  await page.getByRole('button', { name: /November 20, 2026/ }).click();
  const chosen = await fills();
  expect(chosen.fill).toBe(chosen.selected);
});

const runAxe = (page: Page, include: string) =>
  page.evaluate(async (selector) => {
    type Axe = { run: (context: object, options?: object) => Promise<{ violations: { id: string; nodes: { target: string[] }[] }[] }> };
    const { axe } = window as unknown as { axe: Axe };
    let result;
    // Storybook's accessibility panel may be running axe in the same page; wait for it to finish.
    for (let attempt = 0; !result; attempt += 1) {
      try {
        result = await axe.run({ include: [selector] });
      } catch (error) {
        if (attempt > 20 || !String(error).includes('already running')) throw error;
        await new Promise((done) => setTimeout(done, 250));
      }
    }
    const { violations } = result;
    return violations.map((violation) => `${violation.id}: ${violation.nodes.map((node) => node.target.join(' ')).join(', ')}`);
  }, include);

test('month grid with day marks: no axe violations, label-in-name included', async ({ page }) => {
  await page.setViewportSize({ width: 1200, height: 900 });
  await page.goto('/iframe.html?id=components-monthgrid--with-day-marks&viewMode=story&globals=mode:light;contrast:medium');
  await expect(page.locator('.kit-day-marks__text').first()).toBeVisible();
  await page.addScriptTag({ path: axePath });
  expect(await runAxe(page, '.kit-month-grid')).toEqual([]);
});

for (const [story, field] of [
  ['components-connectedbuttongroup--disabled-with-description', '.kit-connected-button-group-field__description'],
  ['components-textfield--disabled-with-description', '.kit-field__description'],
  ['components-rating--disabled-with-description', '.kit-field__description'],
] as const) {
  test(`${story.replace('components-', '').replace('--disabled-with-description', '')} disabled on the highest surface tier: the description does not fade and keeps AA contrast`, async ({ page }) => {
    await page.goto(`/iframe.html?id=${story}&viewMode=story&globals=mode:light;contrast:medium`);
    const description = page.locator(field).first();
    await expect(description).toBeVisible();
    // A faded colour is a mix with transparent, so its computed value carries an alpha.
    expect(await description.evaluate((node) => getComputedStyle(node).color)).toMatch(/^rgb\(/);
    await page.addScriptTag({ path: axePath });
    expect(await runAxe(page, field)).toEqual([]);
  });
}

test('month grid without header: no heading or paging, the weekdays lead, the grid keeps its name', async ({ page }) => {
  await page.goto('/iframe.html?id=components-monthgrid--without-header&viewMode=story&globals=mode:light;contrast:medium');
  await expect(page.getByRole('grid')).toBeVisible();
  await expect(page.locator('.kit-calendar__header')).toHaveCount(0);
  await expect(page.getByRole('application', { name: /Schedule/ })).toBeVisible();
  const [root, weekdays] = await Promise.all([page.locator('.kit-month-grid').boundingBox(), page.locator('.kit-calendar__weekdays').boundingBox()]);
  expect(weekdays!.y - root!.y).toBeLessThan(40);
});

test('list on a band: its own container fill and a start bar on the current row', async ({ page }) => {
  await page.goto('/iframe.html?id=components-list--on-a-band&viewMode=story&globals=mode:light;contrast:medium');
  await expect(page.getByRole('button', { name: 'Weekend post' })).toBeVisible();
  const look = await page.locator('.kit-list').evaluate((list) => {
    const current = list.querySelector('.kit-list-item[data-current]')!;
    const other = list.querySelector('.kit-list-item:not([data-current])')!;
    const bar = getComputedStyle(current, '::before');
    return { fill: getComputedStyle(list).backgroundColor, band: getComputedStyle(list.parentElement!).backgroundColor, bar: bar.width, barFill: bar.backgroundColor, other: getComputedStyle(other, '::before').content };
  });
  expect(look.fill).not.toBe('rgba(0, 0, 0, 0)');
  expect(look.fill).not.toBe(look.band);
  expect(look.bar).toBe('4px');
  expect(look.barFill).not.toBe('rgba(0, 0, 0, 0)');
  expect(look.other).toBe('none');
});

test('full sheet on a phone: the whole window, no corners, the pinned block stays while the body scrolls', async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 700 });
  await page.goto('/iframe.html?id=components-sheet--full-with-pinned&viewMode=story&globals=mode:light;contrast:medium');
  const dialog = page.getByRole('dialog', { name: 'Pick from library' });
  await expect(dialog).toBeVisible();
  await page.waitForTimeout(400);
  const sheet = await page.locator('.kit-sheet').evaluate((node) => ({ box: node.getBoundingClientRect().toJSON() as DOMRect, corner: getComputedStyle(node).borderTopLeftRadius }));
  expect(sheet.box.y).toBeLessThanOrEqual(0.5);
  expect(sheet.box.height).toBeGreaterThanOrEqual(699);
  expect(sheet.corner).toBe('0px');
  const pinned = page.locator('.kit-sheet__pinned');
  const before = await pinned.boundingBox();
  await page.locator('.kit-sheet__content').evaluate((node) => node.scrollBy(0, 400));
  expect((await page.locator('.kit-sheet__content').evaluate((node) => node.scrollTop))).toBeGreaterThan(0);
  expect((await pinned.boundingBox())!.y).toBeCloseTo(before!.y, 0);
});

test('file drop inline on a band at 560px: one line within 56px, a filled button', async ({ page }) => {
  await page.setViewportSize({ width: 560, height: 400 });
  await page.goto('/iframe.html?id=components-filedrop--inline-on-a-band&viewMode=story&globals=mode:light;contrast:medium');
  const button = page.getByRole('button', { name: 'Upload', exact: true });
  await expect(button).toBeVisible();
  const [zone, buttonBox, text] = await Promise.all([page.locator('.kit-file-drop').boundingBox(), button.boundingBox(), page.getByText('Photos or videos, up to 2 GB').boundingBox()]);
  expect(zone!.height).toBeLessThanOrEqual(56);
  expect(text!.y).toBeLessThan(buttonBox!.y + buttonBox!.height);
  expect(text!.y + text!.height).toBeGreaterThan(buttonBox!.y);
  const fills = await button.evaluate((node) => {
    const probe = document.createElement('span');
    probe.style.backgroundColor = 'var(--kit-comp-button-filled-container)';
    node.append(probe);
    const filled = getComputedStyle(probe).backgroundColor;
    probe.remove();
    return { actual: getComputedStyle(node).backgroundColor, filled };
  });
  expect(fills.actual).toBe(fills.filled);
});

test('file drop actionPlacement="none": the page\'s FileButton leads its actions row, a drag over a gap lands on the region, and the drop target\'s focus rings the region (#213)', async ({ page }) => {
  await page.emulateMedia({ reducedMotion: 'reduce' });
  await page.setViewportSize({ width: 600, height: 700 });
  await page.goto('/iframe.html?id=components-filedrop--page-placed-button&viewMode=story&globals=mode:light;contrast:medium');
  const zone = page.locator('.kit-file-drop');
  const add = page.getByRole('button', { name: 'Add photo or video', exact: true });
  await expect(add).toBeVisible();
  await page.evaluate(() => document.fonts.ready);
  expect(await zone.locator('.kit-file-drop__action').count()).toBe(0);
  expect(await page.getByRole('button', { name: 'Add photo or video' }).count()).toBe(1);
  const look = await zone.evaluate((region) => {
    const field = region.querySelector('.kit-field')!.getBoundingClientRect();
    const add = [...region.querySelectorAll('button')].find((button) => button.textContent === 'Add photo or video')!;
    const row = add.parentElement!;
    const next = [...row.querySelectorAll('button')].find((button) => button !== add)!.getBoundingClientRect();
    const own = add.getBoundingClientRect();
    return { first: row.firstElementChild === add, below: own.top >= field.bottom, gap: next.left - own.right, gapPoint: { x: (own.right + next.left) / 2, y: own.top + own.height / 2 } };
  });
  expect(look.first).toBe(true);
  expect(look.below).toBe(true);
  expect(look.gap).toBeGreaterThanOrEqual(8);
  // A file dragged over the gap between the two buttons marks the whole region as the drop target.
  const inRegion = await page.evaluate(({ x, y }) => {
    const target = document.elementFromPoint(x, y)!;
    const dataTransfer = new DataTransfer();
    dataTransfer.items.add(new File(['x'], 'photo.png', { type: 'image/png' }));
    // A constructed DataTransfer allows no effect outside a real drag; a file dragged from the desktop allows all.
    Object.defineProperty(dataTransfer, 'effectAllowed', { value: 'all' });
    for (const type of ['dragenter', 'dragover']) target.dispatchEvent(new DragEvent(type, { bubbles: true, cancelable: true, clientX: x, clientY: y, dataTransfer }));
    return !!target.closest('.kit-file-drop');
  }, look.gapPoint);
  expect(inRegion).toBe(true);
  await expect(zone).toHaveAttribute('data-drop-target', 'true');
  await page.evaluate(({ x, y }) => document.elementFromPoint(x, y)!.dispatchEvent(new DragEvent('dragleave', { bubbles: true, clientX: -1, clientY: -1, dataTransfer: new DataTransfer() })), look.gapPoint);
  // Keyboard focus on the hidden drop target rings the whole region.
  await page.locator('body').click({ position: { x: 1, y: 1 } });
  let onTarget = false;
  for (let step = 0; step < 8 && !onTarget; step += 1) {
    await page.keyboard.press('Tab');
    onTarget = await page.getByRole('button', { name: 'Photos or video', exact: true }).evaluate((node) => node === document.activeElement);
  }
  expect(onTarget).toBe(true);
  await expect(zone).toHaveAttribute('data-focus-visible', 'true');
  expect(await zone.evaluate((node) => parseFloat(getComputedStyle(node).outlineWidth))).toBeGreaterThan(0);
});

test('media grid status chip: opaque, raised, on the picture, clear of the check box', async ({ page }) => {
  await page.goto('/iframe.html?id=components-mediagrid--pick-with-order&viewMode=story&globals=mode:light;contrast:medium');
  const chip = page.locator('.kit-media-grid__status');
  await expect(chip).toHaveText('In this post');
  const look = await chip.evaluate((node) => {
    const style = getComputedStyle(node);
    const thumb = node.closest('.kit-media-grid__thumb')!.getBoundingClientRect();
    const check = node.closest('.kit-media-grid__item')!.querySelector('.kit-media-grid__check')!.getBoundingClientRect();
    const box = node.getBoundingClientRect();
    return { fill: style.backgroundColor, shadow: style.boxShadow, inside: box.left >= thumb.left && box.right <= thumb.right && box.top >= thumb.top, clear: box.left >= check.right };
  });
  expect(look.fill).toMatch(/^rgb\(/);
  expect(look.shadow).not.toBe('none');
  expect(look.inside).toBe(true);
  expect(look.clear).toBe(true);
});

for (const width of [1000, 360] as const) {
  test(`media grid check in a ${width}px window: a 48px target reached by padding, the drawn box keeps 24px, no target overlaps another`, async ({ page }) => {
    await page.setViewportSize({ width, height: 900 });
    await page.goto('/iframe.html?id=components-mediagrid--pick-with-order&viewMode=story&globals=mode:light;contrast:medium');
    await expect(page.getByRole('row')).toHaveCount(6);
    await page.evaluate(() => document.fonts.ready);
    expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBeLessThanOrEqual(width);
    const look = await page.getByRole('row').evaluateAll((rows) =>
      rows.map((row) => {
        const item = row.getBoundingClientRect();
        const thumb = row.querySelector('.kit-media-grid__thumb')!.getBoundingClientRect();
        const check = row.querySelector('.kit-media-grid__check')!.getBoundingClientRect();
        const box = row.querySelector('.kit-media-grid__box')!.getBoundingClientRect();
        const status = row.querySelector('.kit-media-grid__status')?.getBoundingClientRect();
        const hit = document.elementFromPoint(check.right - 2, check.bottom - 2);
        return {
          check: { left: check.left, top: check.top, right: check.right, bottom: check.bottom },
          size: [check.width, check.height],
          box: [box.width, box.height, box.left - item.left, box.top - item.top],
          inside: check.right <= thumb.right && check.bottom <= thumb.bottom,
          clear: status ? status.left >= check.right : true,
          hitsCheck: !!hit?.closest('.kit-media-grid__check'),
        };
      }),
    );
    for (const item of look) {
      expect(item.size[0]).toBeGreaterThanOrEqual(48);
      expect(item.size[1]).toBeGreaterThanOrEqual(48);
      expect(item.box[0]).toBeCloseTo(24, 0);
      expect(item.box[1]).toBeCloseTo(24, 0);
      expect(item.box[2]).toBeCloseTo(4, 0);
      expect(item.box[3]).toBeCloseTo(4, 0);
      expect(item.inside).toBe(true);
      expect(item.clear).toBe(true);
      expect(item.hitsCheck).toBe(true);
    }
    for (const [i, a] of look.entries()) {
      for (const b of look.slice(i + 1)) {
        const apart = a.check.right <= b.check.left || b.check.right <= a.check.left || a.check.bottom <= b.check.top || b.check.bottom <= a.check.top;
        expect(apart).toBe(true);
      }
    }
  });
}

test('date-time picker compact bar beside a 158px action in a 390px window: the description gives way instead of wrapping, so it never adds height', async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 600 });
  await page.goto('/iframe.html?id=components-datetimepicker--display-compact-in-row&viewMode=story&globals=mode:light;contrast:medium');
  await expect(page.getByRole('button', { name: /^Post time / })).toBeVisible();
  await page.evaluate(() => document.fonts.ready);
  const look = await page.locator('.kit-showcase__bar-row').evaluate((row) => {
    const root = row.querySelector('.kit-date-time-picker')!.getBoundingClientRect();
    const description = row.querySelector('.kit-field__description')!.getBoundingClientRect();
    const trigger = row.querySelector('.kit-date-time-picker__trigger')!.getBoundingClientRect();
    const bar = row.querySelector('.kit-date-time-picker__bar')!.getBoundingClientRect();
    return { root: root.height, trigger: trigger.height, descriptionTop: description.top, triggerBottom: trigger.bottom, descriptionWidth: description.width, rootRight: root.right, barRight: bar.right };
  });
  expect(look.root).toBeCloseTo(look.trigger, 0);
  expect(look.descriptionTop).toBeLessThan(look.triggerBottom);
  // A description with no room keeps no gap either: the bar takes the whole width.
  if (look.descriptionWidth < 1) expect(look.rootRight - look.barRight).toBeLessThanOrEqual(0.5);
  expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBeLessThanOrEqual(390);
});

for (const [width, oneRow] of [[390, true], [300, false]] as const) {
  test(`connected button group with equal segments in a ${width}px window: ${oneRow ? 'seven weekdays in one row' : 'wraps into equal columns'}, every segment the same width and at least 48px`, async ({ page }) => {
    await page.setViewportSize({ width, height: 400 });
    await page.goto('/iframe.html?id=components-connectedbuttongroup--weekdays-equal&viewMode=story&globals=mode:light;contrast:medium');
    const segments = page.locator('.kit-connected-button');
    await expect(segments).toHaveCount(7);
    const boxes = await segments.evaluateAll((nodes) => nodes.map((node) => node.getBoundingClientRect().toJSON() as DOMRect));
    const widths = boxes.map((box) => box.width);
    expect(Math.max(...widths) - Math.min(...widths)).toBeLessThanOrEqual(1);
    for (const box of boxes) {
      expect(box.width).toBeGreaterThanOrEqual(48);
      expect(box.height).toBeGreaterThanOrEqual(48);
    }
    const rows = new Set(boxes.map((box) => Math.round(box.top))).size;
    if (oneRow) expect(rows).toBe(1);
    else expect(rows).toBeGreaterThan(1);
    expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBeLessThanOrEqual(width);
  });
}

for (const scale of [1, 2]) {
  test(`data table auto layout in a 390px window at ${scale * 100}% text: one card per row, the sorted figure first and filled, the card is its link, no sideways scroll`, async ({ page }) => {
    await page.setViewportSize({ width: 390, height: 900 });
    await page.goto('/iframe.html?id=components-datatable--stacked-when-narrow&viewMode=story&globals=mode:light;contrast:medium');
    if (scale === 2) await page.addStyleTag({ content: 'html { font-size: 200% !important; }' });
    const cards = page.getByRole('list', { name: 'Accounts' }).getByRole('listitem');
    await expect(cards).toHaveCount(6);
    await expect(page.getByRole('grid')).toHaveCount(0);
    expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBeLessThanOrEqual(390);
    const first = cards.first();
    await first.scrollIntoViewIfNeeded();
    const look = await first.evaluate((card) => {
      const box = card.getBoundingClientRect();
      const probeY = Math.min(box.bottom, window.innerHeight) - 4;
      const figures = [...card.querySelectorAll('.kit-data-table__card-figure')];
      const hit = document.elementFromPoint(box.right - 4, probeY);
      return {
        height: box.height,
        overflow: [...card.querySelectorAll('dd, dt')].some((node) => node.getBoundingClientRect().right > box.right + 0.5),
        firstSorted: figures[0]?.hasAttribute('data-sorted'),
        firstFill: getComputedStyle(figures[0]!).backgroundColor,
        otherFill: getComputedStyle(figures[1]!).backgroundColor,
        hitIsLink: Boolean(hit?.closest('.kit-data-table__card-link')) || hit === card.querySelector('.kit-data-table__card-link'),
      };
    });
    expect(look.height).toBeGreaterThanOrEqual(48);
    expect(look.overflow).toBe(false);
    expect(look.firstSorted).toBe(true);
    expect(look.firstFill).not.toBe(look.otherFill);
    expect(look.hitIsLink).toBe(true);
    // The current card keeps its sorted figure apart from its own fill.
    const current = await page.locator('.kit-data-table__card[data-current]').evaluate((card) => ({
      card: getComputedStyle(card).backgroundColor,
      sorted: getComputedStyle(card.querySelector('[data-sorted]')!).backgroundColor,
    }));
    expect(current.sorted).not.toBe(current.card);
    await page.addScriptTag({ path: axePath });
    expect(await runAxe(page, '.kit-data-table')).toEqual([]);
  });
}

test('data table auto layout in a 1200px window: the table, no cards', async ({ page }) => {
  await page.setViewportSize({ width: 1200, height: 900 });
  await page.goto('/iframe.html?id=components-datatable--stacked-when-narrow&viewMode=story&globals=mode:light;contrast:medium');
  await expect(page.getByRole('grid', { name: 'Accounts' })).toBeVisible();
  await expect(page.locator('.kit-data-table__cards')).toBeHidden();
});

for (const scale of [1, 2]) {
  test(`steps in a 220px row at ${scale * 100}% text: wraps between steps, each glyph beside its label, distinct glyph per state, no axe violations`, async ({ page }) => {
    await page.goto('/iframe.html?id=components-steps--narrow&viewMode=story&globals=mode:light;contrast:medium');
    if (scale === 2) await page.addStyleTag({ content: 'html { font-size: 200% !important; }' });
    const list = page.getByRole('list', { name: 'Reminders' });
    await expect(list).toBeVisible();
    const look = await list.evaluate((node) => {
      const row = node.getBoundingClientRect();
      const items = [...node.querySelectorAll('.kit-steps__item')].map((item) => {
        const glyph = item.querySelector('.kit-steps__glyph')!;
        const label = item.querySelector('.kit-steps__label')!.getBoundingClientRect();
        const box = glyph.getBoundingClientRect();
        const style = getComputedStyle(glyph);
        return { inside: item.getBoundingClientRect().right <= row.right + 0.5, beside: box.top < label.bottom && box.bottom > label.top, top: Math.round(item.getBoundingClientRect().top), shape: `${style.borderTopWidth} ${style.backgroundColor}` };
      });
      return { items, rows: new Set(items.map((item) => item.top)).size };
    });
    for (const item of look.items) {
      expect(item.inside).toBe(true);
      expect(item.beside).toBe(true);
    }
    expect(look.rows).toBeGreaterThan(1);
    expect(new Set(look.items.slice(1, 4).map((item) => item.shape)).size).toBe(3);
    await page.addScriptTag({ path: axePath });
    expect(await runAxe(page, '.kit-steps')).toEqual([]);
  });
}

test('day marks with repeats and planned occurrences: a repeat glyph after the text, planned marks dashed with no status glyph, a thin ring when collapsed', async ({ page }) => {
  await page.setViewportSize({ width: 1200, height: 900 });
  await page.goto('/iframe.html?id=components-monthgrid--with-repeats-and-projected&viewMode=story&globals=mode:light;contrast:medium');
  const projected = page.locator('.kit-day-marks__item[data-projected]').first();
  await expect(projected).toBeVisible();
  const wide = await projected.evaluate((node) => ({ border: getComputedStyle(node).borderTopStyle, glyph: getComputedStyle(node.querySelector('.kit-day-marks__glyph')!).display }));
  expect(wide).toEqual({ border: 'dashed', glyph: 'none' });
  const repeat = page.locator('.kit-day-marks__item:not([data-projected]) .kit-day-marks__repeat').first();
  await expect(repeat).toBeVisible();
  expect(await repeat.evaluate((node) => node.previousElementSibling?.classList.contains('kit-day-marks__text'))).toBe(true);
  await page.addScriptTag({ path: axePath });
  expect(await runAxe(page, '.kit-month-grid')).toEqual([]);
  await page.setViewportSize({ width: 390, height: 900 });
  await expect(page.locator('.kit-day-marks__text').first()).toBeHidden();
  const collapsed = await page.locator('.kit-day-marks__item[data-projected] .kit-day-marks__glyph').first().evaluate((node) => {
    const style = getComputedStyle(node);
    const neutral = document.querySelector('.kit-day-marks__item[data-status="neutral"]:not([data-projected]) .kit-day-marks__glyph');
    return { display: style.display, width: style.borderTopWidth, neutralWidth: neutral ? getComputedStyle(neutral).borderTopWidth : null };
  });
  expect(collapsed.display).not.toBe('none');
  if (collapsed.neutralWidth) expect(collapsed.width).not.toBe(collapsed.neutralWidth);
  expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBeLessThanOrEqual(390);
});

test('projected chip: a dashed outline and no fill, readable, no axe violations', async ({ page }) => {
  await page.goto('/iframe.html?id=components-chip--projected&viewMode=story&globals=mode:light;contrast:medium');
  const chip = page.locator('.kit-chip[data-status="projected"] .kit-chip__container').first();
  await expect(chip).toBeVisible();
  expect(await chip.evaluate((node) => ({ style: getComputedStyle(node).borderTopStyle, fill: getComputedStyle(node).backgroundColor }))).toEqual({ style: 'dashed', fill: 'rgba(0, 0, 0, 0)' });
  await page.addScriptTag({ path: axePath });
  expect(await runAxe(page, '.kit-showcase__row')).toEqual([]);
});

test('status chip outline: none by default, drawn by its token, a projected chip keeps its dashes (#218)', async ({ page }) => {
  const outline = (node: Element) => {
    const style = getComputedStyle(node);
    return [style.borderTopStyle, style.borderTopWidth, style.borderTopColor];
  };
  await page.goto('/iframe.html?id=components-chip--status&viewMode=story&globals=mode:light;contrast:medium');
  const plain = page.locator('.kit-chip[data-kind="status"] .kit-chip__container').first();
  expect(await plain.evaluate(outline)).toEqual(['solid', '1px', 'rgba(0, 0, 0, 0)']);
  await page.goto('/iframe.html?id=components-chip--status-outline&viewMode=story&globals=mode:light;contrast:medium');
  const chips = page.locator('.kit-chip[data-kind="status"] .kit-chip__container');
  const [style, width, color] = await chips.first().evaluate(outline);
  expect([style, width]).toEqual(['solid', '1px']);
  expect(color).not.toBe('rgba(0, 0, 0, 0)');
  expect((await chips.nth(2).evaluate(outline))[0]).toBe('dashed');
});

test('hugging segments: each as wide as its label, spare room at the row end, whole segments wrap on a phone (#219)', async ({ page }) => {
  await page.setViewportSize({ width: 1280, height: 600 });
  await page.goto('/iframe.html?id=components-connectedbuttongroup--hug&viewMode=story&globals=mode:light;contrast:medium');
  const group = page.locator('.kit-connected-button-group');
  await expect(group).toBeVisible();
  const measure = () =>
    group.evaluate((node) => {
      const row = node.getBoundingClientRect();
      return {
        rowRight: row.right,
        segments: [...node.querySelectorAll('.kit-connected-button')].map((item) => {
          const box = item.getBoundingClientRect();
          const label = item.querySelector('.kit-connected-button__label')!.getBoundingClientRect();
          const style = getComputedStyle(item);
          const start = parseFloat(style.paddingInlineStart) + parseFloat(style.borderInlineStartWidth);
          return { top: box.top, right: box.right, width: box.width, height: box.height, selected: item.hasAttribute('data-selected'), hug: Math.max(48, label.width + 2 * start) };
        }),
      };
    });
  const wide = await measure();
  expect(new Set(wide.segments.map((item) => item.top)).size).toBe(1);
  for (const item of wide.segments.filter(({ selected }) => !selected)) expect(Math.abs(item.width - item.hug)).toBeLessThanOrEqual(1);
  expect(wide.rowRight - Math.max(...wide.segments.map((item) => item.right))).toBeGreaterThan(100);
  await page.setViewportSize({ width: 390, height: 700 });
  const narrow = await measure();
  expect(new Set(narrow.segments.map((item) => item.top)).size).toBeGreaterThan(1);
  for (const [index, item] of narrow.segments.entries()) {
    expect(item.right).toBeLessThanOrEqual(narrow.rowRight + 0.5);
    expect(Math.abs(item.width - wide.segments[index]!.width)).toBeLessThanOrEqual(1);
    expect(item.height).toBeLessThanOrEqual(49);
  }
});

test('event calendar partial meter: drafts edged like a filled square, in a lighter fill, in columns and strip (#215)', async ({ page }) => {
  await page.setViewportSize({ width: 1280, height: 1000 });
  for (const story of ['partial-meter', 'partial-meter-strip']) {
    await page.goto(calendarStory(story));
    const wednesday = page.getByRole('gridcell').nth(2);
    await expect(wednesday.locator('.kit-event-calendar__meter-step[data-filled]')).toHaveCount(3);
    const partial = wednesday.locator('.kit-event-calendar__meter-step[data-partial]');
    await expect(partial).toHaveCount(1);
    const look = (node: Element) => ({ fill: getComputedStyle(node).backgroundColor, edge: getComputedStyle(node).borderTopColor, width: getComputedStyle(node).borderTopWidth });
    const full = await wednesday.locator('.kit-event-calendar__meter-step[data-filled]').first().evaluate(look);
    const light = await partial.evaluate(look);
    const empty = await wednesday.locator('.kit-event-calendar__meter-step:not([data-filled], [data-partial])').first().evaluate(look);
    expect(light.edge).toBe(full.fill);
    expect(light.width).toBe('1px');
    expect(light.fill).not.toBe(full.fill);
    expect(light.fill).not.toBe(empty.fill);
  }
});

test('listbox select: a press on the label, the padding or the value opens the list, never when disabled (#220)', async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 700 });
  const story = (id: string) => `/iframe.html?id=components-select--${id}&viewMode=story&globals=mode:light;contrast:medium`;
  await page.goto(story('with-value'));
  const field = page.locator('.kit-select__container');
  const trigger = field.getByRole('button');
  const points = async () => {
    const box = (await field.boundingBox())!;
    const label = (await field.locator('.kit-field__label').boundingBox())!;
    return [
      [label.x + label.width / 2, label.y + label.height / 2],
      [box.x + 4, box.y + 4],
      [box.x + box.width - 4, box.y + box.height - 4],
      [box.x + box.width / 2, box.y + box.height / 2],
    ] as const;
  };
  for (const [x, y] of await points()) {
    await page.mouse.click(x, y);
    await expect(page.getByRole('listbox')).toBeVisible();
    await page.keyboard.press('Escape');
    await expect(page.getByRole('listbox')).toHaveCount(0);
    await expect(trigger).toBeFocused();
  }
  await page.goto(story('disabled'));
  await expect(trigger).toBeDisabled();
  for (const [x, y] of await points()) await page.mouse.click(x, y);
  await expect(page.getByRole('listbox')).toHaveCount(0);
});

test('event calendar month steps: entries from 50rem, short weekday names from 30rem, single letters below, nothing cut off (#221)', async ({ page }) => {
  await page.setViewportSize({ width: 1280, height: 1000 });
  await page.goto(calendarStory('month'));
  const grid = page.getByRole('grid', { name: 'December 2026' });
  // Outer widths; the grid's own padding takes 8px of each.
  for (const [width, entries, short] of [[843, true, true], [808, true, true], [806, false, true], [488, false, true], [486, false, false]] as const) {
    await grid.evaluate((node, size) => {
      node.style.boxSizing = 'border-box';
      node.style.inlineSize = `${size}px`;
    }, width);
    await expect(grid.locator('.kit-event').first()).toBeVisible({ visible: entries });
    await expect(grid.locator('.kit-event-calendar__weekday-short').first()).toBeVisible({ visible: short });
    await expect(grid.locator('.kit-event-calendar__weekday-narrow').first()).toBeVisible({ visible: !short });
    const cut = await grid.locator('.kit-event-calendar__weekday-head, .kit-event-calendar__head').evaluateAll((heads) => heads.filter((head) => head.scrollWidth > head.clientWidth + 1).length);
    expect(cut).toBe(0);
    if (!entries) continue;
    // Each entry keeps its time on one line and room for its title, at the 48px target.
    const looks = await grid.locator('.kit-event').evaluateAll((items) =>
      items.map((item) => {
        const time = item.querySelector('.kit-event__time')!;
        return {
          height: item.getBoundingClientRect().height,
          timeLines: Math.round(time.getBoundingClientRect().height / parseFloat(getComputedStyle(time).lineHeight)),
          timeCut: time.scrollWidth > time.clientWidth + 1,
          title: item.querySelector('.kit-event__title')!.getBoundingClientRect().width,
        };
      }),
    );
    for (const look of looks) expect(look).toMatchObject({ height: 48, timeLines: 1, timeCut: false });
    expect(Math.min(...looks.map((look) => look.title))).toBeGreaterThanOrEqual(32);
  }
});

test('checkbox group: the label in the radio group label role, items on its start edge, item descriptions under their labels, no axe violations', async ({ page }) => {
  await page.goto('/iframe.html?id=components-checkboxgroup--default&viewMode=story&globals=mode:light;contrast:medium');
  const group = page.getByRole('group', { name: 'Post to' });
  await expect(group).toBeVisible();
  const look = await group.evaluate((node) => {
    const label = node.querySelector('.kit-field__label')!;
    const style = getComputedStyle(label);
    const root = getComputedStyle(document.documentElement);
    const first = node.querySelector('.kit-checkbox')!.getBoundingClientRect();
    return {
      size: style.fontSize,
      weight: style.fontWeight,
      expectedSize: root.getPropertyValue('--kit-sys-typescale-title-small-size').trim(),
      labelLeft: label.getBoundingClientRect().left,
      itemLeft: first.left,
    };
  });
  const px = await page.evaluate((value) => {
    const probe = document.createElement('div');
    probe.style.fontSize = value;
    document.body.append(probe);
    const size = getComputedStyle(probe).fontSize;
    probe.remove();
    return size;
  }, look.expectedSize);
  expect(look.size).toBe(px);
  expect(Math.abs(look.labelLeft - look.itemLeft)).toBeLessThanOrEqual(1);
  await page.addScriptTag({ path: axePath });
  expect(await runAxe(page, '.kit-checkbox-group')).toEqual([]);
});

test('top app bar with titleWrap at 200% text in a 390px window: every word of the title shows whole, the bar grows, the actions stay in the window', async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 });
  await page.goto('/iframe.html?id=components-topappbar--wrapping-title&viewMode=story&globals=mode:light;contrast:medium');
  await page.addStyleTag({ content: 'html { font-size: 200% !important; }' });
  const title = page.getByRole('heading', { level: 1, name: 'Scheduled posts' });
  await expect(title).toBeVisible();
  await page.evaluate(() => document.fonts.ready);
  const look = await title.evaluate((node) => {
    const bar = node.closest('.kit-top-app-bar')!;
    const range = document.createRange();
    range.selectNodeContents(node);
    const text = range.getBoundingClientRect();
    const box = node.getBoundingClientRect();
    // A word split across lines has more than one box.
    const words = node.textContent!.split(' ');
    const textNode = [...node.childNodes].find((child) => child.nodeType === Node.TEXT_NODE)!;
    let offset = 0;
    const split = words.filter((word) => {
      const wordRange = document.createRange();
      wordRange.setStart(textNode, offset);
      wordRange.setEnd(textNode, offset + word.length);
      offset += word.length + 1;
      return new Set([...wordRange.getClientRects()].map((rect) => Math.round(rect.top))).size > 1;
    });
    return { clipped: node.scrollWidth > node.clientWidth + 1 || text.right > box.right + 1, split, bar: bar.getBoundingClientRect().height, rowHeight: parseFloat(getComputedStyle(bar).minBlockSize) };
  });
  expect(look.clipped).toBe(false);
  expect(look.split).toEqual([]);
  expect(look.bar).toBeGreaterThan(look.rowHeight);
  for (const name of ['Back', 'Search', 'More actions']) {
    const box = await page.getByRole('button', { name }).boundingBox();
    expect(box!.x + box!.width).toBeLessThanOrEqual(390.5);
  }
  expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBeLessThanOrEqual(390);
});

for (const scale of [1, 2]) {
  test(`timeline in a narrow card at ${scale * 100}% text: an unbroken rail through every node and connector, a different marker per state, nothing overflows, no axe violations`, async ({ page }) => {
    await page.setViewportSize({ width: 390, height: 1400 });
    await page.goto('/iframe.html?id=components-timeline--with-fields&viewMode=story&globals=mode:light;contrast:medium');
    if (scale === 2) await page.addStyleTag({ content: 'html { font-size: 200% !important; }' });
    const list = page.getByRole('list', { name: 'Follow-ups' });
    await expect(list).toBeVisible();
    await page.evaluate(() => document.fonts.ready);
    const look = await list.evaluate((node) => {
      const visible = [...node.querySelectorAll('.kit-timeline__line, .kit-timeline__rail--connector, .kit-timeline__marker')]
        .filter((part) => getComputedStyle(part).visibility !== 'hidden' && part.getBoundingClientRect().height > 0)
        .map((part) => part.getBoundingClientRect())
        .sort((a, b) => a.top - b.top);
      const gaps = visible.slice(1).map((box, index) => box.top - visible[index]!.bottom);
      const markers = [...node.querySelectorAll('.kit-timeline__marker')].map((marker) => {
        const style = getComputedStyle(marker);
        return `${style.borderTopWidth} ${style.backgroundColor} ${style.backgroundImage} ${style.borderTopLeftRadius}`;
      });
      // Every marker paints something: a ring its border, the others a fill or the end bar.
      const painted = [...node.querySelectorAll('.kit-timeline__marker')].every((marker) => {
        const style = getComputedStyle(marker);
        return style.borderTopWidth !== '0px' || style.backgroundColor !== 'rgba(0, 0, 0, 0)' || style.backgroundImage !== 'none';
      });
      const box = node.getBoundingClientRect();
      const overflow = [...node.querySelectorAll('.kit-timeline__body *, .kit-timeline__connector *')].some((child) => child.getBoundingClientRect().right > box.right + 0.5);
      return { maxGap: Math.max(...gaps), markers, painted, overflow, centres: [...new Set(visible.map((part) => Math.round(part.left + part.width / 2)))].length };
    });
    expect(look.maxGap).toBeLessThanOrEqual(1);
    expect(look.centres).toBe(1);
    expect(new Set(look.markers).size).toBe(4);
    expect(look.painted).toBe(true);
    expect(look.overflow).toBe(false);
    expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBeLessThanOrEqual(390);
    await page.addScriptTag({ path: axePath });
    expect(await runAxe(page, '.kit-timeline')).toEqual([]);
  });
}

test('chip group at 200% text in a 390px window: four chips and "+5 more", then all nine wrapping in place, nothing sideways, no axe violations', async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 1400 });
  await page.goto('/iframe.html?id=components-chipgroup--folded&viewMode=story&globals=mode:light;contrast:medium');
  await page.addStyleTag({ content: 'html { font-size: 200% !important; }' });
  const list = page.getByRole('list', { name: 'Accounts' });
  await expect(list.getByRole('listitem')).toHaveCount(4);
  const toggle = page.getByRole('button', { name: '+5 more' });
  const target = await toggle.boundingBox();
  expect(target!.height).toBeGreaterThanOrEqual(48);
  await toggle.click();
  await expect(list.getByRole('listitem')).toHaveCount(9);
  const box = await list.boundingBox();
  const right = await list.getByRole('listitem').evaluateAll((items) => Math.max(...items.map((item) => item.getBoundingClientRect().right)));
  expect(right).toBeLessThanOrEqual(box!.x + box!.width + 0.5);
  expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBeLessThanOrEqual(390);
  await page.addScriptTag({ path: axePath });
  expect(await runAxe(page, '.kit-chip-group')).toEqual([]);
});

for (const scale of [1, 2]) {
  test(`tab links as primary navigation at ${scale * 100}% text on a phone: the current tab starts in view, the cut edge fades, the start button pages the row, tabs stay one line and at least 48px, no axe violations`, async ({ page }) => {
    await page.setViewportSize({ width: 390, height: 600 });
    await page.goto('/iframe.html?id=components-tabs--links-as-navigation&viewMode=story&globals=mode:light;contrast:medium');
    if (scale === 2) await page.addStyleTag({ content: 'html { font-size: 200% !important; }' });
    const nav = page.getByRole('navigation', { name: 'Main' });
    await expect(nav).toBeVisible();
    await page.evaluate(() => document.fonts.ready);
    const row = nav.locator('.kit-tab-links__row');
    const look = await nav.evaluate((node) => {
      const list = node.querySelector('ul')!;
      const box = list.getBoundingClientRect();
      const current = node.querySelector('[aria-current="page"]')!.getBoundingClientRect();
      const fade = parseFloat(getComputedStyle(list).scrollPaddingInlineStart);
      const tabs = [...node.querySelectorAll('.kit-tabs__tab')].map((tab) => {
        const label = tab.querySelector('.kit-tabs__label')!;
        const lineHeight = parseFloat(getComputedStyle(label).lineHeight);
        return { height: tab.getBoundingClientRect().height, labelLines: Math.round(label.getBoundingClientRect().height / lineHeight), lineHeight };
      });
      return { inView: current.left >= box.left + fade - 1 && current.right <= box.right - fade + 1, mask: getComputedStyle(list).maskImage, tabs, scrolled: list.scrollLeft };
    });
    expect(look.inView).toBe(true);
    expect(look.scrolled).toBeGreaterThan(0);
    for (const tab of look.tabs) {
      expect(tab.labelLines).toBe(1);
      expect(tab.height).toBeGreaterThanOrEqual(Math.max(48, tab.lineHeight + 8) - 0.5);
    }
    await expect(row).toHaveAttribute('data-overflow-start', 'true');
    expect(look.mask).toContain('linear-gradient');
    // The divider runs the row's whole width, under the fade and the buttons.
    const divider = await row.evaluate((node) => {
      const box = node.getBoundingClientRect();
      const y = box.bottom - 0.5;
      return [box.left + 2, box.left + box.width / 2, box.right - 2].map((x) => document.elementFromPoint(x, y)?.closest('.kit-tab-links__row') === node && getComputedStyle(node.querySelector('ul')!).backgroundColor);
    });
    expect(divider).toEqual(['rgba(0, 0, 0, 0)', 'rgba(0, 0, 0, 0)', 'rgba(0, 0, 0, 0)']);
    const start = row.locator('.kit-tab-links__scroll[data-toward="start"]');
    await expect(start).toBeVisible();
    const before = await nav.locator('ul').evaluate((list) => list.scrollLeft);
    await start.click();
    await expect.poll(() => nav.locator('ul').evaluate((list) => list.scrollLeft)).toBeLessThan(before);
    await expect(page.getByRole('button')).toHaveCount(0);
    expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBeLessThanOrEqual(390);
    await page.addScriptTag({ path: axePath });
    expect(await runAxe(page, '.kit-tab-links')).toEqual([]);
    if (scale === 2) {
      // Past 200% the line outgrows the 48px floor: the tab is still its line plus 8px.
      await page.addStyleTag({ content: 'html { font-size: 300% !important; }' });
      const heights = await nav.locator('.kit-tabs__tab').evaluateAll((tabs) =>
        tabs.map((tab) => tab.getBoundingClientRect().height - parseFloat(getComputedStyle(tab.querySelector('.kit-tabs__label')!).lineHeight)),
      );
      for (const extra of heights) expect(extra).toBeGreaterThanOrEqual(7.5);
    }
  });
}

test('top app bar label title hides below 24rem and shows whole above it; it is never a heading', async ({ page }) => {
  for (const [width, shown] of [[320, false], [900, true]] as const) {
    await page.setViewportSize({ width, height: 400 });
    await page.goto('/iframe.html?id=components-topappbar--label-title&viewMode=story&globals=mode:light;contrast:medium');
    const title = page.locator('.kit-top-app-bar__title');
    await expect(title).toHaveText('Week of 7 December');
    await expect(page.getByRole('heading')).toHaveCount(0);
    const look = await title.evaluate((node) => ({ width: node.getBoundingClientRect().width, clipped: node.scrollWidth > node.clientWidth + 1 }));
    if (shown) {
      expect(look.width).toBeGreaterThan(0);
      expect(look.clipped).toBe(false);
    } else {
      expect(look.width).toBe(0);
    }
    for (const name of ['Back', 'Search', 'More actions']) {
      const box = await page.getByRole('button', { name }).boundingBox();
      expect(box!.x + box!.width).toBeLessThanOrEqual(width + 0.5);
    }
    // The actions keep to the bar's end whether or not the title shows.
    const bar = (await page.locator('.kit-top-app-bar').boundingBox())!;
    const more = (await page.getByRole('button', { name: 'More actions' }).boundingBox())!;
    expect(bar.x + bar.width - (more.x + more.width)).toBeLessThan(32);
  }
});

const calendarStory = (id: string) => `/iframe.html?id=components-eventcalendar--${id}&viewMode=story&globals=mode:light;contrast:medium`;

test('event calendar week columns: seven days, the meter on one scale, today by word and outline, Thursday capped with View all, empty Sunday, 48px entries, no axe violations', async ({ page }) => {
  await page.setViewportSize({ width: 1280, height: 1000 });
  await page.goto(calendarStory('week'));
  const grid = page.getByRole('grid', { name: 'Week of 7 December' });
  await expect(grid).toHaveAttribute('data-layout', 'columns');
  const days = grid.getByRole('gridcell');
  await expect(days).toHaveCount(7);
  const filled = await days.evaluateAll((cells) => cells.map((cell) => cell.querySelectorAll('.kit-event-calendar__meter-step[data-filled]').length));
  const steps = await days.evaluateAll((cells) => cells.map((cell) => cell.querySelectorAll('.kit-event-calendar__meter-step').length));
  expect(filled).toEqual([1, 2, 4, 10, 2, 1, 0]);
  expect(steps).toEqual([10, 10, 10, 10, 10, 10, 0]);
  const today = days.nth(2);
  await expect(today.getByRole('button', { name: /Today/ })).toHaveAttribute('aria-current', 'date');
  await expect(today).toContainText('Today');
  expect(await today.evaluate((cell) => getComputedStyle(cell).outlineWidth)).toBe('2px');
  const thursday = days.nth(3);
  await expect(thursday.locator('.kit-event')).toHaveCount(5);
  await expect(thursday.getByRole('button', { name: 'View all 11 posts' })).toBeVisible();
  await expect(days.nth(6)).toContainText('Nothing planned');
  const heights = await grid.locator('.kit-event, .kit-event-calendar__overflow, .kit-event-calendar__head').evaluateAll((items) => items.map((item) => item.getBoundingClientRect().height));
  expect(Math.min(...heights)).toBeGreaterThanOrEqual(48);
  await page.addScriptTag({ path: axePath });
  expect(await runAxe(page, '.kit-event-calendar')).toEqual([]);
});

for (const [name, width, scale] of [['a phone', 390, 1], ['200% text', 1280, 2]] as const) {
  test(`event calendar week on ${name}: the strip, cells at least 44 by 64 and 8px apart, a press selects the day, nothing sideways, no axe violations`, async ({ page }) => {
    await page.setViewportSize({ width, height: 900 });
    await page.goto(calendarStory('week'));
    if (scale === 2) await page.addStyleTag({ content: 'html { font-size: 200% !important; }' });
    const grid = page.getByRole('grid', { name: 'Week of 7 December' });
    await expect(grid).toHaveAttribute('data-layout', 'strip');
    await expect(grid.locator('.kit-event')).toHaveCount(0);
    const sizes = await grid.locator('.kit-event-calendar__head').evaluateAll((heads) => heads.map((head) => [head.getBoundingClientRect().width, head.getBoundingClientRect().height]));
    // 8px gaps win over 48px cells on a phone (the spacing rule never squeezes gaps); 44px is still well over the target floor.
    for (const [w, h] of sizes) {
      expect(w).toBeGreaterThanOrEqual(44);
      expect(h).toBeGreaterThanOrEqual(64);
    }
    // At least 8px between neighbouring day targets (#209).
    const edges = await grid.locator('.kit-event-calendar__head').evaluateAll((heads) => heads.map((head) => [head.getBoundingClientRect().left, head.getBoundingClientRect().right]));
    const gaps = edges.slice(1).map((edge, index) => edge[0]! - edges[index]![1]!);
    expect(Math.min(...gaps)).toBeGreaterThanOrEqual(7.5);
    await grid.getByRole('button', { name: /December 12/ }).click();
    await expect(grid.getByRole('gridcell').nth(5)).toHaveAttribute('aria-selected', 'true');
    expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBeLessThanOrEqual(width);
    await page.addScriptTag({ path: axePath });
    expect(await runAxe(page, '.kit-event-calendar')).toEqual([]);
  });
}

test('event calendar month: the five weeks December spans, outside days marked, two entries and +9 more, keyboard moves by day, week and month and Tab enters the day, no axe violations', async ({ page }) => {
  await page.setViewportSize({ width: 1280, height: 1100 });
  await page.goto(calendarStory('month'));
  const grid = page.getByRole('grid', { name: 'December 2026' });
  await expect(grid.locator('.kit-event-calendar__row')).toHaveCount(5);
  await expect(grid.locator('[data-outside]')).toHaveCount(4);
  const thursday = grid.getByRole('gridcell').filter({ has: page.getByRole('button', { name: /December 10/ }) });
  await expect(thursday.locator('.kit-event')).toHaveCount(2);
  await expect(thursday.getByRole('button', { name: '+9 more' })).toBeVisible();
  await page.addScriptTag({ path: axePath });
  expect(await runAxe(page, '.kit-event-calendar')).toEqual([]);
  // The selected day (15th, after the story's own press) holds the grid's one tab stop.
  await page.mouse.click(2, 2);
  await page.keyboard.press('Tab');
  await expect(page.getByRole('button', { name: /December 15/ })).toBeFocused();
  await page.keyboard.press('ArrowRight');
  await expect(page.getByRole('button', { name: /December 16/ })).toBeFocused();
  await page.keyboard.press('ArrowUp');
  await expect(page.getByRole('button', { name: /December 9/ })).toBeFocused();
  await page.keyboard.press('End');
  await expect(page.getByRole('button', { name: /December 13/ })).toBeFocused();
  await page.keyboard.press('Home');
  await expect(page.getByRole('button', { name: /December 7/ })).toBeFocused();
  await page.keyboard.press('Tab');
  await expect(page.getByRole('link', { name: /Holiday hours/ })).toBeFocused();
  await page.keyboard.press('Shift+Tab');
  await page.keyboard.press('PageDown');
  await expect(page.getByRole('button', { name: /January 7/ })).toBeFocused();
});

test('event calendar month at 200% text in a 390px window: seven columns of at least 36px and 8px apart, counts and glyphs instead of entries, nothing sideways, no axe violations', async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 1400 });
  await page.goto(calendarStory('month'));
  // A phone calendar spans the window; Storybook's own 1rem frame padding would not be there.
  await page.addStyleTag({ content: 'html { font-size: 200% !important; } .sb-main-padded { padding: 0 !important; }' });
  const grid = page.getByRole('grid', { name: 'December 2026' });
  await expect(grid).toBeVisible();
  await expect(grid.locator('.kit-event:visible')).toHaveCount(0);
  const heads = await grid.locator('.kit-event-calendar__head').evaluateAll((items) => items.map((item) => [item.getBoundingClientRect().width, item.getBoundingClientRect().height]));
  expect(heads).toHaveLength(35);
  for (const [w, h] of heads) {
    expect(w).toBeGreaterThanOrEqual(36);
    expect(h).toBeGreaterThanOrEqual(48);
  }
  // Each day's button fills its cell, so today's fill and the selection cover the whole cell; outside days have no cell.
  const fills = await grid.locator('.kit-event-calendar__day').evaluateAll((days) => days.map((day) => day.getBoundingClientRect().bottom - day.querySelector('.kit-event-calendar__head')!.getBoundingClientRect().bottom));
  expect(Math.max(...fills)).toBeLessThanOrEqual(1);
  const outside = await grid.locator('.kit-event-calendar__day[data-outside]').first().evaluate((day) => getComputedStyle(day).backgroundColor);
  expect(outside).toBe('rgba(0, 0, 0, 0)');
  const lefts = await grid.locator('.kit-event-calendar__row').first().locator('.kit-event-calendar__head').evaluateAll((items) => items.map((item) => [item.getBoundingClientRect().left, item.getBoundingClientRect().right]));
  const gaps = lefts.slice(1).map((edge, index) => edge[0]! - lefts[index]![1]!);
  expect(Math.min(...gaps)).toBeGreaterThanOrEqual(7.5);
  const second = grid.getByRole('gridcell').filter({ has: page.getByRole('button', { name: /December 2,/ }) });
  await expect(second.locator('.kit-event-calendar__glyph[data-status="attention"]')).toBeVisible();
  await expect(second.locator('.kit-event-calendar__count')).toHaveText('1');
  expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBeLessThanOrEqual(390);
  await page.addScriptTag({ path: axePath });
  expect(await runAxe(page, '.kit-event-calendar')).toEqual([]);
});

const runAxeWcag = (page: Page, include: string) =>
  page.evaluate(async (selector) => {
    type Axe = { run: (context: object, options?: object) => Promise<{ violations: { id: string; nodes: { target: string[] }[] }[] }> };
    const { axe } = window as unknown as { axe: Axe };
    const options = { runOnly: { type: 'tag', values: ['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa', 'wcag22aa'] } };
    let result;
    // Storybook's accessibility panel may be running axe in the same page; wait for it to finish.
    for (let attempt = 0; !result; attempt += 1) {
      try {
        result = await axe.run({ include: [selector] }, options);
      } catch (error) {
        if (attempt > 20 || !String(error).includes('already running')) throw error;
        await new Promise((done) => setTimeout(done, 250));
      }
    }
    const { violations } = result;
    return violations.map((violation) => `${violation.id}: ${violation.nodes.map((node) => node.target.join(' ')).join(', ')}`);
  }, include);

test('event calendar hour grid: every slot a named target of at least 24 by 24, scrolled to 8 AM inside itself, no axe violations', async ({ page }) => {
  await page.setViewportSize({ width: 1280, height: 900 });
  await page.goto(calendarStory('week-hours'));
  const grid = page.getByRole('grid', { name: 'Week of 7 December' });
  await expect(grid).toHaveAttribute('data-layout', 'hours');
  await expect(grid.getByRole('columnheader')).toHaveCount(7);
  const slots = grid.locator('.kit-event-calendar__slot-target');
  await expect(slots).toHaveCount(7 * 26);
  const targets = await slots.evaluateAll((nodes) => nodes.map((node) => ({ name: node.getAttribute('aria-label') ?? '', ...(node.getBoundingClientRect().toJSON() as DOMRect) })));
  expect(targets.filter((target) => target.width < 24 || target.height < 24)).toEqual([]);
  expect(targets.filter((target) => !/^(Monday|Tuesday|Wednesday|Thursday|Friday|Saturday|Sunday) \d{1,2}:\d{2}\s?[AP]M(, empty)?$/.test(target.name))).toEqual([]);
  await expect(grid.getByRole('button', { name: 'Tuesday 9:30 AM, empty' })).toBeVisible();
  // Scrolled to 8 AM inside the grid's own scroller, under the sticky heads; the page itself never scrolled.
  const eight = await grid.getByRole('rowheader', { name: '8:00 AM' }).boundingBox();
  const head = await grid.getByRole('columnheader').first().boundingBox();
  expect(Math.abs(eight!.y - (head!.y + head!.height))).toBeLessThanOrEqual(4);
  expect(await grid.evaluate((node) => node.scrollTop)).toBeGreaterThan(0);
  expect(await page.evaluate(() => window.scrollY)).toBe(0);
  // Its hidden half-hour labels stay inside the scroller, so the page is no taller than the calendar (#207).
  const pageHeight = await page.evaluate(() => document.documentElement.scrollHeight);
  const gridBottom = await grid.evaluate((node) => node.getBoundingClientRect().bottom + window.scrollY);
  expect(pageHeight).toBeLessThanOrEqual(Math.max(900, Math.ceil(gridBottom) + 64));
  await page.addScriptTag({ path: axePath });
  expect(await runAxeWcag(page, '.kit-event-calendar')).toEqual([]);
});

test('event calendar hour grid: entries at one time sit side by side without overlap; the untimed one sits in the all-day row', async ({ page }) => {
  await page.setViewportSize({ width: 1280, height: 900 });
  await page.goto(calendarStory('overlapping-entries'));
  const grid = page.getByRole('grid', { name: 'Week of 7 December' });
  const slot = grid.getByRole('button', { name: 'Tuesday 9:00 AM', exact: true }).locator('xpath=..');
  await expect(slot.locator('.kit-event')).toHaveCount(2);
  const boxes = await slot.locator('.kit-event').evaluateAll((nodes) => nodes.map((node) => node.getBoundingClientRect().toJSON() as DOMRect));
  expect(boxes).toHaveLength(2);
  const [first, second] = boxes as [DOMRect, DOMRect];
  expect(Math.abs(first.top - second.top)).toBeLessThanOrEqual(1);
  expect(first.right).toBeLessThanOrEqual(second.left);
  const cell = (await slot.boundingBox())!;
  for (const box of boxes) {
    expect(box.left).toBeGreaterThanOrEqual(cell.x - 0.5);
    expect(box.right).toBeLessThanOrEqual(cell.x + cell.width + 0.5);
    expect(box.bottom).toBeLessThanOrEqual(cell.y + cell.height + 0.5);
  }
  await expect(grid.locator('.kit-event-calendar__all-day').filter({ hasText: 'Market stall all weekend' })).toHaveCount(1);
});

test('event calendar hour grid: the now line crosses today at 2:40 PM, a third through its slot, and nowhere else', async ({ page }) => {
  await page.setViewportSize({ width: 1280, height: 900 });
  await page.goto(calendarStory('week-hours'));
  const grid = page.getByRole('grid', { name: 'Week of 7 December' });
  const now = grid.locator('.kit-event-calendar__now');
  await expect(now).toHaveCount(1);
  await now.scrollIntoViewIfNeeded();
  const slot = grid.getByRole('button', { name: /^Wednesday 2:30 PM/ }).locator('xpath=..');
  await expect(slot.locator('.kit-event-calendar__now')).toHaveCount(1);
  const line = (await now.boundingBox())!;
  const cell = (await slot.boundingBox())!;
  const today = (await grid.getByRole('columnheader').nth(2).boundingBox())!;
  expect(Math.abs(line.x - today.x)).toBeLessThanOrEqual(1);
  expect(Math.abs(line.width - today.width)).toBeLessThanOrEqual(1);
  expect(Math.abs(line.y - (cell.y + cell.height / 3))).toBeLessThanOrEqual(2);
  expect(line.height).toBeGreaterThanOrEqual(2);
});

test('event calendar hour grid keyboard move: Move, arrows choose a slot, Enter drops it there; Escape cancels and returns to Move', async ({ page }) => {
  await page.setViewportSize({ width: 1280, height: 900 });
  await page.goto(calendarStory('keyboard-move'));
  const grid = page.getByRole('grid', { name: 'Week of 7 December' });
  const log = page.locator('[data-proof="hour-calendar-log"]');
  await expect(grid.getByRole('button', { name: 'Move Ovens on since 4.' })).toHaveCount(0);
  const move = grid.getByRole('button', { name: 'Move Sourdough is back Saturday. Pre-order by Friday noon.' });
  await move.focus();
  await page.keyboard.press('Enter');
  await expect(grid.getByRole('button', { name: 'Wednesday 12:00 PM', exact: true })).toBeFocused();
  await page.keyboard.press('ArrowUp');
  await page.keyboard.press('ArrowRight');
  const target = grid.getByRole('button', { name: 'Thursday 11:30 AM, empty' });
  await expect(target).toBeFocused();
  await expect(target.locator('xpath=..')).toHaveAttribute('data-drop-target');
  await page.keyboard.press('Escape');
  await expect(move).toBeFocused();
  await expect(log).toHaveText('Slot: none. Moved: none.');
  await expect(grid.locator('[data-drop-target]')).toHaveCount(0);

  await page.keyboard.press('Enter');
  await page.keyboard.press('ArrowDown');
  await page.keyboard.press('Enter');
  await expect(log).toHaveText('Slot: none. Moved: 9-720 to 2026-12-09T12:30:00.');
  await expect(grid.getByRole('button', { name: 'Wednesday 12:30 PM', exact: true }).locator('xpath=..')).toContainText('Sourdough is back');
});

test('event calendar hour grid pointer drag: an entry dragged to another slot moves there', async ({ page }) => {
  await page.setViewportSize({ width: 1280, height: 900 });
  await page.goto(calendarStory('drag-to-move'));
  const grid = page.getByRole('grid', { name: 'Week of 7 December' });
  const log = page.locator('[data-proof="hour-calendar-log"]');
  const entry = grid.getByRole('link', { name: /Holiday market at Old Town/ });
  const target = grid.getByRole('button', { name: 'Sunday 9:30 AM, empty' });
  await expect(entry).toBeInViewport({ ratio: 1 });
  await expect(target).toBeInViewport({ ratio: 1 });
  const from = (await entry.boundingBox())!;
  const to = (await target.boundingBox())!;
  await page.mouse.move(from.x + from.width / 2, from.y + from.height / 2);
  await page.mouse.down();
  await page.mouse.move(from.x + from.width / 2, from.y + from.height / 2 + 10, { steps: 4 });
  await page.mouse.move(to.x + to.width / 2, to.y + to.height / 2, { steps: 12 });
  await page.mouse.up();
  await expect(log).toHaveText('Slot: none. Moved: 12-540 to 2026-12-13T09:30:00.');
  await expect(grid.getByRole('button', { name: 'Sunday 9:30 AM', exact: true }).locator('xpath=..')).toContainText('Holiday market');
});

for (const [name, story, width, scale] of [['a phone', 'hours-phone-fallback', 390, 1], ['200% text', 'week-hours', 1280, 2]] as const) {
  test(`event calendar hour grid on ${name}: the week falls back to the strip, nothing sideways, no axe violations`, async ({ page }) => {
    await page.setViewportSize({ width, height: 900 });
    await page.goto(calendarStory(story));
    if (scale === 2) await page.addStyleTag({ content: 'html { font-size: 200% !important; }' });
    const grid = page.getByRole('grid', { name: 'Week of 7 December' });
    await expect(grid).toHaveAttribute('data-layout', 'strip');
    await expect(grid.locator('.kit-event-calendar__slot')).toHaveCount(0);
    await expect(grid.getByRole('gridcell')).toHaveCount(7);
    expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBeLessThanOrEqual(width);
    await page.addScriptTag({ path: axePath });
    expect(await runAxeWcag(page, '.kit-event-calendar')).toEqual([]);
  });
}

const agendaStory = (id: string) => `/iframe.html?id=components-agenda--${id}&viewMode=story&globals=mode:light;contrast:medium`;

test('agenda: today at the top on mount, an unbroken spine, the now line between earlier and later rows, earlier rows in secondary ink, 48px rows, no axe violations', async ({ page }) => {
  await page.setViewportSize({ width: 1280, height: 900 });
  await page.goto(agendaStory('default'));
  const today = page.getByRole('heading', { level: 3, name: /Wednesday 9 December/ });
  await expect(today).toContainText('Today');
  await expect.poll(async () => Math.abs((await today.boundingBox())!.y)).toBeLessThan(24);
  const days = page.locator('.kit-agenda__day, .kit-agenda__run');
  const look = await days.evaluateAll((sections) => {
    const gaps = sections.slice(1).map((section, index) => section.getBoundingClientRect().top - sections[index]!.getBoundingClientRect().bottom);
    const runs = [...document.querySelectorAll('.kit-agenda__run')].length;
    const todayNode = document.querySelector('.kit-agenda__day[data-today] .kit-agenda__node')!;
    return { gaps, runs, ring: getComputedStyle(todayNode).outlineWidth };
  });
  // Days and empty-run lines stack edge to edge, so the spine drawn in each never breaks.
  for (const gap of look.gaps) expect(Math.abs(gap)).toBeLessThanOrEqual(1);
  expect(look.ring).toBe('2px');
  const todayRows = page.locator('.kit-agenda__day[data-today] .kit-agenda__rows > li');
  await expect(todayRows.nth(2)).toHaveClass(/kit-agenda__now/);
  await expect(todayRows.nth(2)).toHaveText('Now 2:40 PM');
  const inks = await todayRows.evaluateAll((items) => items.filter((item) => item.querySelector('.kit-event')).map((item) => [item.hasAttribute('data-past'), getComputedStyle(item.querySelector('.kit-event')!).color]));
  expect(inks.map(([past]) => past)).toEqual([true, true, false, false]);
  expect(inks[0]![1]).not.toBe(inks[2]![1]);
  const heights = await page.locator('.kit-agenda .kit-event').evaluateAll((rows) => rows.map((row) => row.getBoundingClientRect().height));
  expect(Math.min(...heights)).toBeGreaterThanOrEqual(48);
  await page.addScriptTag({ path: axePath });
  expect(await runAxe(page, '.kit-agenda')).toEqual([]);
});

test('agenda: loading earlier days keeps what is on screen exactly where it was, and announces them', async ({ page }) => {
  // Loading starts only from the button here: an observer that never fires holds back the automatic load.
  await page.addInitScript(() => {
    window.IntersectionObserver = class {
      observe() {}
      disconnect() {}
    } as unknown as typeof IntersectionObserver;
  });
  await page.setViewportSize({ width: 1280, height: 700 });
  await page.goto(agendaStory('default'));
  const first = page.getByRole('heading', { level: 3, name: /Wednesday 2 December/ });
  await expect(page.getByRole('heading', { level: 3, name: /Wednesday 9 December/ })).toBeInViewport();
  await page.evaluate(() => window.scrollTo(0, 0));
  const before = (await first.boundingBox())!.y;
  await page.getByRole('button', { name: 'Load earlier' }).click();
  await expect(page.getByRole('heading', { level: 3, name: /Tuesday 1 December/ })).toBeAttached();
  expect(Math.abs((await first.boundingBox())!.y - before)).toBeLessThanOrEqual(1);
  expect(await page.evaluate(() => window.scrollY)).toBeGreaterThan(0);
  await expect(page.locator('.kit-agenda [aria-live="polite"]')).toHaveText('Loaded 2 earlier days');
  await expect(page.getByText('Nothing earlier')).toBeAttached();
});

test('agenda keyboard and jump: one row in the tab order, arrows and Home and End move between rows, and Jump to today returns', async ({ page }) => {
  await page.setViewportSize({ width: 1280, height: 700 });
  await page.goto(agendaStory('default'));
  await expect(page.getByRole('heading', { level: 3, name: /Wednesday 9 December/ })).toBeInViewport();
  await page.locator('.kit-agenda').evaluate((agenda) => agenda.querySelectorAll<HTMLElement>('.kit-event[tabindex="0"]').length).then((count) => expect(count).toBe(1));
  await page.getByRole('link', { name: /Ovens on since 4/ }).focus();
  await page.keyboard.press('ArrowDown');
  await expect(page.getByRole('link', { name: /Sourdough is back/ })).toBeFocused();
  await page.keyboard.press('End');
  await expect(page.getByRole('link', { name: /Happy new year/ })).toBeFocused();
  const jump = page.getByRole('button', { name: 'Jump to today' });
  await expect(jump).toBeVisible();
  await jump.click();
  await expect.poll(async () => Math.abs((await page.getByRole('heading', { level: 3, name: /Wednesday 9 December/ }).boundingBox())!.y)).toBeLessThan(24);
  await expect(jump).toBeHidden();
  await page.keyboard.press('Home');
});

test('agenda at 200% text in a 390px window: stacked rows, status words whole, a 32px node, nothing sideways, no axe violations', async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 900 });
  await page.goto(agendaStory('default'));
  await page.addStyleTag({ content: 'html { font-size: 200% !important; }' });
  await expect(page.locator('.kit-agenda')).toBeVisible();
  const look = await page.locator('.kit-agenda').evaluate((agenda) => ({
    node: agenda.querySelector('.kit-agenda__node')!.getBoundingClientRect().width,
    cut: [...agenda.querySelectorAll('.kit-event__status-word, .kit-event__time')].filter((word) => word.scrollWidth > word.clientWidth + 1 || word.getBoundingClientRect().right > agenda.getBoundingClientRect().right + 0.5).length,
  }));
  expect(look.node).toBe(32);
  expect(look.cut).toBe(0);
  expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBeLessThanOrEqual(390);
  await page.addScriptTag({ path: axePath });
  expect(await runAxe(page, '.kit-agenda')).toEqual([]);
});

for (const [width, height, scale] of [[1280, 900, 100], [1280, 900, 200], [390, 900, 100], [390, 900, 200]] as const) {
  test(`agenda jump at ${width}px and ${scale}% text: at every scroll step the 48px glyph square in the spine gutter covers no day band, row or action, so focus never hides under it, and axe target-size passes`, async ({ page }) => {
    await page.setViewportSize({ width, height });
    await page.goto(agendaStory('default'));
    if (scale !== 100) await page.addStyleTag({ content: `html { font-size: ${scale}% !important; }` });
    await expect(page.locator('.kit-agenda')).toBeVisible();
    await page.addScriptTag({ path: axePath });
    const sweep = await page.evaluate(async () => {
      type Axe = { run: (context: object, options: object) => Promise<{ violations: { nodes: unknown[] }[] }> };
      const { axe } = window as unknown as { axe: Axe };
      const frame = () => new Promise((done) => requestAnimationFrame(() => requestAnimationFrame(done)));
      const hits = (a: DOMRect, b: DOMRect) => a.bottom > b.top && a.top < b.bottom && a.right > b.left && a.left < b.right;
      const end = document.documentElement.scrollHeight - innerHeight;
      let shown = 0;
      let covered = 0;
      let small = 0;
      for (let y = 0; y <= end; y += 40) {
        scrollTo(0, y);
        await frame();
        const jump = document.querySelector('.kit-agenda__jump');
        if (!jump) continue;
        shown += 1;
        const over = jump.getBoundingClientRect();
        covered += [...document.querySelectorAll('.kit-agenda__header > *, .kit-agenda__row, .kit-event > *, .kit-agenda__action > *, .kit-agenda__now-label, .kit-agenda__run-label, .kit-agenda__end > *')].filter((action) => hits(action.getBoundingClientRect(), over)).length;
        const { violations } = await axe.run({ include: ['.kit-agenda'] }, { runOnly: ['target-size'] });
        small += violations.reduce((sum, violation) => sum + violation.nodes.length, 0);
      }
      return { shown, covered, small };
    });
    expect(sweep.shown).toBeGreaterThan(3);
    expect(sweep.covered).toBe(0);
    expect(await page.locator('.kit-agenda__jump .kit-icon-button').evaluate((button) => [button.getBoundingClientRect().width, button.getBoundingClientRect().height])).toEqual([48, 48]);
    expect(sweep.small).toBe(0);
  });
}

const componentStory = (id: string) => `/iframe.html?id=components-${id}&viewMode=story&globals=mode:light;contrast:medium`;

test('callout at 200% text on a phone: the action moves under the text, flush with it, nothing sideways, the link in the callout ink, no axe violations', async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 });
  await page.goto(componentStory('callout--link-and-action'));
  await page.addStyleTag({ content: 'html { font-size: 200% !important; }' });
  const callout = page.locator('.kit-callout');
  await expect(callout).toBeVisible();
  const box = async (selector: string) => (await callout.locator(selector).boundingBox())!;
  const [content, action] = [await box('.kit-callout__content'), await box('.kit-callout__action')];
  expect(action.y).toBeGreaterThanOrEqual(content.y + content.height - 1);
  expect(Math.abs(action.x - content.x)).toBeLessThanOrEqual(1);
  const outer = (await callout.boundingBox())!;
  expect(action.x + action.width).toBeLessThanOrEqual(outer.x + outer.width + 0.5);
  expect(await page.evaluate(() => document.documentElement.scrollWidth <= document.documentElement.clientWidth)).toBe(true);
  const inks = await callout.evaluate((node) => [getComputedStyle(node).color, getComputedStyle(node.querySelector('a')!).color]);
  expect(inks[1]).toBe(inks[0]);
  await page.addScriptTag({ path: axePath });
  expect(await runAxe(page, '.kit-callout')).toEqual([]);
});

test('badge: one line while it fits, also in a flex row; a long label wraps inside a narrow container (#223)', async ({ page }) => {
  await page.goto(componentStory('badge--long-label'));
  const badge = page.locator('.kit-badge');
  await expect(badge).toBeVisible();
  const measure = () =>
    badge.evaluate((node) => ({
      over: node.getBoundingClientRect().width - node.parentElement!.getBoundingClientRect().width,
      lines: Math.round(node.querySelector('.kit-badge__label')!.getBoundingClientRect().height / parseFloat(getComputedStyle(node).lineHeight)),
      cut: node.scrollWidth > node.clientWidth + 1,
    }));
  const narrow = await measure();
  expect(narrow.over).toBeLessThanOrEqual(0.5);
  expect(narrow.lines).toBeGreaterThan(1);
  expect(narrow.cut).toBe(false);
  // Beside long text in a flex row, the text gives way and the badge keeps its line.
  await badge.evaluate((node) => {
    const row = node.parentElement!;
    row.style.cssText = 'display: flex; align-items: center; inline-size: 20rem';
    row.prepend(document.createTextNode('A long line of text that has to wrap to leave the badge its room'));
  });
  expect((await measure()).lines).toBe(1);
});

test('callout with an action wider than its text column: the action starts under the icon and stays inside; one that fits stays flush with the text (#224)', async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 });
  await page.goto(componentStory('callout--wide-action-narrow'));
  const callout = page.locator('.kit-callout');
  await expect(callout).toBeVisible();
  const measure = () =>
    callout.evaluate((node) => {
      const box = (selector: string) => node.querySelector(selector)!.getBoundingClientRect();
      const [icon, content, action, button] = [box('.kit-callout__icon'), box('.kit-callout__content'), box('.kit-callout__action'), box('.kit-callout__action .kit-button')];
      return {
        fromIcon: action.left - icon.left,
        fromText: action.left - content.left,
        below: action.top - content.bottom,
        spare: node.getBoundingClientRect().right - button.right,
      };
    });
  const plain = await measure();
  expect(Math.abs(plain.fromText)).toBeLessThanOrEqual(1);
  await page.addStyleTag({ content: 'html { font-size: 200% !important; }' });
  const large = await measure();
  expect(large.below).toBeGreaterThanOrEqual(0);
  expect(large.fromIcon).toBeGreaterThanOrEqual(-0.5);
  expect(large.fromText).toBeLessThan(-1);
  expect(large.spare).toBeGreaterThanOrEqual(-0.5);
  expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBeLessThanOrEqual(390);
});

test('callout in a wide window: the action stays beside the text', async ({ page }) => {
  await page.setViewportSize({ width: 1100, height: 600 });
  await page.goto(componentStory('callout--link-and-action'));
  await page.addStyleTag({ content: '.kit-showcase__field { max-inline-size: none !important; }' });
  const callout = page.locator('.kit-callout');
  const content = (await callout.locator('.kit-callout__content').boundingBox())!;
  const action = (await callout.locator('.kit-callout__action').boundingBox())!;
  expect(action.x).toBeGreaterThan(content.x + content.width);
});

test('top app bar at 200% text on a phone: stays near its default height, with 48px targets', async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 });
  await page.goto(componentStory('topappbar--with-actions'));
  await page.addStyleTag({ content: 'html { font-size: 200% !important; }' });
  const bar = page.locator('.kit-top-app-bar');
  await expect(bar).toBeVisible();
  const height = (await bar.boundingBox())!.height;
  expect(height).toBeLessThanOrEqual(72);
  for (const button of await bar.getByRole('button').all()) {
    const target = (await button.boundingBox())!;
    expect(Math.min(target.width, target.height)).toBeGreaterThanOrEqual(48);
  }
  expect(await page.evaluate(() => document.documentElement.scrollWidth <= document.documentElement.clientWidth)).toBe(true);
});

test('an avatar account button in a top app bar at 200% text: the avatar fits its 48px button, the bar stays 64px, the initials stay inside', async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 });
  await page.goto(componentStory('topappbar--account-avatar'));
  await page.addStyleTag({ content: 'html { font-size: 200% !important; }' });
  const bar = page.locator('.kit-top-app-bar');
  await expect(bar).toBeVisible();
  expect((await bar.boundingBox())!.height).toBeLessThanOrEqual(64.5);
  const button = (await bar.getByRole('button', { name: 'Account' }).boundingBox())!;
  const avatar = (await bar.locator('.kit-avatar').boundingBox())!;
  expect(avatar.width).toBeLessThanOrEqual(button.width);
  expect(avatar.height).toBeLessThanOrEqual(button.height);
  expect(await bar.locator('.kit-avatar').evaluate((node) => node.scrollWidth <= node.clientWidth && node.scrollHeight <= node.clientHeight)).toBe(true);
});

const chartStory = (id: string, mode = 'light', contrast = 'medium') => `/iframe.html?id=components-${id}&viewMode=story&globals=mode:${mode};contrast:${contrast}`;

// Resolves any CSS colour (color-mix included) to sRGB through a canvas, then measures WCAG contrast.
/** `from` measures against the background of the nearest ancestor matching it, for marks on a transparent ground. */
const contrastOf = (page: Page, pairs: { selector: string; ink: string; against: 'background-color' | 'page'; from?: string }[]) =>
  page.evaluate((list) => {
    const canvas = document.createElement('canvas').getContext('2d', { willReadFrequently: true })!;
    const rgb = (css: string) => {
      canvas.clearRect(0, 0, 1, 1);
      canvas.fillStyle = '#010203';
      canvas.fillStyle = css;
      if (canvas.fillStyle === '#010203') throw new Error(`Unreadable colour: ${css}`);
      canvas.fillRect(0, 0, 1, 1);
      return [...canvas.getImageData(0, 0, 1, 1).data.slice(0, 3)];
    };
    const luminance = (css: string) => {
      const [r, g, b] = rgb(css).map((value) => value / 255).map((c) => (c <= 0.04045 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4));
      return 0.2126 * r! + 0.7152 * g! + 0.0722 * b!;
    };
    const ratio = (a: string, b: string) => {
      const [high, low] = [luminance(a), luminance(b)].sort((x, y) => y - x);
      return (high! + 0.05) / (low! + 0.05);
    };
    const page = getComputedStyle(document.body).backgroundColor;
    return list.flatMap(({ selector, ink, against, from }) =>
      [...document.querySelectorAll(selector)].map((node) => {
        const probe = document.createElement('span');
        probe.style.color = ink.startsWith('--') ? `var(${ink})` : getComputedStyle(node).getPropertyValue(ink);
        node.append(probe);
        const resolved = getComputedStyle(probe).color;
        probe.remove();
        const ground = against === 'page' ? page : getComputedStyle(from ? node.closest(from)! : node).backgroundColor;
        return { selector, ratio: ratio(resolved, ground) };
      }),
    );
  }, pairs);

for (const mode of ['light', 'dark']) {
  for (const contrast of ['standard', 'medium', 'high']) {
    test(`charts and heat grid in ${mode}, ${contrast} contrast: every heat label reads at 4.5:1 on its step, every series mark at 3:1 on the page, no axe violations`, async ({ page }) => {
      await page.setViewportSize({ width: 1100, height: 900 });
      await page.goto(chartStory('heatgrid--week-by-hour', mode, contrast));
      await expect(page.locator('.kit-heat-grid')).toBeVisible();
      const wide = '[data-form="wide"] .kit-heat-grid__cell';
      const heat = await contrastOf(page, [{ selector: wide, ink: 'color', against: 'background-color' }]);
      expect(heat.length).toBe(7 * 24);
      expect(Math.min(...heat.map((pair) => pair.ratio))).toBeGreaterThanOrEqual(4.5);
      expect(new Set(await page.locator(wide).evaluateAll((cells) => cells.map((cell) => cell.getAttribute('data-step'))))).toEqual(new Set(['empty', 'none', '1', '2', '3', '4']));
      const marked = await contrastOf(page, [{ selector: '[data-form="wide"] .kit-heat-grid__cell[data-marked]', ink: 'outline-color', against: 'page' }]);
      expect(marked.length).toBe(1);
      expect(marked[0]!.ratio).toBeGreaterThanOrEqual(3);
      await page.addScriptTag({ path: axePath });
      expect(await runAxe(page, '.kit-heat-grid')).toEqual([]);

      for (const id of ['chart--line-three-series', 'chart--bars-three-series']) {
        await page.goto(chartStory(id, mode, contrast));
        await expect(page.locator('.kit-chart')).toBeVisible();
        const marks = await contrastOf(page, [
          { selector: '.kit-chart__line, .kit-chart__bar', ink: '--_kit-chart-ink', against: 'page' },
          { selector: '.kit-chart__tick, .kit-chart__readout', ink: 'color', against: 'page' },
        ]);
        if (id === 'chart--bars-three-series') {
          await page.goto(chartStory('chart--bars-with-gaps', mode, contrast));
          await expect(page.locator('.kit-chart__callout')).toBeVisible();
          const callout = await contrastOf(page, [{ selector: '.kit-chart__callout', ink: 'color', against: 'page' }]);
          expect(callout.length).toBe(1);
          expect(callout[0]!.ratio).toBeGreaterThanOrEqual(4.5);
          await page.goto(chartStory(id, mode, contrast));
        }
        const series = marks.filter((pair) => pair.selector !== '.kit-chart__tick, .kit-chart__readout');
        expect(series.length).toBeGreaterThan(2);
        expect(Math.min(...series.map((pair) => pair.ratio))).toBeGreaterThanOrEqual(3);
        expect(Math.min(...marks.filter((pair) => pair.selector === '.kit-chart__tick, .kit-chart__readout').map((pair) => pair.ratio))).toBeGreaterThanOrEqual(4.5);
        await page.locator('.kit-chart__toggle').click();
        await page.addScriptTag({ path: axePath });
        expect(await runAxe(page, '.kit-chart')).toEqual([]);
      }
    });
  }
}

for (const id of ['chart--line-three-series', 'chart--bars-90-days', 'chart--bars-long-labels', 'heatgrid--week-by-hour', 'heatgrid--narrow-compact']) {
  test(`${id} at 200% text in a 390px window: nothing sideways on the page, no two x labels overlap, the readout stays inside`, async ({ page }) => {
    await page.setViewportSize({ width: 390, height: 900 });
    await page.goto(chartStory(id));
    await page.addStyleTag({ content: 'html { font-size: 200% !important; }' });
    await expect(page.locator('figure')).toBeVisible();
    expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBeLessThanOrEqual(390);
    const look = await page.locator('figure').evaluate((figure) => {
      const outer = figure.getBoundingClientRect();
      const ticks = [...figure.querySelectorAll('.kit-chart__x-axis .kit-chart__tick')].map((tick) => tick.getBoundingClientRect()).filter((box) => box.width > 0);
      const overlaps = ticks.filter((box, index) => ticks.some((other, j) => j > index && box.left < other.right && other.left < box.right)).length;
      const outside = [...figure.querySelectorAll('.kit-chart__tick, .kit-chart__readout, .kit-chart__callout, .kit-heat-grid__legend')]
        .map((node) => node.getBoundingClientRect())
        .filter((box) => box.width > 0 && (box.left < outer.left - 0.5 || box.right > outer.right + 0.5)).length;
      return { overlaps, outside, ticks: ticks.length };
    });
    expect(look.overlaps).toBe(0);
    expect(look.outside).toBe(0);
  });
}

test('long x labels at 100% to 200% text, from 360px to 1400px: at least the first and last shown, no two overlap, all inside the figure, the peak label clear of the readout', async ({ page }) => {
  const failures: string[] = [];
  for (const scale of [100, 150, 200]) {
    for (let width = 360; width <= 1400; width += 40) {
      await page.setViewportSize({ width, height: 800 });
      await page.goto(chartStory('chart--bars-long-labels'));
      await page.addStyleTag({ content: `html { font-size: ${scale}% !important; }` });
      await expect(page.locator('figure')).toBeVisible();
      const look = await page.locator('figure').evaluate((figure) => {
        const outer = figure.getBoundingClientRect();
        const ticks = [...figure.querySelectorAll('.kit-chart__x-axis .kit-chart__tick')].map((tick) => tick.getBoundingClientRect()).filter((box) => box.width > 0);
        const overlaps = ticks.filter((box, index) => ticks.some((other, j) => j > index && box.left < other.right - 0.5 && other.left < box.right - 0.5)).length;
        const outside = ticks.filter((box) => box.left < outer.left - 0.5 || box.right > outer.right + 0.5).length;
        const callout = figure.querySelector('.kit-chart__callout')!.getBoundingClientRect();
        const readout = [...figure.querySelectorAll('.kit-chart__readout')].find((node) => getComputedStyle(node).visibility === 'visible')!.getBoundingClientRect();
        const covers = callout.left < readout.right && readout.left < callout.right && callout.top < readout.bottom && readout.top < callout.bottom;
        const calloutOutside = callout.left < outer.left - 0.5 || callout.right > outer.right + 0.5;
        return { shown: ticks.length, overlaps, outside: outside + Number(calloutOutside), covers };
      });
      if (look.shown < 2 || look.overlaps > 0 || look.outside > 0 || look.covers) failures.push(`${scale}% at ${width}px: ${JSON.stringify(look)}`);
    }
  }
  expect(failures).toEqual([]);
});

for (const width of [360, 600, 1000]) {
  test(`a falling line's end label at ${width}px keeps clear of the line and its end dot, inside the plot`, async ({ page }) => {
    await page.setViewportSize({ width, height: 800 });
    await page.goto(chartStory('chart--line-falling'));
    await expect(page.locator('.kit-chart__callout')).toBeVisible();
    const clash = await page.locator('.kit-chart__plot').evaluate((plot) => {
      const label = plot.querySelector('.kit-chart__callout')!.getBoundingClientRect();
      const centres = [...plot.querySelectorAll('.kit-chart__marker')].map((marker) => {
        const box = marker.getBoundingClientRect();
        return { x: box.left + box.width / 2, y: box.top + box.height / 2, box };
      });
      const inside = (x: number, y: number) => x > label.left && x < label.right && y > label.top && y < label.bottom;
      const [from, to] = centres.slice(-2) as [(typeof centres)[number], (typeof centres)[number]];
      const onLine = Array.from({ length: 41 }, (_, step) => step / 40).some((t) => inside(from.x + (to.x - from.x) * t, from.y + (to.y - from.y) * t));
      const dot = to.box;
      const onDot = dot.left < label.right && label.left < dot.right && dot.top < label.bottom && label.top < dot.bottom;
      const box = plot.getBoundingClientRect();
      const outside = label.top < box.top - 0.5 || label.bottom > box.bottom + 0.5 || label.left < box.left - 0.5 || label.right > box.right + 0.5;
      return { onLine, onDot, outside };
    });
    expect(clash).toEqual({ onLine: false, onDot: false, outside: false });
  });
}

for (const scale of [100, 200]) {
  test(`compact chart on a 390px phone at ${scale}% text: the toggle shares the caption row without covering it, the plot starts high, the table opens`, async ({ page }) => {
    await page.setViewportSize({ width: 390, height: 844 });
    await page.goto(chartStory('chart--compact'));
    await page.addStyleTag({ content: `html { font-size: ${scale}% !important; }` });
    const figure = page.locator('figure');
    await expect(figure).toBeVisible();
    const look = await figure.evaluate((node) => {
      const box = (selector: string) => node.querySelector(selector)!.getBoundingClientRect();
      const toggle = box('.kit-chart__toggle');
      const covers = ['.kit-chart__label', '.kit-chart__subtitle'].some((selector) => {
        const other = box(selector);
        return toggle.left < other.right && other.left < toggle.right && toggle.top < other.bottom && other.top < toggle.bottom;
      });
      const outer = node.getBoundingClientRect();
      return { covers, inside: toggle.right <= outer.right + 0.5 && toggle.left >= outer.left - 0.5, above: box('.kit-chart__plot').top - outer.top, target: toggle.height, size: parseFloat(getComputedStyle(document.documentElement).fontSize) };
    });
    expect(look.covers).toBe(false);
    expect(look.inside).toBe(true);
    expect(look.target).toBeGreaterThanOrEqual(24);
    if (scale === 100) expect(look.above).toBeLessThanOrEqual(88);
    expect(await page.evaluate(() => document.documentElement.scrollWidth <= document.documentElement.clientWidth)).toBe(true);
    await page.locator('.kit-chart__toggle').click();
    await expect(page.locator('.kit-chart__table')).toBeVisible();
    await expect(page.locator('.kit-chart__frame')).toBeHidden();
  });
}

const loadingPairs = [
  { loaded: 'chart--line', loading: 'chart--loading', root: 'figure' },
  { loaded: 'chart--bars-30-days', loading: 'chart--bars-loading', root: 'figure' },
  { loaded: 'chart--compact', loading: 'chart--compact-loading', root: 'figure' },
  { loaded: 'heatgrid--week-by-hour', loading: 'heatgrid--loading', root: 'figure' },
];
for (const width of [390, 1280]) {
  for (const pair of loadingPairs) {
    test(`${pair.loading} at ${width}px takes the loaded ${pair.loaded}'s height, so nothing shifts when the data arrives`, async ({ page }) => {
      await page.setViewportSize({ width, height: 900 });
      const heightOf = async (id: string) => {
        await page.goto(chartStory(id));
        const root = page.locator(pair.root).first();
        await expect(root).toBeVisible();
        return root.evaluate((node) => node.getBoundingClientRect().height);
      };
      const loaded = await heightOf(pair.loaded);
      const loading = await heightOf(pair.loading);
      expect(Math.abs(loading - loaded)).toBeLessThanOrEqual(2);
    });
  }
}

test('card titles, chart and heat grid captions take the theme title widths', async ({ page }) => {
  await page.setViewportSize({ width: 1280, height: 900 });
  const condensed = '--kit-sys-typescale-title-medium-width: 75% !important; --kit-sys-typescale-title-small-width: 80% !important;';
  const widthOf = async (selector: string, token: string) => {
    await page.addStyleTag({ content: `:root, [class] { ${condensed} }` });
    return page.locator(selector).first().evaluate((node, name) => ({ actual: getComputedStyle(node).fontStretch, expected: name.includes('medium') ? '75%' : '80%' }), token);
  };
  await page.goto(chartStory('datatable--stacked-when-narrow'));
  const card = await widthOf('.kit-data-table__card-title', '--kit-sys-typescale-title-medium-width');
  await page.goto(chartStory('chart--line'));
  const chart = await widthOf('.kit-chart__label', '--kit-sys-typescale-title-small-width');
  await page.goto(chartStory('heatgrid--week-by-hour'));
  const grid = await widthOf('.kit-heat-grid__label', '--kit-sys-typescale-title-small-width');
  for (const pair of [card, chart, grid]) expect(pair.actual).toBe(pair.expected);
});

test('a loading table row and card are as tall as loaded ones', async ({ page }) => {
  await page.setViewportSize({ width: 1280, height: 900 });
  await page.goto(chartStory('datatable--basic'));
  const row = await page.locator('.kit-data-table__body .kit-data-table__row').first().evaluate((node) => node.getBoundingClientRect().height);
  await page.goto(chartStory('datatable--loading'));
  await expect(page.locator('.kit-data-table__row[data-placeholder]').first()).toBeVisible();
  const rows = await page.locator('.kit-data-table__row[data-placeholder]').evaluateAll((nodes) => nodes.map((node) => node.getBoundingClientRect().height));
  expect(rows).toHaveLength(3);
  for (const height of rows) expect(Math.abs(height - row)).toBeLessThanOrEqual(1);
  const card = page.locator('.kit-data-table__card[data-placeholder]').first();
  const parts = await card.evaluate((node) => [...node.querySelectorAll('.kit-placeholder')].map((part) => part.getBoundingClientRect().height));
  expect(parts.every((height) => height >= 16)).toBe(true);
});

for (const motion of ['no-preference', 'reduce'] as const) {
  test(`loading placeholders pulse only without reduced motion (${motion})`, async ({ page }) => {
    await page.emulateMedia({ reducedMotion: motion });
    const names: string[] = [];
    for (const [id, selector] of [['chart--loading', '.kit-placeholder'], ['heatgrid--loading', '.kit-heat-grid__cell'], ['datatable--loading', '.kit-placeholder']] as const) {
      await page.goto(chartStory(id));
      await expect(page.locator(selector).first()).toBeAttached();
      names.push(await page.locator(selector).first().evaluate((node) => getComputedStyle(node).animationName));
    }
    expect(names.every((name) => (motion === 'reduce' ? name === 'none' : name === 'kit-placeholder-pulse'))).toBe(true);
  });
}

test('heat grid turned at 200% text on a phone: a fold spans its row and never widens the header column', async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 900 });
  await page.goto(chartStory('heatgrid--narrow-compact'));
  await page.addStyleTag({ content: 'html { font-size: 200% !important; }' });
  const turned = page.locator('[data-form="turned"]');
  await expect(turned).toBeVisible();
  const look = await turned.evaluate((table) => {
    const headers = [...table.querySelectorAll('tbody th:not(.kit-heat-grid__fold)')];
    const column = Math.max(...headers.map((cell) => cell.getBoundingClientRect().width));
    const widest = Math.max(...headers.map((cell) => {
      const range = document.createRange();
      range.selectNodeContents(cell);
      return range.getBoundingClientRect().width;
    }));
    const fold = table.querySelector('.kit-heat-grid__fold')!;
    return { column, widest, foldSpan: (fold as HTMLTableCellElement).colSpan, columns: table.querySelectorAll('thead th').length };
  });
  expect(look.foldSpan).toBe(look.columns + 1);
  expect(look.column).toBeLessThanOrEqual(look.widest + 48);
});

test('wrapping columns, headers included, keep a five-column table with long headers inside an 800px column', async ({ page }) => {
  await page.setViewportSize({ width: 1280, height: 800 });
  await page.goto(chartStory('datatable--wrap-and-card-only'));
  const scroller = page.locator('.kit-data-table__scroller');
  await expect(scroller).toBeVisible();
  expect(await scroller.evaluate((node) => node.scrollWidth <= node.clientWidth)).toBe(true);
  expect(await page.locator('.kit-data-table__column').count()).toBe(4);
});

test('heat grid in a narrow container turns, columns becoming rows, and folds the empty night into one row', async ({ page }) => {
  await page.setViewportSize({ width: 900, height: 900 });
  await page.goto(chartStory('heatgrid--narrow'));
  const shown = (form: string) => page.locator(`[data-form="${form}"]`).evaluate((table) => getComputedStyle(table).display);
  expect(await shown('wide')).toBe('none');
  expect(await shown('turned')).toBe('table');
  expect(await page.locator('[data-form="turned"] tbody th').first().textContent()).toBe('00–05, no data');
  await page.goto(chartStory('heatgrid--folded-night'));
  expect(await shown('wide')).toBe('table');
  expect(await shown('turned')).toBe('none');
});

for (const mode of ['light', 'dark']) {
  for (const contrast of ['standard', 'medium', 'high']) {
    test(`low-emphasis callouts, ${mode} ${contrast}: words, links and buttons at 4.5:1 on the wash, the edge at 3:1`, async ({ page }) => {
      await page.goto(chartStory('callout--low-emphasis', mode, contrast));
      await expect(page.locator('.kit-callout').first()).toBeVisible();
      const inks = await contrastOf(page, [
        { selector: '.kit-callout[data-emphasis="low"]', ink: 'color', against: 'background-color' },
        { selector: '.kit-callout[data-emphasis="low"] :is(.kit-button, .kit-link)', ink: 'color', against: 'background-color', from: '.kit-callout' },
      ]);
      expect(inks.length).toBe(4 + 12);
      expect(Math.min(...inks.map((pair) => pair.ratio))).toBeGreaterThanOrEqual(4.5);
      const edges = await contrastOf(page, [{ selector: '.kit-callout[data-emphasis="low"]', ink: 'border-inline-start-color', against: 'background-color' }]);
      expect(Math.min(...edges.map((pair) => pair.ratio))).toBeGreaterThanOrEqual(3);
    });

    test(`outlined and text buttons in status callouts, ${mode} ${contrast}: the label reads at 4.5:1 on the callout`, async ({ page }) => {
      await page.goto(chartStory('callout--status-actions', mode, contrast));
      await expect(page.locator('.kit-callout').first()).toBeVisible();
      const inks = await contrastOf(page, [{ selector: '.kit-callout[data-status] .kit-button', ink: 'color', against: 'background-color', from: '.kit-callout' }]);
      expect(inks.length).toBe(6);
      expect(Math.min(...inks.map((pair) => pair.ratio))).toBeGreaterThanOrEqual(4.5);
    });
  }
}

test('chart readout: the latest reading by default, a hovered column instead, always in its reserved row above the plot', async ({ page }) => {
  await page.setViewportSize({ width: 1000, height: 800 });
  await page.goto(chartStory('chart--bars-30-days'));
  const visible = () => page.locator('.kit-chart__readout').evaluateAll((nodes) => nodes.filter((node) => getComputedStyle(node).visibility === 'visible').map((node) => node.textContent));
  await expect.poll(visible).toEqual([expect.stringMatching(/^30 Nov/)]);
  const slot = page.locator('.kit-chart__slot').nth(4);
  await slot.hover();
  await expect.poll(visible).toEqual([expect.stringMatching(/^5 Nov/)]);
  const [readout, plot] = await Promise.all([page.locator('.kit-chart__slot').nth(4).locator('.kit-chart__readout').boundingBox(), page.locator('.kit-chart__plot').boundingBox()]);
  expect(readout!.y + readout!.height).toBeLessThanOrEqual(plot!.y + 0.5);
  expect(await page.locator('.kit-chart__slot').nth(4).locator('.kit-chart__crosshair').evaluate((node) => getComputedStyle(node).visibility)).toBe('visible');
});

test('navigation footer menu button: drawn like the link footer, opens its menu above the bar', async ({ page }) => {
  await page.setViewportSize({ width: 412, height: 800 });
  const measure = () =>
    page.locator('.kit-navigation__footer .kit-navigation__item').evaluate((node) => {
      const box = node.getBoundingClientRect();
      const style = getComputedStyle(node);
      const indicator = node.querySelector('.kit-navigation__indicator')!.getBoundingClientRect();
      return { width: box.width, height: box.height, border: style.borderTopWidth, background: style.backgroundColor, font: style.font, indicator: [indicator.width, indicator.height] };
    });
  await page.goto('/iframe.html?id=components-navigation--bar-footer-long&viewMode=story&globals=mode:light;contrast:medium');
  const link = await measure();
  await page.goto('/iframe.html?id=components-navigation--bar-with-footer-menu&viewMode=story&globals=mode:light;contrast:medium');
  expect(await measure()).toEqual(link);
  const button = page.getByRole('button', { name: 'Your account' });
  await button.click();
  const menu = page.getByRole('menu');
  await expect(menu).toBeVisible();
  const [menuBox, buttonBox] = [await menu.boundingBox(), await button.boundingBox()];
  expect(menuBox!.y + menuBox!.height).toBeLessThanOrEqual(buttonBox!.y + 1);
  expect(menuBox!.x).toBeGreaterThanOrEqual(0);
  expect(menuBox!.x + menuBox!.width).toBeLessThanOrEqual(412);
});

for (const text of ['100%', '200%']) {
  test(`navigation bar in a 201px phone (200% zoom) at ${text} text: icons only, nothing clipped or overlapping, every destination named`, async ({ page }) => {
    await page.setViewportSize({ width: 201, height: 437 });
    await page.goto('/iframe.html?id=components-navigation--bar-narrow-phone&viewMode=story&globals=mode:light;contrast:medium');
    await page.addStyleTag({ content: `html { font-size: ${text} !important; }` });
    const nav = page.getByRole('navigation', { name: 'Main' });
    for (const name of ['Overview', 'Bookings', 'Messages', 'Calendar', 'Settings']) await expect(nav.getByRole('link', { name })).toBeVisible();
    await page.evaluate(() => document.fonts.ready);
    await expect(nav).toHaveAttribute('data-labels', 'hidden');
    expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBeLessThanOrEqual(201);
    const boxes = await page.locator('.kit-navigation__item, .kit-navigation__indicator').evaluateAll((nodes) =>
      nodes.map((node) => ({ item: node.classList.contains('kit-navigation__item'), ...(node.getBoundingClientRect().toJSON() as DOMRect) })),
    );
    const items = boxes.filter((box) => box.item);
    expect(items).toHaveLength(5);
    for (const [i, box] of items.entries()) {
      expect(box.width).toBeGreaterThanOrEqual(24);
      expect(box.height).toBeGreaterThanOrEqual(24);
      expect(box.left).toBeGreaterThanOrEqual(-0.5);
      expect(box.right).toBeLessThanOrEqual(201.5);
      if (i > 0) expect(box.left).toBeGreaterThanOrEqual(items[i - 1]!.right - 0.5);
    }
    // Each icon's indicator stays inside its own target, so no icon is clipped or runs into a neighbour.
    for (const [i, indicator] of boxes.filter((box) => !box.item).entries()) {
      expect(indicator.left).toBeGreaterThanOrEqual(items[i]!.left - 0.5);
      expect(indicator.right).toBeLessThanOrEqual(items[i]!.right + 0.5);
    }
    // No label is drawn, so none can break inside a word or be clipped mid-word on screen.
    const drawn = await page.locator('.kit-navigation__label').evaluateAll((nodes) => nodes.map((node) => node.getBoundingClientRect().width));
    for (const width of drawn) expect(width).toBeLessThanOrEqual(1);
  });
}

test('navigation bar in a 360px phone keeps its labels at 100% and 200% text, each word on one line', async ({ page }) => {
  await page.setViewportSize({ width: 360, height: 640 });
  await page.goto('/iframe.html?id=components-navigation--bar-narrow-phone&viewMode=story&globals=mode:light;contrast:medium');
  await page.addStyleTag({ content: '#storybook-root > div { inline-size: 360px !important; }' });
  for (const text of ['100%', '200%']) {
    await page.evaluate((size) => document.documentElement.style.setProperty('font-size', size, 'important'), text);
    await page.evaluate(() => document.fonts.ready);
    const nav = page.getByRole('navigation', { name: 'Main' });
    await expect(nav).not.toHaveAttribute('data-labels');
    expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBeLessThanOrEqual(360);
    const lines = () =>
      page.locator('.kit-navigation__label').evaluateAll((labels) =>
        labels.map((label) => {
          const range = document.createRange();
          range.selectNodeContents(label);
          return new Set([...range.getClientRects()].filter((rect) => rect.width > 0).map((rect) => Math.round(rect.top))).size;
        }),
      );
    await expect.poll(lines, { message: text }).toEqual([1, 1, 1, 1, 1]);
    // Neighbouring labels never touch.
    const spans = await page.locator('.kit-navigation__label').evaluateAll((labels) => labels.map((label) => label.getBoundingClientRect().toJSON() as DOMRect));
    for (let i = 1; i < spans.length; i++) expect(spans[i]!.left - spans[i - 1]!.right, text).toBeGreaterThanOrEqual(4);
  }
});

test('dialog with tall content on a phone: the title and actions stay in view, only the content scrolls, dividers at scrolled edges', async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 });
  await page.goto('/iframe.html?id=components-dialog--tall-content&viewMode=story&globals=mode:light;contrast:medium');
  const dialog = page.getByRole('dialog', { name: 'Edit the caption' });
  await expect(dialog).toBeVisible();
  const save = dialog.getByRole('button', { name: 'Save caption' });
  const inView = async () => {
    const [title, button] = await Promise.all([dialog.getByRole('heading').boundingBox(), save.boundingBox()]);
    return title!.y >= 0 && button!.y + button!.height <= 844;
  };
  expect(await inView()).toBe(true);
  const content = page.locator('.kit-dialog__content');
  const before = await content.evaluate((node) => ({ scrolls: node.scrollHeight > node.clientHeight + 1, attachments: getComputedStyle(node).backgroundAttachment }));
  expect(before.scrolls).toBe(true);
  expect(before.attachments).toBe('local, local, scroll, scroll');
  await content.evaluate((node) => node.scrollTo(0, node.scrollHeight / 2));
  expect(await content.evaluate((node) => node.scrollTop)).toBeGreaterThan(0);
  expect(await inView()).toBe(true);
  expect(await page.locator('.kit-dialog').evaluate((node) => node.scrollHeight - node.clientHeight)).toBeLessThanOrEqual(1);
});

test('dialog with tall content at 200% text on a phone: the whole dialog scrolls and every action is reachable', async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 });
  await page.goto('/iframe.html?id=components-dialog--tall-content&viewMode=story&globals=mode:light;contrast:medium');
  await page.addStyleTag({ content: 'html { font-size: 200% !important; }' });
  await expect(page.getByRole('dialog')).toBeVisible();
  const dialog = page.locator('.kit-dialog');
  expect(await dialog.evaluate((node) => node.scrollHeight > node.clientHeight + 1)).toBe(true);
  await dialog.evaluate((node) => node.scrollTo(0, node.scrollHeight));
  const save = await page.getByRole('button', { name: 'Save caption' }).boundingBox();
  expect(save!.y + save!.height).toBeLessThanOrEqual(844);
  expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBeLessThanOrEqual(390);
});

test('checkbox with a description: the line sits under the label on its start edge, readable when disabled', async ({ page }) => {
  for (const story of ['with-description', 'disabled-with-description']) {
    await page.goto(`/iframe.html?id=components-checkbox--${story}&viewMode=story&globals=mode:light;contrast:medium`);
    const label = page.locator('.kit-checkbox__label');
    await expect(label).toBeVisible();
    const [labelBox, line] = await Promise.all([label.boundingBox(), page.locator('.kit-checkbox-field__description').evaluate((node) => {
      const range = document.createRange();
      range.selectNodeContents(node);
      return { box: range.getBoundingClientRect().toJSON() as DOMRect, color: getComputedStyle(node).color };
    })]);
    expect(Math.abs(line.box.left - labelBox!.x)).toBeLessThanOrEqual(1);
    expect(line.box.top).toBeGreaterThanOrEqual(labelBox!.y + labelBox!.height - 1);
    expect(line.color).toMatch(/^rgb\(/);
    await page.addScriptTag({ path: axePath });
    expect(await runAxe(page, '.kit-checkbox-field')).toEqual([]);
  }
});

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

for (const [id, column] of [['components-calendar--min-and-max', 274], ['components-calendar--range-empty', 274], ['components-calendar--min-and-max', 338]] as const) {
  test(`${id} at 200% text in a ${column}px column: days and weekdays never overlap or crowd, days stay 24px targets`, async ({ page }) => {
    await page.setViewportSize({ width: 390, height: 844 });
    await page.goto(`/iframe.html?id=${id}&viewMode=story&globals=mode:light;contrast:medium`);
    await page.addStyleTag({ content: `html { font-size: 200% !important; } #storybook-root { inline-size: ${column}px; }` });
    await expect(page.locator('.kit-calendar__cell').first()).toBeVisible();
    await page.evaluate(() => document.fonts.ready);
    await noSideways(page, 390);
    const overlaps = await page.evaluate(() => {
      const boxes = (selector: string) =>
        [...document.querySelectorAll<HTMLElement>(selector)].filter((node) => node.offsetParent !== null).map((node) => node.getBoundingClientRect());
      const clash = (rects: DOMRect[]) =>
        rects.some((a, i) => rects.some((b, j) => j > i && a.left < b.right - 0.5 && b.left < a.right - 0.5 && a.top < b.bottom - 0.5 && b.top < a.bottom - 0.5));
      const fits = [...document.querySelectorAll<HTMLElement>('.kit-calendar__cell')].every((cell) => {
        const date = cell.querySelector('.kit-calendar__date')!.getBoundingClientRect();
        const box = cell.getBoundingClientRect();
        return date.left >= box.left - 0.5 && date.right <= box.right + 0.5 && box.width >= 24 && box.height >= 24;
      });
      const dates = boxes('.kit-calendar__date');
      const crowded = dates.some((a) => dates.some((b) => Math.abs(a.top - b.top) < 1 && b.left > a.left && b.left - a.right < 6));
      return { dates: clash(dates), crowded, weekdays: clash(boxes('.kit-calendar__weekday span')), fits };
    });
    expect(overlaps).toEqual({ dates: false, crowded: false, weekdays: false, fits: true });
  });
}

test('text area with autoGrow at 200% text in a phone column: the placeholder and typed lines are never cut off, maxRows caps it', async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 });
  await page.goto('/iframe.html?id=components-textarea--auto-grow&viewMode=story&globals=mode:light;contrast:medium');
  await page.addStyleTag({ content: 'html { font-size: 200% !important; } #storybook-root { inline-size: 338px; }' });
  const area = page.getByRole('textbox');
  await expect(area).toBeVisible();
  await page.evaluate(() => document.fonts.ready);
  const fits = () => area.evaluate((node) => {
    const mirror = node.parentElement!.querySelector('.kit-text-area__mirror')!.getBoundingClientRect();
    return { clipped: node.scrollHeight > node.clientHeight + 1, lines: Math.round(node.clientHeight / parseFloat(getComputedStyle(node).lineHeight)), mirror: Math.round(mirror.height) };
  });
  const empty = await fits();
  expect(empty.clipped).toBe(false);
  expect(empty.lines).toBeGreaterThan(2);
  await area.fill('One\nTwo\nThree\nFour\nFive\nSix\nSeven\nEight\nNine\nTen');
  const typed = await fits();
  expect(typed.clipped).toBe(false);
  expect(typed.lines).toBeGreaterThanOrEqual(10);

  await page.goto('/iframe.html?id=components-textarea--auto-grow-capped&viewMode=story&globals=mode:light;contrast:medium');
  await page.addStyleTag({ content: 'html { font-size: 200% !important; } #storybook-root { inline-size: 338px; }' });
  const capped = await page.getByRole('textbox').evaluate((node) => Math.round(node.clientHeight / parseFloat(getComputedStyle(node).lineHeight)));
  expect(capped).toBe(4);
});

test('input weight token: the text takes it in both fields, and an autoGrow area measures its lines at that weight', async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 });
  const weigh = (weight: string) => page.evaluate((value) => document.documentElement.style.setProperty('--kit-comp-text-field-input-weight', value), weight);
  await page.goto('/iframe.html?id=components-textfield--default&viewMode=story&globals=mode:light;contrast:medium');
  const weightOf = () => page.getByRole('textbox').evaluate((node) => getComputedStyle(node).fontWeight);
  expect(await weightOf()).toBe('400');
  await weigh('600');
  expect(await weightOf()).toBe('600');

  await page.goto('/iframe.html?id=components-textarea--auto-grow&viewMode=story&globals=mode:light;contrast:medium');
  const area = page.getByRole('textbox');
  await area.fill('The quick brown fox jumps over the lazy dog while many more warm words follow along. '.repeat(6));
  await page.evaluate(() => document.fonts.ready);
  const measure = () => area.evaluate((node) => ({ weight: getComputedStyle(node).fontWeight, mirror: getComputedStyle(node.parentElement!.querySelector('.kit-text-area__mirror')!).fontWeight, clipped: node.scrollHeight > node.clientHeight + 1, height: node.clientHeight }));
  const regular = await measure();
  expect(regular).toMatchObject({ weight: '400', mirror: '400', clipped: false });
  await weigh('900');
  await page.evaluate(() => document.fonts.ready);
  const heavy = await measure();
  expect(heavy).toMatchObject({ weight: '900', mirror: '900', clipped: false });
  // The heavier text needs more lines, so a copy left at the regular weight would cut the last ones off.
  expect(heavy.height).toBeGreaterThan(regular.height);
});

test('list rows at 200% text on a phone: label, supporting and trailing text wrap inside their own columns, never overlap', async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 });
  await page.goto('/iframe.html?id=components-list--settings-rows&viewMode=story&globals=mode:light;contrast:medium');
  await page.addStyleTag({ content: 'html { font-size: 200% !important; }' });
  await expect(page.locator('.kit-list-item').first()).toBeVisible();
  await page.evaluate(() => document.fonts.ready);
  await noSideways(page, 390);
  const rows = await page.locator('.kit-list-item__row').evaluateAll((nodes) =>
    nodes.map((row) => {
      const parts = [...row.children] as HTMLElement[];
      const boxes = parts.map((part) => part.getBoundingClientRect());
      const apart = boxes.every((a, i) => boxes.every((b, j) => j <= i || a.right <= b.left + 0.5 || b.right <= a.left + 0.5));
      const lines = [...row.querySelectorAll<HTMLElement>('.kit-list-item__label, .kit-list-item__trailing')];
      const contained = lines.every((line) => line.scrollWidth <= line.clientWidth + 1);
      const inside = boxes.every((box) => box.right <= row.getBoundingClientRect().right + 0.5);
      return { apart, contained, inside };
    }),
  );
  for (const row of rows) expect(row).toEqual({ apart: true, contained: true, inside: true });
});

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

for (const [width, scale, oneRow] of [[1280, 100, true], [390, 100, true], [360, 200, false]] as const) {
  test(`equal segments as a flex item at ${width}px, ${scale}% text: ${oneRow ? 'one row of seven' : 'wrapped inside the page'}`, async ({ page }) => {
    await page.setViewportSize({ width, height: 800 });
    await page.goto(chartStory('connectedbuttongroup--equal-in-flex-row'));
    await page.addStyleTag({ content: `html { font-size: ${scale}% !important; }` });
    const items = page.locator('.kit-connected-button');
    await expect(items).toHaveCount(7);
    const boxes = await items.evaluateAll((nodes) => nodes.map((node) => node.getBoundingClientRect()).map((box) => ({ top: Math.round(box.top), right: box.right, width: box.width })));
    if (oneRow) expect(new Set(boxes.map((box) => box.top)).size).toBe(1);
    expect(boxes.every((box) => box.width >= 24)).toBe(true);
    expect(await page.evaluate(() => document.documentElement.scrollWidth <= document.documentElement.clientWidth)).toBe(true);
  });
}

for (const [width, scale] of [[400, 100], [400, 200], [1000, 100], [1000, 200]] as const) {
  test(`line end labels at ${width}px, ${scale}% text keep clear of the whole line, the end dot and every gridline`, async ({ page }) => {
    await page.setViewportSize({ width, height: 900 });
    await page.goto(chartStory('chart--line-endings'));
    await page.addStyleTag({ content: `html { font-size: ${scale}% !important; }` });
    await expect(page.locator('.kit-chart__callout').first()).toBeVisible();
    const clashes = await page.locator('figure').evaluateAll((figures) =>
      figures.flatMap((figure) => {
        const plot = figure.querySelector('.kit-chart__plot')!;
        const label = plot.querySelector('.kit-chart__callout')!.getBoundingClientRect();
        const box = plot.getBoundingClientRect();
        const stroke = parseFloat(getComputedStyle(plot.querySelector('path')!).strokeWidth) || 2;
        const clear = stroke / 2 + 0.5;
        const hits = (x: number, y: number) => x > label.left - clear && x < label.right + clear && y > label.top - clear && y < label.bottom + clear;
        const path = plot.querySelector<SVGPathElement>('path')!;
        const svg = path.ownerSVGElement!.getBoundingClientRect();
        const length = path.getTotalLength();
        const onLine = Array.from({ length: 400 }, (_, step) => path.getPointAtLength((length * step) / 399)).some((point) => hits(svg.left + (point.x / 100) * svg.width, svg.top + (point.y / 100) * svg.height));
        const dots = [...plot.querySelectorAll('.kit-chart__marker')].map((marker) => marker.getBoundingClientRect()).filter((dot) => dot.width > 0);
        const dot = dots.at(-1)!;
        const onDot = dot.left < label.right && label.left < dot.right && dot.top < label.bottom && label.top < dot.bottom;
        const onGrid = [...plot.querySelectorAll('.kit-chart__grid')].map((grid) => grid.getBoundingClientRect()).some((grid) => grid.top < label.bottom + clear && label.top - clear < grid.bottom && grid.left < label.right && label.left < grid.right);
        const outside = label.top < box.top - 0.5 || label.bottom > box.bottom + 0.5 || label.left < box.left - 0.5 || label.right > box.right + 0.5;
        const name = figure.querySelector('.kit-chart__label')!.textContent;
        return [onLine && `${name}: line`, onDot && `${name}: dot`, onGrid && `${name}: gridline`, outside && `${name}: outside`].filter(Boolean);
      }),
    );
    expect(clashes).toEqual([]);
  });
}

for (const id of ['chart--compact', 'chart--compact-three-series', 'chart--line', 'chart--line-three-series', 'chart--bars-30-days']) {
  test(`${id} at 400px and 200% text cuts no words, and its readout keeps clear of the caption, legend and plot`, async ({ page }) => {
    await page.setViewportSize({ width: 400, height: 900 });
    await page.goto(chartStory(id));
    await page.addStyleTag({ content: 'html { font-size: 200% !important; }' });
    const figure = page.locator('figure').first();
    await expect(figure).toBeVisible();
    const look = await figure.evaluate((node) => {
      const cut = [...node.querySelectorAll('*')].filter((element) => getComputedStyle(element).clipPath === 'none').filter((element) => getComputedStyle(element).textOverflow === 'ellipsis' || (element.scrollWidth > element.clientWidth + 1 && getComputedStyle(element).overflowX === 'hidden'));
      const readout = node.querySelector('.kit-chart__slot[data-last] .kit-chart__readout')!.getBoundingClientRect();
      const caption = node.querySelector('figcaption')!.getBoundingClientRect();
      const toggle = node.querySelector('.kit-chart__toggle')!.getBoundingClientRect();
      const legend = node.querySelector('.kit-chart__legend')?.getBoundingClientRect();
      const plot = node.querySelector('.kit-chart__plot')!.getBoundingClientRect();
      return { cut: cut.length, belowCaption: readout.top >= Math.max(caption.bottom, toggle.bottom, legend?.bottom ?? 0) - 0.5, abovePlot: readout.bottom <= plot.top + 0.5 };
    });
    expect(look).toEqual({ cut: 0, belowCaption: true, abovePlot: true });
  });
}

for (const id of ['chart--line', 'chart--compact']) {
  test(`${id}: the table toggle is a 48 by 48 target even with a one-word label`, async ({ page }) => {
    await page.setViewportSize({ width: 1000, height: 800 });
    await page.goto(chartStory(id));
    const toggle = page.locator('.kit-chart__toggle');
    await expect(toggle).toBeVisible();
    await page.evaluate(() => {
      for (const words of document.querySelectorAll('.kit-chart__toggle-table, .kit-chart__toggle-room > span:first-child')) words.textContent = 'Table';
    });
    const box = await toggle.evaluate((node) => node.getBoundingClientRect().toJSON() as DOMRect);
    expect(box.width).toBeGreaterThanOrEqual(48);
    expect(box.height).toBeGreaterThanOrEqual(48);
  });
}

const optIn = `:root, [class] {
  --kit-comp-card-empty-container: var(--kit-sys-color-surface-container-high);
  --kit-comp-search-field-indicator-width: 1px;
  --kit-comp-search-field-indicator-width-focus: 2px;
  --kit-comp-file-drop-container: var(--kit-sys-color-surface-container-high);
  --kit-comp-file-drop-padding: 16px;
}`;
for (const mode of ['light', 'dark']) {
  for (const themed of [false, true]) {
    test(`empty card, search field and drop region, ${mode}, ${themed ? 'a theme that opts in: fills off the page and a 3:1 indicator, thicker on focus' : 'defaults: unchanged'}`, async ({ page }) => {
      const read = async (id: string, selector: string, focus = false) => {
        await page.goto(chartStory(id, mode));
        if (themed) await page.addStyleTag({ content: optIn });
        const target = page.locator(selector).first();
        await expect(target).toBeVisible();
        if (focus) await page.locator('.kit-search-field input').first().focus();
        return target.evaluate((node) => {
          const rgb = (text: string) => (text.match(/rgba?\(([^)]+)\)/)?.[1] ?? '0,0,0,0').split(',').map((part) => parseFloat(part));
          const lum = ([r, g, b]: number[]) => [r!, g!, b!].map((c) => ((c /= 255) <= 0.03928 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4)).reduce((sum, c, i) => sum + c * [0.2126, 0.7152, 0.0722][i]!, 0);
          let ground = node.parentElement!;
          while (ground && rgb(getComputedStyle(ground).backgroundColor)[3] === 0) ground = ground.parentElement!;
          const page = rgb(getComputedStyle(ground ?? document.body).backgroundColor);
          const style = getComputedStyle(node);
          const fill = rgb(style.backgroundColor);
          const shadow = style.boxShadow;
          const line = rgb(shadow);
          const [a, b] = [lum(line), lum(page)].sort((x, y) => y - x);
          return { filled: (fill[3] ?? 1) > 0 && fill.slice(0, 3).join() !== page.slice(0, 3).join(), lineWidth: Math.abs(parseFloat(shadow.match(/(-?[\d.]+)px 0px 0px/)?.[1] ?? '0')), lineContrast: (a! + 0.05) / (b! + 0.05), padding: parseFloat(style.paddingTop) };
        });
      };
      const card = await read('card--include', '.kit-card[data-include="empty"]');
      const search = await read('searchfield--empty', '.kit-search-field__container');
      const focused = await read('searchfield--empty', '.kit-search-field__container', true);
      const drop = await read('filedrop--default', '.kit-file-drop');
      if (!themed) {
        expect({ card: card.filled, line: search.lineWidth, focusLine: focused.lineWidth, drop: drop.filled, padding: drop.padding }).toEqual({ card: false, line: 0, focusLine: 0, drop: false, padding: 0 });
      } else {
        expect({ card: card.filled, line: search.lineWidth, focusLine: focused.lineWidth, drop: drop.filled, padding: drop.padding }).toEqual({ card: true, line: 1, focusLine: 2, drop: true, padding: 16 });
        expect(search.lineContrast).toBeGreaterThanOrEqual(3);
        expect(focused.lineContrast).toBeGreaterThanOrEqual(3);
      }
    });
  }
}


// 10.9.0 (#183, #186, #188, #189, #194, #195, #198)

test('alert dialog with a description: the message is the dialog\'s accessible description (#194)', async ({ page }) => {
  await page.goto('/iframe.html?id=components-dialog--alert-dialog&viewMode=story&globals=mode:light;contrast:medium');
  const dialog = page.getByRole('alertdialog', { name: 'Delete this list?' });
  await expect(dialog).toBeVisible();
  await expect(dialog).toHaveAccessibleDescription('This cannot be undone.');
  await expect(dialog.locator('.kit-dialog__description')).toBeVisible();
});

for (const story of ['pending-then-gone', 'pending-then-gone-quickly']) {
  test(`a pending button the view replaces leaves no unnamed announcement behind, and axe passes while it would last (${story}, #189)`, async ({ page }) => {
    await page.goto(`/iframe.html?id=components-button--${story}&viewMode=story&globals=mode:light;contrast:medium`);
    await page.getByRole('button', { name: 'Save' }).click();
    await expect(page.getByRole('status')).toHaveText('Not saved. Try again later.');
    // React Aria adds its first announcement after 100ms and removes it after 7s; check well inside that.
    await page.waitForTimeout(400);
    const unnamed = await page.evaluate(() =>
      [...document.querySelectorAll('[data-live-announcer] [aria-labelledby]')].filter((node) =>
        node.getAttribute('aria-labelledby')!.split(/\s+/).some((id) => !document.getElementById(id)),
      ).length,
    );
    expect(unnamed).toBe(0);
    await page.addScriptTag({ path: axePath });
    const violations = await page.evaluate(async () => {
      type Axe = { run: (context: object, options?: object) => Promise<{ violations: { id: string }[] }> };
      const { axe } = window as unknown as { axe: Axe };
      return (await axe.run(document, { runOnly: ['wcag2a', 'wcag2aa'] })).violations.map((violation) => violation.id);
    });
    expect(violations).not.toContain('role-img-alt');
  });
}

for (const scale of [100, 200]) {
  test(`date-time picker field in a 390px window at ${scale}% text: every hour, minute, AM/PM and date segment is a 24px target, axe target-size passes (#188)`, async ({ page }) => {
    await page.setViewportSize({ width: 390, height: 800 });
    await page.goto('/iframe.html?id=components-datetimepicker--field&viewMode=story&globals=mode:light;contrast:medium');
    await page.addStyleTag({ content: `html { font-size: ${scale}% !important; }` });
    const segments = page.getByRole('spinbutton');
    await expect(segments).toHaveCount(6);
    await page.evaluate(() => document.fonts.ready);
    const boxes = await segments.evaluateAll((nodes) => nodes.map((node) => ({ type: (node as HTMLElement).dataset.type, width: node.getBoundingClientRect().width, height: node.getBoundingClientRect().height })));
    expect(boxes.map((box) => box.type)).toEqual(expect.arrayContaining(['hour', 'minute', 'dayPeriod']));
    expect(boxes.filter((box) => box.width < 24 - 0.01 || box.height < 24 - 0.01)).toEqual([]);
    await page.addScriptTag({ path: axePath });
    const violations = await page.evaluate(async () => {
      type Axe = { run: (context: object, options?: object) => Promise<{ violations: { id: string; nodes: { target: string[] }[] }[] }> };
      const { axe } = window as unknown as { axe: Axe };
      const { violations } = await axe.run({ include: ['.kit-date-time-picker, .kit-date-picker, .kit-field'] }, { runOnly: ['target-size'] });
      return violations.map((violation) => `${violation.id}: ${violation.nodes.map((node) => node.target.join(' ')).join(', ')}`);
    });
    expect(violations).toEqual([]);
  });
}

for (const scale of [100, 200]) {
  test(`icon button count badge at ${scale}% text: on the icon's top-end corner, growing away from the glyph, its figures inside it, hidden from assistive technology, readable (#195)`, async ({ page }) => {
    await page.goto(chartStory('iconbutton--with-badge'));
    await page.addStyleTag({ content: `html { font-size: ${scale}% !important; }` });
    await page.evaluate(() => document.fonts.ready);
    const buttons = page.locator('[data-proof="badge"] .kit-icon-button');
    await expect(buttons).toHaveCount(4);
    const looks = await buttons.evaluateAll((nodes) =>
      nodes.map((node) => {
        const icon = node.querySelector('.kit-icon-button__icon')!.getBoundingClientRect();
        const badge = node.querySelector('.kit-icon-button__badge');
        if (!badge) return null;
        const box = badge.getBoundingClientRect();
        const overlap = Math.max(0, Math.min(box.right, icon.right) - Math.max(box.left, icon.left)) * Math.max(0, Math.min(box.bottom, icon.bottom) - Math.max(box.top, icon.top));
        return {
          text: badge.textContent,
          hidden: badge.getAttribute('aria-hidden'),
          position: getComputedStyle(badge).position,
          // The bottom-start corner, relative to the icon's top-end corner.
          start: box.left - icon.right,
          bottom: box.bottom - icon.top,
          overlap,
          fits: badge.scrollWidth <= badge.clientWidth + 0.5 && badge.scrollHeight <= badge.clientHeight + 0.5,
          tallEnough: box.height >= 16 - 0.01 && box.width >= box.height - 0.01,
          aboveIcon: box.top < icon.top,
          pastIcon: box.right > icon.right,
        };
      }),
    );
    expect(looks.map((look) => look?.text ?? null)).toEqual(['3', '99+', '50+', null]);
    for (const look of looks.slice(0, 3)) {
      expect(look!.hidden).toBe('true');
      expect(look!.position).toBe('absolute');
      // Material 3: the badge reaches 12px back over the icon and 14px down, whatever the text size.
      expect(Math.abs(look!.start + 12)).toBeLessThanOrEqual(0.5);
      expect(Math.abs(look!.bottom - 14)).toBeLessThanOrEqual(0.5);
      expect(look!.overlap).toBeLessThanOrEqual(12 * 14 + 1);
      expect(look!.fits).toBe(true);
      expect(look!.tallEnough).toBe(true);
      expect(look!.aboveIcon && look!.pastIcon).toBe(true);
    }
    const ratios = await contrastOf(page, [{ selector: '.kit-icon-button__badge', ink: 'color', against: 'background-color' }]);
    for (const { ratio } of ratios) expect(ratio).toBeGreaterThanOrEqual(4.5);
  });
}

for (const [scale, dir] of [[100, 'ltr'], [200, 'ltr'], [200, 'rtl']] as const) {
  test(`icon button count badge at ${scale}% text, ${dir}: never covers the control right beside it, and a short count moves nothing (#225)`, async ({ page }) => {
    await page.goto(chartStory('iconbutton--with-badge'));
    await page.addStyleTag({ content: `html { font-size: ${scale}% !important; } [data-proof="badge"] { gap: 0 !important; }` });
    await expect(page.locator('[data-proof="badge"] .kit-icon-button')).toHaveCount(4);
    await page.evaluate((value) => {
      document.documentElement.dir = value;
      return document.fonts.ready;
    }, dir);
    const looks = await page.locator('[data-proof="badge"] .kit-icon-button').evaluateAll((nodes, rtl) =>
      nodes.map((node, index) => {
        const badge = node.querySelector('.kit-icon-button__badge')?.getBoundingClientRect();
        const next = nodes[index + 1]?.getBoundingClientRect();
        const room = parseFloat(getComputedStyle(node).marginInlineEnd);
        if (!badge || !next) return { room, over: 0, spare: 0 };
        const box = node.getBoundingClientRect();
        return { room, over: rtl ? next.right - badge.left : badge.right - next.left, spare: room - (rtl ? box.left - badge.left : badge.right - box.right) };
      }), dir === 'rtl');
    for (const look of looks) expect(look.over).toBeLessThanOrEqual(0.5);
    // The room is the badge's own overhang, not a guess far past it.
    for (const look of looks.filter(({ room }) => room > 0)) expect(look.spare).toBeLessThanOrEqual(scale === 200 ? 10 : 5);
    expect(looks[3]!.room).toBe(0);
    if (scale === 100) expect(looks[0]!.room).toBe(0);
  });
}

test('two plain page sections are one section gap apart, the rule in its middle (#183)', async ({ page }) => {
  await page.goto('/iframe.html?id=layout-pagesection--sequence&viewMode=story&globals=mode:light;contrast:medium');
  const sections = page.locator('.kit-page-section');
  await expect(sections).toHaveCount(2);
  const look = await sections.evaluateAll(([first, second]) => {
    const probe = document.createElement('div');
    probe.style.blockSize = 'var(--kit-comp-page-section-spacing)';
    second!.append(probe);
    const spacing = probe.getBoundingClientRect().height;
    probe.remove();
    const rule = parseFloat(getComputedStyle(second!).borderTopWidth);
    const end = first!.getBoundingClientRect().bottom;
    const ruleTop = second!.getBoundingClientRect().top;
    const header = second!.querySelector('.kit-page-section__header')!.getBoundingClientRect().top;
    return { spacing, rule, above: ruleTop - end, below: header - ruleTop - rule, total: header - end };
  });
  expect(look.spacing).toBe(24);
  expect(look.rule).toBeGreaterThan(0);
  expect(Math.abs(look.total - (look.spacing + look.rule))).toBeLessThanOrEqual(0.5);
  expect(Math.abs(look.above - look.below)).toBeLessThanOrEqual(0.5);
});

test('agenda: entries that arrive after the page was scrolled (a router restoring Back) keep that position; a fresh visit still opens at today (#186)', async ({ page }) => {
  await page.setViewportSize({ width: 1280, height: 900 });
  await page.goto(agendaStory('restored-scroll'));
  await expect(page.locator('[data-proof="late-entries"]')).toBeAttached();
  await page.evaluate(() => window.scrollTo(0, 400));
  const today = page.getByRole('heading', { level: 3, name: /Wednesday 9 December/ });
  await expect(today).toBeVisible();
  await page.waitForTimeout(300);
  expect(await page.evaluate(() => window.scrollY)).toBe(400);
  await page.goto(agendaStory('default'));
  await expect.poll(async () => Math.abs((await page.getByRole('heading', { level: 3, name: /Wednesday 9 December/ }).boundingBox())!.y)).toBeLessThan(24);
});

for (const scale of [100, 200]) {
  test(`equal connected button group beside a taller sibling and in column flexboxes at 390px, ${scale}% text: segments keep their own height (#198)`, async ({ page }) => {
    await page.setViewportSize({ width: 390, height: 1400 });
    await page.goto(chartStory('connectedbuttongroup--equal-beside-taller-sibling'));
    await page.addStyleTag({ content: `html { font-size: ${scale}% !important; }` });
    await page.evaluate(() => document.fonts.ready);
    for (const proof of ['row', 'column-field', 'column-bare']) {
      const look = await page.locator(`[data-proof="${proof}"]`).evaluate((root) => {
        const segments = [...root.querySelectorAll('.kit-connected-button')].map((node) => {
          const box = node.getBoundingClientRect();
          const label = node.querySelector('.kit-connected-button__label')!.getBoundingClientRect();
          return { height: box.height, natural: label.height };
        });
        const groupNode = root.querySelector('.kit-connected-button-group')!;
        const group = groupNode.getBoundingClientRect();
        const gap = parseFloat(getComputedStyle(groupNode).rowGap) || 0;
        const rows = new Set([...root.querySelectorAll('.kit-connected-button')].map((node) => Math.round(node.getBoundingClientRect().top))).size;
        const sibling = root.firstElementChild!.getBoundingClientRect();
        const field = root.querySelector('.kit-connected-button-group-field, .kit-connected-button-group')!.getBoundingClientRect();
        return { segments, groupHeight: group.height, gap, rows, siblingBottom: sibling.bottom, fieldBottom: field.bottom };
      });
      expect(look.segments).toHaveLength(5);
      // At most the target or the tallest wrapped words and their padding, never the row's or the column's height.
      const tallest = Math.max(48, Math.max(...look.segments.map((segment) => segment.natural)) + 24) + 1;
      for (const segment of look.segments) {
        expect(segment.height).toBeGreaterThanOrEqual(48);
        expect(segment.height).toBeLessThanOrEqual(tallest);
      }
      // The group is only as tall as its rows of segments.
      expect(look.groupHeight).toBeLessThanOrEqual(look.rows * Math.max(...look.segments.map((segment) => segment.height)) + (look.rows - 1) * look.gap + 1);
      if (proof === 'row') expect(Math.abs(look.fieldBottom - look.siblingBottom)).toBeLessThanOrEqual(1);
    }
  });
}

// 10.10.0 (#193)

test('formatting toolbar above a text area: Bold wraps the selection, keeps it selected and focused, and shows pressed by more than colour; axe passes (#193)', async ({ page }) => {
  await page.emulateMedia({ reducedMotion: 'reduce' });
  await page.goto('/iframe.html?id=components-textarea--formatting-toolbar&viewMode=story&globals=mode:light;contrast:medium');
  const area = page.getByRole('textbox', { name: 'Message' });
  const bold = page.getByRole('toolbar', { name: 'Formatting' }).getByRole('button', { name: 'Bold' });
  await expect(area).toBeVisible();
  await page.evaluate(() => document.fonts.ready);
  await expect(bold).toHaveAttribute('aria-pressed', 'false');
  const look = () =>
    bold.evaluate((node) => {
      const style = getComputedStyle(node);
      return { fill: style.backgroundColor, edge: style.boxShadow };
    });
  const off = await look();

  // The reader selects "with" from the keyboard; the app hears it through onSelectionChange.
  await area.evaluate((node: HTMLTextAreaElement) => node.focus());
  await area.press('Home');
  for (let step = 0; step < 11; step += 1) await area.press('ArrowRight');
  for (let step = 0; step < 4; step += 1) await area.press('Shift+ArrowRight');
  await bold.click();
  await expect(area).toHaveValue('Plain text **with** a few words to format.');
  await expect(area).toBeFocused();
  expect(await area.evaluate((node: HTMLTextAreaElement) => [node.selectionStart, node.selectionEnd])).toEqual([13, 17]);
  await expect(bold).toHaveAttribute('aria-pressed', 'true');

  // Pressed differs from unpressed by more than colour: a drawn edge appears, and the fill changes.
  await page.mouse.move(0, 0);
  const on = await look();
  expect(off.edge).toBe('none');
  expect(on.edge).toMatch(/inset/);
  expect(on.edge).not.toMatch(/ 0px inset|^none$/);
  // The fill eases in over the short motion duration, so wait for it.
  await expect.poll(async () => (await look()).fill).not.toBe(off.fill);

  // Keyboard: back to the toolbar, Enter on Bold unwraps and returns to the field with the same text selected.
  await page.keyboard.press('Shift+Tab');
  await expect(bold).toBeFocused();
  await page.keyboard.press('Enter');
  await expect(area).toHaveValue('Plain text with a few words to format.');
  await expect(area).toBeFocused();
  expect(await area.evaluate((node: HTMLTextAreaElement) => [node.selectionStart, node.selectionEnd])).toEqual([11, 15]);
  await expect(bold).toHaveAttribute('aria-pressed', 'false');

  await page.addScriptTag({ path: axePath });
  const violations = await page.evaluate(async () => {
    type Axe = { run: (context: object, options?: object) => Promise<{ violations: { id: string }[] }> };
    const { axe } = window as unknown as { axe: Axe };
    return (await axe.run(document, { runOnly: ['wcag2a', 'wcag2aa', 'wcag22aa'] })).violations.map((violation) => violation.id);
  });
  expect(violations).toEqual([]);
});

// #181: a grid with columns="12" keeps 12 equal columns at every window class.
const gridStory = (id: string, extra = '') => `/iframe.html?id=${id}&viewMode=story&globals=mode:light;contrast:medium${extra}`;
const boxesOf = (page: Page, selector: string) =>
  page.locator(selector).evaluateAll((nodes) => nodes.map((node) => node.getBoundingClientRect().toJSON() as DOMRect));

for (const [width, margin, gutter] of [[320, 16, 8], [600, 24, 16], [1280, 24, 24]] as const) {
  test(`grid with columns="12" at ${width}px: 12 equal columns, ${margin}px margins and ${gutter}px gutters, a 4/12 label and an 8/12 body on the column lines`, async ({ page }) => {
    await page.setViewportSize({ width, height: 800 });
    await page.goto(gridStory('layout-grid--twelve-columns'));
    await expect(page.locator('.kit-grid__item')).toHaveCount(15);
    const boxes = await boxesOf(page, '.kit-grid__item');
    const cells = boxes.slice(0, 12);
    const [label, body, full] = boxes.slice(12) as [DOMRect, DOMRect, DOMRect];
    for (const cell of cells) {
      expect(cell.top).toBeCloseTo(cells[0]!.top, 0);
      expect(cell.width).toBeCloseTo(cells[0]!.width, 0);
    }
    expect(cells[0]!.width).toBeGreaterThan(15);
    expect(cells[0]!.left).toBeCloseTo(margin, 0);
    expect(width - cells[11]!.right).toBeCloseTo(margin, 0);
    expect(cells[1]!.left - cells[0]!.right).toBeCloseTo(gutter, 0);
    expect(label.top).toBeGreaterThan(cells[0]!.bottom);
    expect(body.top).toBeCloseTo(label.top, 0);
    expect(label.left).toBeCloseTo(cells[0]!.left, 0);
    expect(label.right).toBeCloseTo(cells[3]!.right, 0);
    expect(body.left).toBeCloseTo(cells[4]!.left, 0);
    expect(body.right).toBeCloseTo(cells[11]!.right, 0);
    expect(full.left).toBeCloseTo(cells[0]!.left, 0);
    expect(full.right).toBeCloseTo(cells[11]!.right, 0);
    expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBeLessThanOrEqual(width);
  });
}

test('grid with columns 16 at 1280px: 16 columns, so a 4-column item is a quarter and a 12-column one fills the row beside it', async ({ page }) => {
  await page.setViewportSize({ width: 1280, height: 800 });
  await page.goto(gridStory('layout-grid--sixteen-columns'));
  await expect(page.locator('.kit-grid__item')).toHaveCount(3);
  const [four, twelve, full] = (await boxesOf(page, '.kit-grid__item')) as [DOMRect, DOMRect, DOMRect];
  const column = (1280 - 2 * 24 - 15 * 24) / 16;
  expect(four.width).toBeCloseTo(4 * column + 3 * 24, 0);
  expect(twelve.top).toBeCloseTo(four.top, 0);
  expect(twelve.right).toBeCloseTo(full.right, 0);
});

test('grid with columns="12" at 200% text in a 1280px window: still 12 columns, never fewer', async ({ page }) => {
  await page.setViewportSize({ width: 1280, height: 900 });
  await page.goto(gridStory('layout-grid--twelve-columns'));
  await page.addStyleTag({ content: 'html { font-size: 200% !important; }' });
  await expect(page.locator('.kit-grid__item')).toHaveCount(15);
  const cells = (await boxesOf(page, '.kit-grid__item')).slice(0, 12);
  for (const cell of cells) {
    expect(cell.top).toBeCloseTo(cells[0]!.top, 0);
    expect(cell.width).toBeCloseTo(cells[0]!.width, 0);
  }
  expect(cells[1]!.left).toBeGreaterThan(cells[0]!.right);
});

const stacked = (boxes: DOMRect[]) => {
  for (const [i, box] of boxes.entries()) {
    expect(box.left).toBeCloseTo(boxes[0]!.left, 0);
    expect(box.width).toBeCloseTo(boxes[0]!.width, 0);
    if (i > 0) expect(box.top).toBeGreaterThanOrEqual(boxes[i - 1]!.bottom);
  }
};

test('grid with columns="12" at 200% text on a phone: too narrow for 12 columns, so every item stacks in DOM order', async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 900 });
  await page.goto(gridStory('layout-grid--twelve-columns'));
  await page.addStyleTag({ content: 'html { font-size: 200% !important; }' });
  await expect(page.locator('.kit-grid__item')).toHaveCount(15);
  stacked(await boxesOf(page, '.kit-grid__item'));
  expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBeLessThanOrEqual(390);
});

test('grid with columns="12" under comfort in a 1280px window: every item stacks in DOM order', async ({ page }) => {
  await page.setViewportSize({ width: 1280, height: 800 });
  await page.goto(gridStory('layout-grid--twelve-columns-comfort'));
  await expect(page.locator('.kit-grid__item')).toHaveCount(3);
  stacked(await boxesOf(page, '.kit-grid__item'));
});

// #182: subgrid items and sections sit on the parent grid's column lines.
for (const width of [320, 600, 1280]) {
  test(`grid subgrid at ${width}px: the items inside an 8-column subgrid item sit on the page grid's column lines`, async ({ page }) => {
    await page.setViewportSize({ width, height: 800 });
    await page.goto(gridStory('layout-grid--subgrid'));
    await expect(page.locator('.kit-grid__item')).toHaveCount(17);
    const boxes = await boxesOf(page, '.kit-grid__item');
    const cells = boxes.slice(0, 12);
    const [outer, title, body, actions, aside] = boxes.slice(12) as [DOMRect, DOMRect, DOMRect, DOMRect, DOMRect];
    expect(outer.right).toBeCloseTo(cells[7]!.right, 0);
    expect(title.left).toBeCloseTo(cells[0]!.left, 0);
    expect(title.right).toBeCloseTo(cells[2]!.right, 0);
    expect(body.left).toBeCloseTo(cells[3]!.left, 0);
    expect(body.right).toBeCloseTo(cells[7]!.right, 0);
    expect(body.top).toBeCloseTo(title.top, 0);
    expect(actions.left).toBeCloseTo(cells[0]!.left, 0);
    expect(actions.right).toBeCloseTo(cells[7]!.right, 0);
    expect(actions.top).toBeGreaterThan(title.bottom);
    expect(aside.left).toBeCloseTo(cells[8]!.left, 0);
  });
}

test('grid subgrid under comfort: the subgrid item and the items inside it stack in DOM order', async ({ page }) => {
  await page.setViewportSize({ width: 1280, height: 900 });
  await page.goto(gridStory('layout-grid--subgrid', ';comfort:on'));
  await expect(page.locator('.kit-grid__item')).toHaveCount(17);
  const boxes = await boxesOf(page, '.kit-grid__item');
  stacked(boxes.slice(13, 16));
  expect(boxes[16]!.top).toBeGreaterThanOrEqual(boxes[15]!.bottom);
});

for (const width of [320, 1280]) {
  test(`page section subgrid at ${width}px: the title and the body's items sit on the page grid's column lines`, async ({ page }) => {
    await page.setViewportSize({ width, height: 800 });
    await page.goto(gridStory('layout-pagesection--subgrid'));
    await expect(page.locator('.kit-grid__item')).toHaveCount(14);
    const boxes = await boxesOf(page, '.kit-grid__item');
    const cells = boxes.slice(0, 12);
    const [label, body] = boxes.slice(12) as [DOMRect, DOMRect];
    const title = (await page.locator('.kit-page-section__title').boundingBox())!;
    expect(title.x).toBeCloseTo(cells[0]!.left, 0);
    expect(label.left).toBeCloseTo(cells[0]!.left, 0);
    expect(label.right).toBeCloseTo(cells[3]!.right, 0);
    expect(body.left).toBeCloseTo(cells[4]!.left, 0);
    expect(body.right).toBeCloseTo(cells[11]!.right, 0);
    expect(body.top).toBeCloseTo(label.top, 0);
  });
}

// #190: a viewport sheet is a reading modal over the window less its margins.
test('viewport sheet at 1280px: the window less 24px on every side, rounded corners, header actions in the title row, the body scrolls, no axe violations', async ({ page }) => {
  await page.emulateMedia({ reducedMotion: 'reduce' });
  await page.setViewportSize({ width: 1280, height: 800 });
  await page.goto(gridStory('components-sheet--viewport'));
  const dialog = page.getByRole('dialog', { name: 'Page 27' });
  await expect(dialog).toBeVisible();
  const sheet = await page.locator('.kit-sheet').evaluate((node) => ({ box: node.getBoundingClientRect().toJSON() as DOMRect, corners: ['borderTopLeftRadius', 'borderTopRightRadius', 'borderBottomLeftRadius', 'borderBottomRightRadius'].map((corner) => getComputedStyle(node)[corner as 'borderTopLeftRadius']) }));
  expect(sheet.box.left).toBeCloseTo(24, 0);
  expect(sheet.box.top).toBeCloseTo(24, 0);
  expect(sheet.box.right).toBeCloseTo(1256, 0);
  expect(sheet.box.bottom).toBeCloseTo(776, 0);
  expect(sheet.corners).toEqual(['4px', '4px', '4px', '4px']);
  const title = (await dialog.getByRole('heading', { name: 'Page 27' }).boundingBox())!;
  for (const name of ['Zoom out', 'Zoom in', 'Fit width', 'Close']) {
    const button = (await dialog.getByRole('button', { name, exact: true }).boundingBox())!;
    expect(button.y).toBeLessThan(title.y + title.height);
    expect(button.y + button.height).toBeGreaterThan(title.y);
    expect(button.x).toBeGreaterThan(title.x + title.width);
  }
  const content = page.locator('.kit-sheet__content');
  expect((await content.boundingBox())!.width).toBeGreaterThan(1100);
  const header = await page.locator('.kit-sheet__header').boundingBox();
  await content.evaluate((node) => node.scrollBy(0, 600));
  expect(await content.evaluate((node) => node.scrollTop)).toBeGreaterThan(0);
  expect((await page.locator('.kit-sheet__header').boundingBox())!.y).toBeCloseTo(header!.y, 0);
  await content.focus();
  await page.keyboard.press('End');
  await expect.poll(() => content.evaluate((node) => node.scrollTop + node.clientHeight >= node.scrollHeight - 1)).toBe(true);
  await page.addScriptTag({ path: axePath });
  expect(await runAxe(page, '.kit-sheet')).toEqual([]);
});

test('viewport sheet from its trigger: Escape and a scrim press close it, focus returns to the trigger, the field keeps its text', async ({ page }) => {
  await page.emulateMedia({ reducedMotion: 'reduce' });
  await page.setViewportSize({ width: 1280, height: 800 });
  await page.goto(gridStory('components-sheet--viewport-with-trigger'));
  await page.getByRole('textbox', { name: 'Verdict note' }).fill('Keep this note');
  const trigger = page.getByRole('button', { name: 'Open page 27' });
  for (const close of ['Escape', 'scrim'] as const) {
    await trigger.click();
    await expect(page.getByRole('dialog', { name: 'Page 27' })).toBeVisible();
    if (close === 'Escape') await page.keyboard.press('Escape');
    else await page.mouse.click(8, 400);
    await expect(page.getByRole('dialog')).toHaveCount(0);
    await expect(trigger).toBeFocused();
  }
  await expect(page.getByRole('textbox', { name: 'Verdict note' })).toHaveValue('Keep this note');
});

test('viewport sheet on a phone at 200% text: the whole window with no corners, every header action inside it, nothing sideways', async ({ page }) => {
  await page.emulateMedia({ reducedMotion: 'reduce' });
  await page.setViewportSize({ width: 390, height: 844 });
  await page.goto(gridStory('components-sheet--viewport'));
  await page.addStyleTag({ content: 'html { font-size: 200% !important; }' });
  await expect(page.getByRole('dialog')).toBeVisible();
  await page.evaluate(() => document.fonts.ready);
  const sheet = await page.locator('.kit-sheet').evaluate((node) => ({ box: node.getBoundingClientRect().toJSON() as DOMRect, corner: getComputedStyle(node).borderTopLeftRadius }));
  expect(sheet.box.top).toBeLessThanOrEqual(0.5);
  expect(sheet.box.height).toBeGreaterThanOrEqual(843);
  expect(sheet.corner).toBe('0px');
  for (const box of await boxesOf(page, '.kit-sheet__header .kit-button, .kit-sheet__header .kit-icon-button')) {
    expect(box.left).toBeGreaterThanOrEqual(-0.5);
    expect(box.right).toBeLessThanOrEqual(390.5);
  }
  await noSideways(page, 390);
});

// #191: square fields from --kit-sys-shape-field; buttons and chips keep the house corner.
for (const mode of ['light', 'dark']) {
  test(`square fields in ${mode}: every filled field and select menu at 0 radius, focus ring and indicators at 3:1, buttons and chips keep their corners`, async ({ page }) => {
    await page.emulateMedia({ reducedMotion: 'reduce' });
    await page.goto(`/iframe.html?id=proofs--square-fields-proof&viewMode=story&globals=mode:${mode};contrast:medium`);
    await expect(page.getByRole('heading', { level: 1, name: 'Square fields' })).toBeVisible();
    const radii = (selector: string) =>
      page.locator(selector).evaluateAll((nodes) => nodes.map((node) => ['borderTopLeftRadius', 'borderTopRightRadius', 'borderBottomLeftRadius', 'borderBottomRightRadius'].map((corner) => getComputedStyle(node)[corner as 'borderTopLeftRadius']).join(' ')));
    const fields = await radii('[data-proof="square-fields"] :is(.kit-field__container, .kit-search-field__container)');
    expect(fields.length).toBeGreaterThanOrEqual(7);
    expect(new Set(fields)).toEqual(new Set(['0px 0px 0px 0px']));
    expect(new Set(await radii('[data-proof="square-fields"] :is(.kit-button, .kit-chip__container)'))).toEqual(new Set(['4px 4px 4px 4px']));

    await page.getByRole('button', { name: /Size/ }).click();
    await expect(page.locator('.kit-select__popover')).toBeVisible();
    expect(await radii('.kit-select__popover')).toEqual(['0px 0px 0px 0px']);
    await page.keyboard.press('Escape');

    await page.locator('body').click({ position: { x: 1, y: 1 } });
    await page.keyboard.press('Tab');
    const name = page.getByRole('textbox', { name: 'Name' });
    await expect(name).toBeFocused();
    const ring = await page.locator('[data-proof="square-fields"] .kit-field__container').first().evaluate((node) => {
      const style = getComputedStyle(node);
      return { outline: style.outlineStyle, width: parseFloat(style.outlineWidth), indicator: style.boxShadow };
    });
    expect(ring.outline).toBe('solid');
    expect(ring.width).toBeGreaterThanOrEqual(2);
    expect(ring.indicator).toMatch(/inset/);
    const ratios = await contrastOf(page, [
      { selector: '[data-proof="square-fields"] .kit-field__container', ink: '--kit-sys-focus-color', against: 'page' },
      { selector: '[data-proof="square-fields"] .kit-field__container', ink: '--kit-comp-text-field-indicator', against: 'background-color' },
      { selector: '[data-proof="square-fields"] .kit-field__container', ink: '--kit-comp-text-field-indicator-focus', against: 'background-color' },
      { selector: '[data-proof="square-fields"] .kit-field__container', ink: '--kit-comp-text-field-error', against: 'background-color' },
    ]);
    expect(ratios.filter((each) => each.ratio < 3)).toEqual([]);
    await page.addScriptTag({ path: axePath });
    expect(await runAxe(page, '[data-proof="square-fields"]')).toEqual([]);
  });
}

const selectableStory = (id: string, mode = 'light', contrast = 'medium') =>
  `/iframe.html?id=components-selectablelist--${id}&viewMode=story&globals=mode:${mode};contrast:${contrast}`;

async function openSelectable(page: Page, id: string, mode?: string, contrast?: string) {
  await page.emulateMedia({ reducedMotion: 'reduce' });
  await page.goto(selectableStory(id, mode, contrast));
  await expect(page.locator('.kit-selectable-list-item').first()).toBeVisible();
  await page.evaluate(() => document.fonts.ready);
}

for (const dir of ['ltr', 'rtl'] as const) {
  test(`selectable list openIndicator="end" (${dir}): a closed row's chevron points to the row's end, an open row's points down (#212)`, async ({ page }) => {
    await openSelectable(page, 'open-indicator-end');
    // An RTL page sets both; the Storybook build rewrites :dir(rtl) as a list of right-to-left :lang()s, the package keeps :dir(rtl).
    if (dir === 'rtl') await page.evaluate(() => Object.assign(document.documentElement, { dir: 'rtl', lang: 'ar' }));
    // The chevron is a down mark; its transform turns the down vector (0, 1) to (c, d).
    const pointing = () =>
      page.locator('.kit-selectable-list-item__chevron').evaluateAll((marks) =>
        marks.map((mark) => {
          const { c, d } = new DOMMatrix(getComputedStyle(mark).transform === 'none' ? undefined : getComputedStyle(mark).transform);
          const open = mark.closest('.kit-selectable-list-item__disclosure')!.hasAttribute('data-expanded');
          return { open, way: Math.abs(d) > 0.99 ? (d > 0 ? 'down' : 'up') : c > 0.99 ? 'right' : c < -0.99 ? 'left' : `${c},${d}` };
        }),
      );
    const end = dir === 'rtl' ? 'left' : 'right';
    await expect.poll(pointing).toEqual([
      { open: true, way: 'down' },
      { open: false, way: end },
      { open: false, way: end },
    ]);
    const name = (await page.locator('.kit-selectable-list-item').nth(1).locator('.kit-selectable-list-item__summary strong').textContent())!;
    await page.getByRole('button', { name, exact: true }).click();
    await expect.poll(pointing).toEqual([
      { open: false, way: end },
      { open: true, way: 'down' },
      { open: false, way: end },
    ]);
  });
}

test('selectable list: the checkbox and the open control are separate targets of at least 48px; a button in the summary or panel is inside neither and takes its own press (#187)', async ({ page }) => {
  await openSelectable(page, 'destinations');
  const rows = await page.locator('.kit-selectable-list-item').evaluateAll((items) => {
    const interactive = 'a[href], button, input, select, textarea, [role="button"], [role="checkbox"], [tabindex]:not([tabindex="-1"])';
    return items.map((item) => {
      const check = item.querySelector('.kit-selectable-list-item__check')!.getBoundingClientRect();
      const open = item.querySelector('.kit-selectable-list-item__trigger')!.getBoundingClientRect();
      const nested = [...item.querySelectorAll(interactive)].filter((control) => control.parentElement?.closest(interactive)).length;
      const own = [...item.querySelectorAll('.kit-selectable-list-item__summary button, .kit-selectable-list-item__panel:not([hidden]) button')].map((button) => {
        button.scrollIntoView({ block: 'center' });
        const box = button.getBoundingClientRect();
        const hit = document.elementFromPoint(box.left + box.width / 2, box.top + box.height / 2);
        return { inTrigger: !!button.closest('.kit-selectable-list-item__trigger, .kit-selectable-list-item__check'), hitsItself: !!hit && button.contains(hit) };
      });
      return {
        check: [Math.round(check.width) >= 48, Math.round(check.height) >= 48],
        open: [Math.round(open.width) >= 48, Math.round(open.height) >= 48],
        apart: check.right <= open.left + 0.5,
        nested,
        own,
      };
    });
  });
  expect(rows).toHaveLength(3);
  for (const row of rows) {
    expect(row).toMatchObject({ check: [true, true], open: [true, true], apart: true, nested: 0 });
    for (const each of row.own) expect(each).toEqual({ inTrigger: false, hitsItself: true });
  }
  expect(rows.flatMap((row) => row.own).length).toBeGreaterThanOrEqual(5);

  const second = page.getByRole('button', { name: 'Second board' });
  await page.getByRole('button', { name: 'Fix' }).click();
  await expect(second).toHaveAttribute('aria-expanded', 'true');
  // A press on the summary's text lands on the open control under it.
  const name = (await page.locator('.kit-selectable-list-item').nth(2).locator('.kit-selectable-list-item__summary strong').boundingBox())!;
  await page.mouse.click(name.x + name.width / 2, name.y + name.height / 2);
  await expect(page.getByRole('button', { name: 'Third board' })).toHaveAttribute('aria-expanded', 'true');
  await expect(page.getByRole('checkbox', { name: 'Third board' })).not.toBeChecked();
});

test('selectable list with rows open passes axe (WCAG 2.2 AA) (#187)', async ({ page }) => {
  await openSelectable(page, 'destinations');
  await expect(page.getByRole('button', { name: 'First board' })).toHaveAttribute('aria-expanded', 'true');
  await page.addScriptTag({ path: axePath });
  expect(await runAxeWcag(page, '.kit-selectable-list')).toEqual([]);
});

test('selectable list at 200% text on a phone: nothing sideways, every part inside its row, the panel inside the row (#187)', async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 });
  await openSelectable(page, 'destinations');
  await page.addStyleTag({ content: 'html { font-size: 200% !important; }' });
  await page.evaluate(() => document.fonts.ready);
  await noSideways(page, 390);
  const rows = await page.locator('.kit-selectable-list-item').evaluateAll((items) =>
    items.map((item) => {
      const edge = item.getBoundingClientRect();
      const parts = [...item.querySelectorAll('.kit-selectable-list-item__check, .kit-selectable-list-item__summary, .kit-selectable-list-item__chevron, .kit-selectable-list-item__panel:not([hidden]) *')];
      return parts.every((part) => {
        const box = part.getBoundingClientRect();
        return box.left >= edge.left - 0.5 && box.right <= edge.right + 0.5;
      });
    }),
  );
  expect(rows).toEqual([true, true, true]);
});

for (const mode of ['light', 'dark']) {
  test(`selectable list in ${mode} at standard contrast: the chosen box, its mark and the unchosen box edge reach 3:1 (#187)`, async ({ page }) => {
    await openSelectable(page, 'destinations', mode, 'standard');
    const ratios = await contrastOf(page, [
      { selector: '.kit-selectable-list-item[data-selected] .kit-checkbox__box', ink: 'background-color', against: 'background-color', from: '.kit-selectable-list-item__disclosure' },
      { selector: '.kit-selectable-list-item[data-selected] .kit-checkbox__box', ink: 'color', against: 'background-color' },
      { selector: '.kit-selectable-list-item:not([data-selected]) .kit-checkbox__box', ink: 'border-inline-start-color', against: 'page' },
    ]);
    expect(ratios).toHaveLength(5);
    expect(ratios.filter((each) => each.ratio < 3)).toEqual([]);
  });
}

for (const mode of ['light', 'dark']) {
  for (const contrast of ['standard', 'medium']) {
    test(`selectable list disabled rows in ${mode} at ${contrast} contrast: the dashed box edge and a chosen box's mark reach 3:1 against the row (#199)`, async ({ page }) => {
      await openSelectable(page, 'disabled', mode, contrast);
      const edges = await page.locator('.kit-selectable-list-item[data-disabled] .kit-checkbox__box').evaluateAll((boxes) =>
        boxes.map((box) => getComputedStyle(box).borderInlineStartStyle),
      );
      expect(edges).toEqual(['dashed', 'dashed', 'dashed']);
      const row = '.kit-selectable-list-item__disclosure';
      const ratios = await contrastOf(page, [
        { selector: '.kit-selectable-list-item[data-disabled][data-selected] .kit-checkbox__box', ink: 'border-inline-start-color', against: 'background-color', from: row },
        { selector: '.kit-selectable-list-item[data-disabled][data-selected] .kit-checkbox__box', ink: 'color', against: 'background-color', from: row },
        { selector: '.kit-selectable-list-item[data-disabled]:not([data-selected]) .kit-checkbox__box', ink: 'border-inline-start-color', against: 'page' },
      ]);
      expect(ratios).toHaveLength(5);
      expect(ratios.filter((each) => each.ratio < 3)).toEqual([]);
    });
  }
}

test('selectable list: a press or a key on a disabled checkbox chooses nothing, it is announced disabled, and its row still opens (#199)', async ({ page }) => {
  await openSelectable(page, 'disabled');
  const third = page.getByRole('checkbox', { name: 'Third board' });
  await expect(third).toBeDisabled();
  await expect(page.getByRole('checkbox', { name: 'First board' })).toBeDisabled();
  await expect(page.getByRole('checkbox', { name: 'Fourth board' })).toBeEnabled();
  const box = (await page.locator('.kit-selectable-list-item').nth(2).locator('.kit-checkbox__box').boundingBox())!;
  await page.mouse.click(box.x + box.width / 2, box.y + box.height / 2);
  await expect(third).not.toBeChecked();
  await page.locator('.kit-selectable-list-item').nth(2).locator('input[type="checkbox"]').evaluate((input: HTMLInputElement) => input.focus());
  await page.keyboard.press('Space');
  await expect(third).not.toBeChecked();
  await expect(page.getByRole('checkbox', { name: 'First board' })).toBeChecked();
  const open = page.getByRole('button', { name: 'Third board' });
  await open.click();
  await expect(open).toHaveAttribute('aria-expanded', 'true');
  await expect(third).not.toBeChecked();
  // Opening this row closes the second one; React Aria marks its panel aria-hidden just before it hides it.
  await expect(page.locator('.kit-selectable-list-item__panel[aria-hidden="true"]:not([hidden])')).toHaveCount(0);
  await page.addScriptTag({ path: axePath });
  expect(await runAxeWcag(page, '.kit-selectable-list')).toEqual([]);
});

test('selectable list: a row without a panel has no open control in the accessibility tree, its summary spans the row, and it paints closed with its id in expandedKeys (#199)', async ({ page }) => {
  await openSelectable(page, 'without-panel');
  const list = page.getByRole('list', { name: 'Destinations' });
  await expect(list.getByRole('button', { name: 'First board' })).toHaveCount(1);
  for (const name of ['Second board', 'Third board']) {
    await expect(list.getByRole('button', { name })).toHaveCount(0);
    await expect(list.getByRole('checkbox', { name })).toHaveCount(1);
  }
  const tree = await list.ariaSnapshot();
  expect(tree.match(/button "(Second|Third) board"/g)).toBeNull();
  expect(tree.match(/button "First board"/g)).toHaveLength(1);
  const rows = await page.locator('.kit-selectable-list-item:not([data-expandable])').evaluateAll((items) =>
    items.map((item) => {
      const row = item.querySelector('.kit-selectable-list-item__disclosure')!.getBoundingClientRect();
      const check = item.querySelector('.kit-selectable-list-item__check')!.getBoundingClientRect();
      const summary = item.querySelector('.kit-selectable-list-item__summary')!;
      const box = summary.getBoundingClientRect();
      const end = parseFloat(getComputedStyle(summary).paddingInlineEnd);
      return { starts: Math.abs(box.left - check.right) < 0.5, spans: Math.abs(row.right - box.right) < 0.5, padded: end > 0, chevrons: item.querySelectorAll('.kit-selectable-list-item__chevron').length };
    }),
  );
  expect(rows).toEqual([
    { starts: true, spans: true, padded: true, chevrons: 0 },
    { starts: true, spans: true, padded: true, chevrons: 0 },
  ]);
  // The second row's id is in expandedKeys, yet it paints as closed, the same as the third.
  const looks = await page.locator('.kit-selectable-list-item:not([data-expandable]) .kit-selectable-list-item__disclosure').evaluateAll((frames) =>
    frames.map((frame) => ({ expanded: frame.hasAttribute('data-expanded'), fill: getComputedStyle(frame).backgroundColor })),
  );
  expect(looks).toEqual([
    { expanded: false, fill: 'rgba(0, 0, 0, 0)' },
    { expanded: false, fill: 'rgba(0, 0, 0, 0)' },
  ]);
  await page.addScriptTag({ path: axePath });
  expect(await runAxeWcag(page, '.kit-selectable-list')).toEqual([]);
});

test('selectable list: Space on a row whose settings show only while chosen keeps focus on the same checkbox as the row opens and closes (#199)', async ({ page }) => {
  await openSelectable(page, 'settings-while-chosen');
  const row = page.locator('.kit-selectable-list-item').first();
  const box = page.getByRole('checkbox', { name: 'First board' });
  await page.locator('body').click({ position: { x: 1, y: 1 } });
  await page.keyboard.press('Tab');
  await expect(box).toBeFocused();
  await box.evaluate((input) => ((window as unknown as { kitBox: Element }).kitBox = input));
  const sameAndFocused = () => box.evaluate((input) => input === (window as unknown as { kitBox: Element }).kitBox && document.activeElement === input);
  const fill = () => row.locator('.kit-selectable-list-item__disclosure').evaluate((frame) => frame.hasAttribute('data-expanded'));

  await page.keyboard.press('Space');
  await expect(box).toBeChecked();
  expect(await sameAndFocused()).toBe(true);
  await expect(page.getByRole('button', { name: 'First board' })).toHaveAttribute('aria-expanded', 'true');
  await expect(page.getByRole('textbox', { name: 'First board title' })).toBeVisible();
  expect(await fill()).toBe(true);

  await page.keyboard.press('Space');
  await expect(box).not.toBeChecked();
  expect(await sameAndFocused()).toBe(true);
  await expect(page.getByRole('button', { name: 'First board' })).toHaveCount(0);
  expect(await fill()).toBe(false);
});

test('selectable list: a row chosen by keyboard while it is not in expandedKeys gains its settings closed, out of sight and taking no room, until it is opened (#200)', async ({ page }) => {
  await openSelectable(page, 'settings-while-chosen-closed');
  const row = page.locator('.kit-selectable-list-item').first();
  const box = page.getByRole('checkbox', { name: 'First board' });
  const field = page.getByRole('textbox', { name: 'First board title', includeHidden: true });
  const rowHeight = () => row.evaluate((item) => item.getBoundingClientRect().height);
  const panelLook = () =>
    row.locator('.kit-selectable-list-item__panel').evaluate((panel) => ({ hidden: panel.getAttribute('hidden'), height: panel.getBoundingClientRect().height }));
  const before = await rowHeight();
  await page.locator('body').click({ position: { x: 1, y: 1 } });
  await page.keyboard.press('Tab');
  await expect(box).toBeFocused();

  await page.keyboard.press('Space');
  await expect(box).toBeChecked();
  await expect(box).toBeFocused();
  const trigger = page.getByRole('button', { name: 'First board' });
  await expect(trigger).toHaveAttribute('aria-expanded', 'false');
  await expect(field).toBeHidden();
  expect(await panelLook()).toEqual({ hidden: 'until-found', height: 0 });
  expect(await rowHeight()).toBe(before);
  await page.addScriptTag({ path: axePath });
  expect(await runAxeWcag(page, '.kit-selectable-list')).toEqual([]);

  await trigger.click();
  await expect(trigger).toHaveAttribute('aria-expanded', 'true');
  await expect(field).toBeVisible();
  expect((await panelLook()).hidden).toBeNull();
  expect(await rowHeight()).toBeGreaterThan(before);
});

test('menu: a link item is a real link with role menuitem; a new-tab one has rel, a visible arrow and a hint in its name, passes axe, and Enter follows each (#201)', async ({ context, page }) => {
  await context.route('https://example.com/**', (route) => route.fulfill({ contentType: 'text/html', body: '<title>Help</title>' }));
  await page.emulateMedia({ reducedMotion: 'reduce' });
  await page.goto('/iframe.html?id=components-menu--link-items&viewMode=story&globals=mode:light;contrast:medium');
  const help = page.getByRole('menuitem', { name: 'Help opens in a new tab' });
  const profile = page.getByRole('menuitem', { name: 'Profile' });
  await expect(help).toBeVisible();
  await page.evaluate(() => document.fonts.ready);

  const look = await help.evaluate((item) => {
    const arrow = item.querySelector('.kit-menu__new-tab')!;
    const box = arrow.getBoundingClientRect();
    const hint = [...item.querySelectorAll('span')].find((span) => span.textContent === ' opens in a new tab')!.getBoundingClientRect();
    return {
      tag: item.tagName,
      href: item.getAttribute('href'),
      target: item.getAttribute('target'),
      rel: item.getAttribute('rel'),
      arrowHidden: arrow.getAttribute('aria-hidden'),
      arrowDrawn: box.width >= 16 && box.width === box.height && !!arrow.querySelector('svg path'),
      arrowAtEnd: box.right <= item.getBoundingClientRect().right && box.left > item.querySelector('.kit-menu__label')!.getBoundingClientRect().left,
      hintUnseen: hint.width <= 1 && hint.height <= 1,
    };
  });
  expect(look).toEqual({
    tag: 'A',
    href: 'https://example.com/help/',
    target: '_blank',
    rel: 'noopener noreferrer',
    arrowHidden: 'true',
    arrowDrawn: true,
    arrowAtEnd: true,
    hintUnseen: true,
  });
  expect(await profile.evaluate((item) => [item.tagName, item.getAttribute('href'), item.hasAttribute('target'), !!item.querySelector('.kit-menu__new-tab')])).toEqual([
    'A',
    '#profile',
    false,
    false,
  ]);
  await page.addScriptTag({ path: axePath });
  expect(await runAxeWcag(page, '.kit-menu')).toEqual([]);

  await help.focus();
  const [tab] = await Promise.all([context.waitForEvent('page'), page.keyboard.press('Enter')]);
  await tab.waitForLoadState();
  expect(tab.url()).toBe('https://example.com/help/');
  await tab.close();

  await page.reload();
  await page.getByRole('menuitem', { name: 'Profile' }).focus();
  await page.keyboard.press('Enter');
  await expect.poll(() => page.evaluate(() => window.location.hash)).toBe('#profile');
});

test('card and list item text starts exactly at the item start edge plus its content-inset token, at every density (#185)', async ({ page }) => {
  // Today's offsets: a 1px edge, 16px of padding, and 4px less per density step.
  for (const [density, offset] of [['default', 17], ['compact', 13], ['dense', 9]] as const) {
    await page.goto(`/iframe.html?id=components-card--filled&viewMode=story&globals=mode:light;contrast:medium;density:${density}`);
    const card = page.locator('.kit-card').first();
    await expect(card).toBeVisible();
    // The token's px value, read through a probe's inline size.
    const cardOffset = await card.evaluate((node, property) => {
      const probe = document.createElement('div');
      probe.style.cssText = `position: absolute; inline-size: var(${property}); block-size: 0;`;
      node.append(probe);
      const inset = probe.getBoundingClientRect().width;
      probe.remove();
      const range = document.createRange();
      range.selectNodeContents(node.querySelector('h3')!.firstChild!);
      return { inset, start: range.getBoundingClientRect().left - node.getBoundingClientRect().left };
    }, '--kit-comp-card-content-inset');
    expect(cardOffset.start).toBeCloseTo(cardOffset.inset, 1);
    expect(cardOffset.inset).toBe(offset);
  }

  await page.goto('/iframe.html?id=components-list--read-only&viewMode=story&globals=mode:light;contrast:medium');
  const items = page.locator('.kit-list-item');
  await expect(items.first()).toBeVisible();
  const listOffsets = await items.evaluateAll((nodes, property) =>
    nodes.map((node) => {
      const probe = document.createElement('div');
      probe.style.cssText = `position: absolute; inline-size: var(${property}); block-size: 0;`;
      node.append(probe);
      const inset = probe.getBoundingClientRect().width;
      probe.remove();
      const first = node.querySelector('.kit-list-item__leading, .kit-list-item__text')!;
      return { inset, start: first.getBoundingClientRect().left - node.getBoundingClientRect().left };
    }),
  '--kit-comp-list-item-content-inset');
  expect(listOffsets).toHaveLength(3);
  for (const each of listOffsets) {
    expect(each.inset).toBe(16);
    expect(each.start).toBeCloseTo(each.inset, 1);
  }
});

test('a card and a list row under a page wrapper that sets the padding tokens take that start padding and report it as their inset (#185)', async ({ page }) => {
  // A plain wrapper (no theme attribute), as a page sets padding on its own subtree.
  const wrapped = async (story: string, item: string, style: string) => {
    await page.goto(`/iframe.html?id=${story}&viewMode=story&globals=mode:light;contrast:medium`);
    await expect(page.locator(item).first()).toBeVisible();
    return page.locator(item).first().evaluate((node, css) => {
      const wrapper = document.createElement('div');
      wrapper.style.cssText = css;
      node.before(wrapper);
      wrapper.append(node);
      const probe = document.createElement('div');
      const property = node.matches('.kit-card') ? '--kit-comp-card-content-inset' : '--kit-comp-list-item-content-inset';
      probe.style.cssText = `position: absolute; inline-size: var(${property}); block-size: 0;`;
      node.append(probe);
      const inset = probe.getBoundingClientRect().width;
      probe.remove();
      const padded = node.matches('.kit-card') ? node : node.querySelector('.kit-list-item__row')!;
      const first = node.querySelector('h3, .kit-list-item__leading, .kit-list-item__text')!;
      const range = document.createRange();
      range.selectNodeContents(first);
      return {
        inset,
        declared: getComputedStyle(node).getPropertyValue(property).trim() !== '',
        padding: parseFloat(getComputedStyle(padded).paddingInlineStart),
        start: range.getBoundingClientRect().left - node.getBoundingClientRect().left,
      };
    }, style);
  };

  const card = await wrapped('components-card--filled', '.kit-card', '--kit-comp-card-padding: 24px;');
  expect(card.declared).toBe(true);
  expect(card.padding).toBe(24);
  expect(card.inset).toBe(25);
  expect(card.start).toBeCloseTo(card.inset, 1);

  const row = await wrapped('components-list--read-only', '.kit-list-item', '--kit-comp-list-padding-inline: 24px;');
  expect(row.declared).toBe(true);
  expect(row.padding).toBe(24);
  expect(row.inset).toBe(24);
  expect(row.start).toBeCloseTo(row.inset, 1);
});

const effectStory = (id: string) => `/iframe.html?id=components-${id}&viewMode=story&globals=mode:light;contrast:medium`;

/** Pauses every running animation and transition part way, so a test can look at the middle of a movement. */
const pauseAt = (page: Page, share: number) =>
  page.evaluate((share) => {
    const running = document.getAnimations().filter((each) => Number(each.effect!.getComputedTiming().duration) > 1);
    for (const each of running) {
      each.pause();
      each.currentTime = Number(each.effect!.getComputedTiming().duration) * share;
    }
    return running.map((each) => (each instanceof CSSAnimation ? each.animationName : each instanceof CSSTransition ? each.transitionProperty : ''));
  }, share);

for (const direction of ['ltr', 'rtl'] as const) {
  test(`switch: the handle rests at the same inset on both ends, slides only when asked (${direction})`, async ({ page }) => {
    const insets = () =>
      page.locator('.kit-switch__track').evaluate((track) => {
        const outer = track.getBoundingClientRect();
        const handle = track.firstElementChild!.getBoundingClientRect();
        return { left: handle.left - outer.left, right: outer.right - handle.right };
      });
    const start = direction === 'ltr' ? 'left' : 'right';
    const end = direction === 'ltr' ? 'right' : 'left';
    for (const [id, slides] of [['switch--on', false], ['switch--springy', true]] as const) {
      await page.goto(effectStory(id));
      await page.evaluate((dir) => (document.documentElement.dir = dir), direction);
      const input = page.getByRole('switch');
      await expect(input).toBeVisible();
      await input.focus();
      if (!(await input.isChecked())) await page.keyboard.press('Space');
      await expect(input).toBeChecked();
      await expect.poll(async () => Math.round((await insets())[end] * 10) / 10).toBe(4);
      await page.keyboard.press('Space');
      await expect.poll(async () => Math.round((await insets())[start] * 10) / 10).toBe(8);
      await page.keyboard.press('Space');
      const moving = await pauseAt(page, 0.2);
      expect(moving.some((name) => name.startsWith('margin'))).toBe(slides);
      if (slides) {
        const { left, right } = await insets();
        expect(Math.min(left, right)).toBeGreaterThan(5);
      }
    }
  });
}

test('checkbox: the mark is drawn for a person, never on load, and not at all by default', async ({ page }) => {
  for (const [id, draws] of [['checkbox--unchecked', false], ['checkbox--drawn-mark', true]] as const) {
    await page.goto(effectStory(id));
    const box = page.getByRole('checkbox');
    await expect(box).toBeVisible();
    await box.focus();
    if (await box.isChecked()) await page.keyboard.press('Space');
    await expect(box).not.toBeChecked();
    await page.keyboard.press('Space');
    expect((await pauseAt(page, 0.5)).includes('kit-checkbox-draw')).toBe(draws);
  }
});

test('field: the focus line grows only when asked and ends as the usual indicator', async ({ page }) => {
  const resting = [];
  for (const [id, grows] of [['textfield--with-value', false], ['textfield--growing-indicator', true]] as const) {
    await page.goto(effectStory(id));
    const input = page.getByRole('textbox');
    await expect(input).toBeVisible();
    await input.focus();
    expect((await pauseAt(page, 0.5)).includes('kit-field-indicator-grow')).toBe(grows);
    await page.evaluate(() => document.getAnimations().forEach((each) => each.finish()));
    resting.push(await page.locator('.kit-field__container').evaluate((node) => [getComputedStyle(node).boxShadow, getComputedStyle(node).backgroundImage]));
  }
  expect(resting[1]).toEqual(resting[0]);
  expect(resting[0]![1]).toBe('none');
});

test('reduced motion: none of the opted-in effects move', async ({ page }) => {
  await page.emulateMedia({ reducedMotion: 'reduce' });
  for (const id of ['switch--springy', 'checkbox--drawn-mark', 'textfield--growing-indicator', 'linearprogress--flow']) {
    await page.goto(effectStory(id));
    const control = page.locator('input, [role="progressbar"]').first();
    await expect(control).toBeAttached();
    if (id !== 'linearprogress--flow') await control.focus();
    await page.keyboard.press('Space');
    expect(await pauseAt(page, 0.5), id).toEqual([]);
  }
});

test('phone frame: keeps each phone\'s proportions at any width and its content clear of the safe areas', async ({ page }) => {
  for (const [id, width, height, safeTop, safeBottom] of [['phoneframe--i-phone', 430, 902, 62, 34], ['phoneframe--android', 434, 946, 54, 24]] as const) {
    for (const [viewport, dir] of [[320, 'ltr'], [320, 'rtl'], [1280, 'ltr']] as const) {
      await page.setViewportSize({ width: viewport, height: 900 });
      await page.goto(effectStory(id));
      await expect(page.locator('.kit-phone-frame')).toBeVisible();
      await page.evaluate((value) => (document.documentElement.dir = value), dir);
      const seen = await page.locator('.kit-phone-frame').evaluate((frame) => {
        const rect = (selector: string) => frame.querySelector(selector)!.getBoundingClientRect();
        const outer = frame.getBoundingClientRect();
        const body = rect('.kit-phone-frame__body');
        const screen = rect('.kit-phone-frame__screen');
        return {
          outer: [outer.width, outer.height],
          body: [body.width, body.height],
          shift: body.left - outer.left,
          top: rect('.kit-showcase__handset-title').top - screen.top,
          bottom: screen.bottom - rect('.kit-showcase__handset-end').bottom,
          camera: rect('.kit-phone-frame__camera').bottom - screen.top,
          bar: screen.bottom - rect('.kit-phone-frame__home-bar').top,
          page: document.documentElement.scrollWidth,
        };
      });
      const scale = seen.outer[0]! / width;
      expect(seen.outer[1]! / seen.outer[0]!).toBeCloseTo(height / width, 2);
      expect(seen.body[0]!).toBeCloseTo(seen.outer[0]!, 0);
      expect(seen.body[1]!).toBeCloseTo(seen.outer[1]!, 0);
      expect(seen.shift).toBeCloseTo(0, 0);
      expect(seen.top).toBeCloseTo(safeTop * scale, 0);
      expect(seen.bottom).toBeCloseTo(safeBottom * scale, 0);
      expect(seen.camera).toBeLessThan(seen.top);
      expect(seen.bar).toBeLessThan(seen.bottom);
      expect(seen.page).toBeLessThanOrEqual(viewport);
    }
  }
});

test('open panels: the space under and beside their content follows the tokens, and a closed panel takes none', async ({ page }) => {
  for (const [id, panel, block, inline] of [
    ['disclosure--open', '.kit-disclosure__panel', '--kit-comp-disclosure-padding-block', '--kit-comp-disclosure-padding-inline'],
    ['expandablelist--open-at-first', '.kit-expandable-list-item__panel', '--kit-comp-expandable-list-panel-padding-block', '--kit-comp-list-padding-inline'],
    ['selectablelist--destinations', '.kit-selectable-list-item__panel', '--kit-comp-selectable-list-panel-padding-block', '--kit-comp-list-padding-inline'],
  ] as const) {
    await page.goto(effectStory(id));
    await expect(page.locator(`${panel}[aria-hidden="false"]`).first()).toBeVisible();
    const panels = await page.locator(panel).evaluateAll((nodes, tokens) => nodes.map((node) => {
      const probe = node.appendChild(document.createElement('div'));
      probe.style.cssText = `position: absolute; padding-block-end: var(${tokens[0]}); padding-inline-end: var(${tokens[1]})`;
      const wanted = getComputedStyle(probe);
      const seen = getComputedStyle(node);
      const result = {
        open: node.getAttribute('aria-hidden') === 'false',
        block: seen.paddingBlockEnd, wantedBlock: wanted.paddingBlockEnd,
        inline: seen.paddingInlineEnd, wantedInline: wanted.paddingInlineEnd,
        height: node.getBoundingClientRect().height,
      };
      probe.remove();
      return result;
    }), [block, inline]);
    for (const each of panels) {
      if (each.open) {
        expect(parseFloat(each.wantedBlock), id).toBeGreaterThan(0);
        expect([each.block, each.inline], id).toEqual([each.wantedBlock, each.wantedInline]);
      } else {
        expect(each.height, id).toBe(0);
      }
    }
  }
});

/** Final styles at once, and every element found where it is painted (a card's content lets presses through). */
const settledStyles = '* { transition-property: none !important; pointer-events: auto !important; }';

for (const mode of ['light', 'dark'] as const) {
  for (const contrast of ['standard', 'medium', 'high'] as const) {
    test(`filled surfaces in ${mode} at ${contrast} contrast: buttons and links reach 4.5:1 and icons 3:1, on the fill and on a plain surface inside it (#231)`, async ({ page }) => {
      await page.goto(`/iframe.html?id=proofs--filled-surfaces-proof&viewMode=story&globals=mode:${mode};contrast:${contrast}`);
      await expect(page.getByRole('heading', { level: 1, name: 'Filled surfaces' })).toBeVisible();
      await page.addStyleTag({ content: settledStyles });
      const seen = await page.locator('[data-proof="filled-surfaces"]').evaluate((root) => {
        const canvas = document.createElement('canvas').getContext('2d', { willReadFrequently: true })!;
        const pixel = (color: string) => {
          canvas.clearRect(0, 0, 1, 1);
          canvas.fillStyle = color;
          canvas.fillRect(0, 0, 1, 1);
          return [...canvas.getImageData(0, 0, 1, 1).data];
        };
        const luminance = (color: number[]) => {
          const [r, g, b] = color.map((value) => (value / 255 <= 0.04045 ? value / 255 / 12.92 : ((value / 255 + 0.055) / 1.055) ** 2.4));
          return 0.2126 * r! + 0.7152 * g! + 0.0722 * b!;
        };
        return [...root.querySelectorAll('.kit-button, .kit-link, .kit-icon-button')].map((control) => {
          // What is painted there, not what holds it: a field's trailing button lies over the field, beside it in the DOM.
          control.scrollIntoView({ block: 'center' });
          const box = control.getBoundingClientRect();
          const ground = document.elementsFromPoint(box.left + box.width / 2, box.top + box.height / 2).find((element) => pixel(getComputedStyle(element).backgroundColor)[3]! >= 250);
          const pair = [getComputedStyle(control).color, getComputedStyle(ground ?? document.body).backgroundColor].map((color) => luminance(pixel(color)));
          return {
            name: `${control.className} ${control.textContent ?? ''} on ${ground?.className}`,
            ratio: (Math.max(...pair) + 0.05) / (Math.min(...pair) + 0.05),
            floor: control.matches('.kit-icon-button') ? 3 : 4.5,
          };
        });
      });
      expect(seen.length).toBeGreaterThan(200);
      expect([...new Set(seen.filter((each) => each.ratio < each.floor).map((each) => `${each.name}: ${each.ratio.toFixed(2)}`))]).toEqual([]);
    });
  }
}

for (const mode of ['light', 'dark'] as const) {
  for (const contrast of ['standard', 'medium', 'high'] as const) {
    test(`filled surfaces in ${mode} at ${contrast} contrast: every keyboard focus ring reaches 3:1 against what it is drawn on (#231)`, async ({ page }) => {
      await page.emulateMedia({ reducedMotion: 'reduce' });
      await page.goto(`/iframe.html?id=proofs--filled-surfaces-proof&viewMode=story&globals=mode:${mode};contrast:${contrast}`);
      await expect(page.getByRole('heading', { level: 1, name: 'Filled surfaces' })).toBeVisible();
      await page.addStyleTag({ content: settledStyles });
      const weak = new Set<string>();
      let rings = 0;
      for (;;) {
        await page.keyboard.press('Tab');
        const seen = await page.evaluate(() => {
          const active = document.activeElement as HTMLElement | null;
          const root = document.querySelector('[data-proof="filled-surfaces"]')!;
          // Firefox stays on the last control instead of leaving the page.
          if (!active || !root.contains(active) || active.dataset.proofSeen) return null;
          active.dataset.proofSeen = 'true';
          active.scrollIntoView({ block: 'center' });
          const ringed = (element: Element) => {
            const style = getComputedStyle(element);
            return style.outlineStyle === 'solid' && parseFloat(style.outlineWidth) >= 2;
          };
          let near: Element = active;
          while (near !== root && !ringed(near) && ![...near.querySelectorAll('*')].some(ringed)) near = near.parentElement!;
          const drawn = ringed(near) ? near : [...near.querySelectorAll('*')].find(ringed);
          if (!drawn || near === root) return { name: `${active.className}: no ring`, ratio: 0 };
          const canvas = document.createElement('canvas').getContext('2d', { willReadFrequently: true })!;
          const pixel = (color: string) => {
            canvas.clearRect(0, 0, 1, 1);
            canvas.fillStyle = color;
            canvas.fillRect(0, 0, 1, 1);
            return [...canvas.getImageData(0, 0, 1, 1).data];
          };
          const luminance = (color: number[]) => {
            const [r, g, b] = color.map((value) => (value / 255 <= 0.04045 ? value / 255 / 12.92 : ((value / 255 + 0.055) / 1.055) ** 2.4));
            return 0.2126 * r! + 0.7152 * g! + 0.0722 * b!;
          };
          const style = getComputedStyle(drawn);
          const box = drawn.getBoundingClientRect();
          const reach = parseFloat(style.outlineOffset) + parseFloat(style.outlineWidth) / 2;
          const middle = [box.left + box.width / 2, box.top + box.height / 2] as const;
          const points = [[box.left - reach, middle[1]], [box.right + reach, middle[1]], [middle[0], box.top - reach], [middle[0], box.bottom + reach]] as const;
          const ring = luminance(pixel(style.outlineColor));
          const ratios = points.map(([x, y]) => {
            const ground = document.elementsFromPoint(x, y).find((element) => pixel(getComputedStyle(element).backgroundColor)[3]! >= 250);
            const under = luminance(pixel(getComputedStyle(ground ?? document.body).backgroundColor));
            return { on: ground?.className ?? 'page', ratio: (Math.max(ring, under) + 0.05) / (Math.min(ring, under) + 0.05) };
          });
          const worst = ratios.reduce((a, b) => (b.ratio < a.ratio ? b : a));
          return { name: `${drawn.className} on ${worst.on}`, ratio: worst.ratio };
        });
        if (!seen) break;
        rings += 1;
        if (seen.ratio < 3) weak.add(`${seen.name}: ${seen.ratio.toFixed(2)}`);
      }
      expect(rings).toBeGreaterThan(200);
      expect([...weak]).toEqual([]);
    });
  }
}
