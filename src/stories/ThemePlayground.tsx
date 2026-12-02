import { useMemo, useState, type CSSProperties } from 'react';
import { contrastFailures } from '../../tooling/theme/contrast.ts';
import { contrasts, generateScheme, modes, type Contrast, type Mode, type Seeds } from '../../tooling/theme/schemes.ts';
import { Button } from '../components/Button';
import { Callout } from '../components/Callout';
import { SnackbarHost, useSnackbar } from '../components/Snackbar';
import { TextField } from '../components/TextField';
import { Icon } from './icons';
import { Overview } from './Overview';

type SeedName = keyof Seeds;
type HexSeeds = Record<SeedName, string>;

const seedNames: SeedName[] = ['primary', 'secondary', 'tertiary'];
const seedLabels: Record<SeedName, string> = { primary: 'Primary', secondary: 'Secondary', tertiary: 'Tertiary' };
const isHex = (value: string) => /^#[0-9a-f]{6}$/i.test(value);

/** The m3-expressive preset's seeds (tokens/presets/m3-expressive.json). */
export const defaultSeeds: HexSeeds = { primary: '#3559c7', secondary: '#167d7f', tertiary: '#b7791f' };

export const presetJson = (seeds: HexSeeds) => `${JSON.stringify({ seeds }, null, 2)}\n`;

/** The role values for one scheme, as custom properties on the preview scope. */
const schemeStyle = (seeds: HexSeeds, mode: Mode, contrast: Contrast) =>
  Object.fromEntries(Object.entries(generateScheme(seeds, mode, contrast)).map(([role, hex]) => [`--kit-sys-color-${role}`, hex])) as CSSProperties;

function SeedField({ name, value, onChange }: { name: SeedName; value: string; onChange: (hex: string) => void }) {
  const [draft, setDraft] = useState(value);
  const [synced, setSynced] = useState(value);
  if (value !== synced) {
    setSynced(value);
    setDraft(value);
  }
  const label = seedLabels[name];

  const take = (next: string) => {
    setDraft(next);
    if (isHex(next)) onChange(next.toLowerCase());
  };

  return (
    <div className="kit-showcase__seed">
      <input
        type="color"
        className="kit-showcase__swatch"
        aria-label={`${label} colour picker`}
        value={value}
        onChange={(event) => take(event.target.value)}
      />
      <TextField
        className="kit-showcase__seed-field"
        label={`${label} seed`}
        value={draft}
        onChange={take}
        error={isHex(draft) ? undefined : 'Use six hex digits, such as #3559c7.'}
      />
    </div>
  );
}

function ContrastReport({ seeds }: { seeds: HexSeeds }) {
  const failures = modes.flatMap((mode) =>
    contrasts.flatMap((contrast) => contrastFailures(generateScheme(seeds, mode, contrast)).map((line) => `${mode}, ${contrast}: ${line}`)),
  );
  if (failures.length === 0)
    return (
      <Callout status="success" icon={<Icon name="checkCircle" />} title="Contrast passes">
        Every text pair reads at 4.5:1 or better in light and dark, at standard, medium and high contrast.
      </Callout>
    );
  return (
    <Callout status="warning" icon={<Icon name="warning" />} title={`${failures.length} contrast ${failures.length === 1 ? 'failure' : 'failures'}`}>
      <ul className="kit-showcase__failures">
        {failures.map((line) => (
          <li key={line}>{line}</li>
        ))}
      </ul>
    </Callout>
  );
}

function CopyPreset({ seeds }: { seeds: HexSeeds }) {
  const snackbar = useSnackbar();
  const copy = async () => {
    try {
      await navigator.clipboard.writeText(presetJson(seeds));
      snackbar.show({ label: 'Preset JSON copied' });
    } catch {
      snackbar.show({ label: 'Copy failed: select the JSON below and copy it' });
    }
  };
  return (
    <Button variant="tonal" onPress={() => void copy()}>
      Copy preset JSON
    </Button>
  );
}

export type ThemePlaygroundProps = { preset: string; mode: Mode; contrast: Contrast; initialSeeds?: HexSeeds };

/**
 * Three seed colours re-theme the whole Overview live. The scheme is generated in the browser by the
 * same generator the token build and `ui-kit-theme` use; this page is Storybook-only.
 */
export function ThemePlayground({ preset, mode, contrast, initialSeeds = defaultSeeds }: ThemePlaygroundProps) {
  const [seeds, setSeeds] = useState(initialSeeds);
  const style = useMemo(() => schemeStyle(seeds, mode, contrast), [seeds, mode, contrast]);

  return (
    <div className="kit-showcase">
      <SnackbarHost>
        <section className="kit-showcase__section" aria-labelledby="playground-title">
          <h1 id="playground-title" className="kit-showcase__title">
            Theme playground
          </h1>
          <p className="kit-showcase__text">
            Pick three seed colours. Every component below takes the generated scheme; use the toolbar for light and dark and the contrast level.
          </p>
          <div className="kit-showcase__fields">
            {seedNames.map((name) => (
              <SeedField key={name} name={name} value={seeds[name]} onChange={(hex) => setSeeds((current) => ({ ...current, [name]: hex }))} />
            ))}
          </div>
          <ContrastReport seeds={seeds} />
          <div className="kit-showcase__row">
            <CopyPreset seeds={seeds} />
            <Button variant="text" onPress={() => setSeeds(defaultSeeds)}>
              Reset seeds
            </Button>
          </div>
          <pre className="kit-showcase__code" aria-label="Preset JSON">
            {presetJson(seeds)}
          </pre>
        </section>
      </SnackbarHost>
      <div data-theme={preset} data-mode={mode} data-contrast={contrast} data-playground="" className="kit-showcase__preset" style={style}>
        <Overview title="Preview" />
      </div>
    </div>
  );
}
