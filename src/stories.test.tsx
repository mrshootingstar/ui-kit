import { composeStories, setProjectAnnotations } from '@storybook/react-vite';
import axe from 'axe-core';
import { describe, expect, it } from 'vitest';
import preview from '../.storybook/preview';

setProjectAnnotations(preview);

type StoriesModule = Parameters<typeof composeStories>[0];

const modules = import.meta.glob<StoriesModule>('./**/*.stories.tsx', { eager: true });

// jsdom cannot compute colours, so contrast is covered by the scheme tests and the Storybook a11y addon.
// Stories render page fragments, so the landmark rule only applies to the Overview page.
const jsdomBlindRules = { 'color-contrast': { enabled: false }, region: { enabled: false } };

describe.each(Object.entries(modules))('%s', (_file, module) => {
  const stories = Object.entries(composeStories(module)) as Array<[string, { run: () => Promise<void> }]>;

  it.each(stories)('%s runs its play function and passes axe', async (_name, Story) => {
    await Story.run();
    const results = await axe.run(document.body, { rules: jsdomBlindRules });
    const violations = results.violations.map((violation) => `${violation.id}: ${violation.nodes.map((node) => node.target.join(' ')).join(', ')}`);
    expect(violations).toEqual([]);
  });
});
