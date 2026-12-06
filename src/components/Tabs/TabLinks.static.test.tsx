import { renderToStaticMarkup } from 'react-dom/server';
import { describe, expect, it } from 'vitest';
import { TabLinks } from './Tabs';

/** Server pages that run no script render TabLinks once, as markup; that markup alone must work. */
const page = () => {
  const host = document.createElement('div');
  host.innerHTML = renderToStaticMarkup(
    <TabLinks
      label="Main"
      current="posts"
      items={[
        { id: 'calendar', label: 'Calendar', href: '/calendar' },
        { id: 'posts', label: 'Posts', href: '/posts', badge: { label: '3 failed', count: 3, status: 'error' } },
        { id: 'log', label: 'Delivery log', href: '/log' },
      ]}
    />,
  );
  return host;
};

describe('TabLinks without script', () => {
  it('renders a named navigation of real links with the current one marked', () => {
    const host = page();
    expect(host.querySelector('nav')?.getAttribute('aria-label')).toBe('Main');
    const links = [...host.querySelectorAll('a')];
    expect(links.map((link) => link.getAttribute('href'))).toEqual(['/calendar', '/posts', '/log']);
    expect(links.map((link) => link.getAttribute('aria-current'))).toEqual([null, 'page', null]);
    expect(links[1]!.getAttribute('aria-label')).toBe('Posts, 3 failed');
  });

  it('scrolls sideways natively: no overflow hint is set and the scroll buttons stay out of reach', () => {
    const host = page();
    const row = host.querySelector('.kit-tab-links__row')!;
    expect(row.hasAttribute('data-overflow-start') || row.hasAttribute('data-overflow-end')).toBe(false);
    for (const button of host.querySelectorAll('.kit-tab-links__scroll')) {
      expect(button.getAttribute('tabindex')).toBe('-1');
      expect(button.getAttribute('aria-hidden')).toBe('true');
    }
  });
});
