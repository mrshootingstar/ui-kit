import type { Decorator, Preview } from '@storybook/react-vite';
import '../src/styles.css';
import '../src/stories/showcase.css';
import './preview.css';

type ToolbarIcon = 'paintbrush' | 'mirror' | 'contrast' | 'component' | 'accessibility';

const toolbar = (title: string, icon: ToolbarIcon, items: Array<[string, string]>) => ({
  description: title,
  toolbar: {
    title,
    icon,
    dynamicTitle: true,
    items: items.map(([value, label]) => ({ value, title: label })),
  },
});

const withTheme: Decorator = (Story, context) => {
  const { preset, mode, contrast, density, comfort } = context.globals as Record<string, string>;
  const root = document.documentElement;
  Object.assign(root.dataset, { theme: preset, mode, contrast, density });
  if (comfort === 'on') root.dataset.comfort = '';
  else delete root.dataset.comfort;
  return <Story />;
};

const preview: Preview = {
  decorators: [withTheme],
  globalTypes: {
    preset: toolbar('Preset', 'paintbrush', [
      ['m3-expressive', 'M3 Expressive'],
      ['plain', 'Plain'],
    ]),
    mode: toolbar('Mode', 'mirror', [
      ['light', 'Light'],
      ['dark', 'Dark'],
    ]),
    contrast: toolbar('Contrast', 'contrast', [
      ['standard', 'Standard'],
      ['medium', 'Medium'],
      ['high', 'High'],
    ]),
    density: toolbar('Density', 'component', [
      ['default', 'Default'],
      ['compact', 'Compact'],
      ['dense', 'Dense'],
    ]),
    comfort: toolbar('Comfort', 'accessibility', [
      ['off', 'Comfort off'],
      ['on', 'Comfort on'],
    ]),
  },
  initialGlobals: { preset: 'm3-expressive', mode: 'light', contrast: 'medium', density: 'default', comfort: 'off' },
  parameters: {
    a11y: { test: 'error' },
    layout: 'padded',
    options: { storySort: { order: ['Overview', 'Theme playground', 'Components', 'Layout', 'Presets', 'Proofs'] } },
  },
};

export default preview;
