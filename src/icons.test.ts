import { describe, expect, it } from 'vitest';
import * as icons from './icons';
import { iconNames, iconPath, iconViewBox, type IconName } from './icons';

const constantName = (name: IconName) => `icon${name.replace(/(^|_)([a-z0-9])/g, (_, __, letter: string) => letter.toUpperCase())}`;

describe('ui-kit/icons', () => {
  it('ships exactly the requested Material Symbols glyphs', () => {
    expect(iconNames).toEqual([
      'add', 'arrow_back', 'arrow_downward', 'arrow_forward', 'bar_chart', 'block', 'call_split', 'check', 'chevron_left', 'chevron_right', 'circle', 'close', 'cloud_off', 'delete', 'download', 'drag_indicator', 'edit_note', 'error', 'event_available', 'event_busy', 'expand_less', 'expand_more', 'format_bold', 'format_h1', 'format_list_bulleted', 'format_underlined', 'globe', 'graphic_eq', 'help', 'info', 'link', 'lock', 'mail', 'menu_book', 'monitoring', 'more_vert', 'notifications', 'pause', 'person', 'place', 'play_arrow', 'question_mark', 'redo', 'refresh', 'remove', 'repeat', 'schedule', 'search', 'sms', 'star', 'sync', 'sync_problem', 'table_chart', 'today', 'trending_down', 'trending_up', 'undo', 'verified', 'videocam', 'warning', 'zoom_in', 'zoom_out',
    ] satisfies IconName[]);
  });

  it.each(iconNames)('%s is SVG path data on the 960-unit grid', (name) => {
    expect(iconPath(name)).toMatch(/^[Mm][-\d.,\sA-Za-z]+[Zz]$/);
  });

  it('draws in the Material Symbols view box', () => {
    expect(iconViewBox).toBe('0 -960 960 960');
  });

  it.each(iconNames)('%s has its own constant with the same path', (name) => {
    expect(icons[constantName(name) as keyof typeof icons]).toBe(iconPath(name));
  });

  it('exports a constant for each glyph and no other', () => {
    const lookups = ['iconNames', 'iconPath', 'iconViewBox'];
    const constants = Object.keys(icons).filter((key) => !lookups.includes(key));
    expect(constants.sort()).toEqual(iconNames.map(constantName).sort());
  });
});
