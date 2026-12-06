import { renderToStaticMarkup } from 'react-dom/server';
import { describe, expect, it } from 'vitest';
import { TopAppBar } from './TopAppBar';

describe('TopAppBar without script', () => {
  it('renders a complete banner from markup alone: heading, leading item and actions', () => {
    const host = document.createElement('div');
    host.innerHTML = renderToStaticMarkup(<TopAppBar title="Sign in" leading={<a href="/">Home</a>} actions={<a href="/help">Help</a>} hideTitleBelow="30rem" />);
    expect(host.querySelector('header')).not.toBeNull();
    expect(host.querySelector('h1')?.textContent).toBe('Sign in');
    expect([...host.querySelectorAll('a')].map((link) => link.getAttribute('href'))).toEqual(['/', '/help']);
    expect(host.querySelector('[data-hide-title]')?.getAttribute('style')).toContain('--_kit-top-app-bar-hide-title-below:30rem');
  });
});
