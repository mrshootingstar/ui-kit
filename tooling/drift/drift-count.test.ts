// @vitest-environment node
import { describe, expect, it } from 'vitest';
import { countDrift, parseLegacyList } from './drift-count';

const tsx = (text: string) => [{ fileName: 'Example.tsx', text }];

describe('countDrift', () => {
  it('counts raw control tags in JSX and createElement, per category', () => {
    const text = `
      import React from 'react';
      export const A = () => (
        <form>
          <button onClick={go}>Go</button>
          <input value={v} /><input type="checkbox" />
          <select><option /></select>
          <textarea rows={3} />
          <Buttonish /> <Inputs />
        </form>
      );
      React.createElement('button', null, 'x');
      createElement("input");`;
    expect(countDrift(tsx(text))).toMatchObject({ button: 2, input: 3, select: 1, textarea: 1 });
  });

  it('ignores controls in comments, strings and templates', () => {
    const text = `
      // <button> in a line comment
      /* <input /> and import { Button } from 'x' in a block comment */
      const html = '<select></select>';
      const doc = \`<textarea>\${'<button>'}</textarea> import { TextField } from 'y'\`;
      const note = "createElement('button')";`;
    expect(countDrift(tsx(text))).toEqual({
      button: 0, input: 0, select: 0, textarea: 0, 'non-kit-control-imports': 0, 'legacy-imports': 0,
    });
  });

  it('counts control components imported from anywhere but the kit, skipping types', () => {
    const text = `
      import { Button, Dialog, TextField as Field, type ButtonProps } from 'react-aria-components';
      import M3Button from './M3Button';
      import { Checkbox } from '@material/web/checkbox/checkbox.js';
      import { Button as KitButton, TextField } from 'ui-kit';
      import type { SwitchProps } from 'somewhere';
      import { useState } from 'react';`;
    expect(countDrift(tsx(text))['non-kit-control-imports']).toBe(4);
  });

  it('counts chips, menus, menu items and list boxes as controls', () => {
    const text = `
      import { Chip, ActionChip, Menu, MenuItem, HeaderMenu, ListBox } from './controls';
      import { MenuTrigger } from 'react-aria-components';`;
    expect(countDrift(tsx(text))['non-kit-control-imports']).toBe(6);
  });

  it('counts names from a legacy list separately, by exact name or suffix', () => {
    const text = `
      import { Dialog, ReviewDialog, Disclosure } from './legacy';
      import { Dialog as KitDialog } from 'ui-kit';
      import { Button } from './Button';`;
    const drift = countDrift(tsx(text), parseLegacyList('# legacy controls\nDialog\nDisclosure  # fold\n\n'));
    expect(drift['legacy-imports']).toBe(3);
    expect(drift['non-kit-control-imports']).toBe(1);
  });

  it('parses plain JavaScript files', () => {
    const files = [{ fileName: 'old.js', text: "import { Select } from 'lib';\nconst el = <select />;" }];
    expect(countDrift(files)).toMatchObject({ select: 1, 'non-kit-control-imports': 1 });
  });

  it('reports zero for kit-only code', () => {
    const drift = countDrift(tsx(`import { Button } from 'ui-kit';\nconst a = <Button>Save</Button>;`));
    expect(Object.values(drift).every((count) => count === 0)).toBe(true);
  });

  it('recognises the kit under a scope and through its subpaths', () => {
    const drift = countDrift(
      tsx(`import { Button } from '@acme/ui-kit';\nimport { Select } from 'ui-kit/core';\nimport { Checkbox } from '@acme/ui-kit/core';\nimport { Switch } from 'ui-kit-like';`),
    );
    expect(drift['non-kit-control-imports']).toBe(1);
  });
});
