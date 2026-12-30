import type { Meta, StoryObj } from '@storybook/react-vite';
import type { CSSProperties } from 'react';
import tokens from '../tokens/tokens.css?raw';
import '../tokens/test-presets/round-serif.css';
import { Button } from '../components/Button';
import { Callout } from '../components/Callout';
import { Card } from '../components/Card';
import { CodeBlock } from '../components/CodeBlock';
import { Disclosure } from '../components/Disclosure';
import { ExpandableList, ExpandableListItem } from '../components/ExpandableList';
import { IconButton } from '../components/IconButton';
import { Link } from '../components/Link';
import { List, ListItem } from '../components/List';
import { PageSection } from '../components/PageSection';
import { SelectableList } from '../components/SelectableList';
import { DateField } from '../components/Calendar';
import { Checkbox } from '../components/Checkbox';
import { Chip } from '../components/Chip';
import { ComboBox } from '../components/ComboBox';
import { SearchField } from '../components/SearchField';
import { Select } from '../components/Select';
import { Switch } from '../components/Switch';
import { TextArea, TextField } from '../components/TextField';
import { Icon } from './icons';
import { Overview } from './Overview';

/** Every token the default file defines, reset to `initial`: the subtree renders as if no token file were loaded. */
const noTokens = Object.fromEntries(
  [...new Set(tokens.match(/--kit-[a-z0-9-]+(?=:)/g))].map((name) => [name, 'initial']),
) as CSSProperties;

/** Proof (a): core CSS with an empty token file. Structure, the 24px target floor and visible focus remain. */
function Naked() {
  return (
    <div style={noTokens} data-proof="naked">
      <Overview title="Without tokens" />
    </div>
  );
}

/** Proof (b): a test preset that is a token file only (tokens/test-presets/round-serif.json): round corners, a serif face, other colours. */
function RoundSerif() {
  return (
    <div data-theme="round-serif" data-proof="round-serif" className="kit-showcase__preset">
      <Overview title="Round serif test preset" />
    </div>
  );
}

/**
 * Proof (c): square fields from one system token (#191). The wrapper repeats the scheme attributes, so the field
 * aliases resolve again under it with `--kit-sys-shape-field` set to the bar; buttons and chips keep the house corner.
 */
function SquareFields({ globals }: { globals: Record<string, string> }) {
  return (
    <div
      data-proof="square-fields"
      data-theme={globals.preset}
      data-mode={globals.mode}
      data-contrast={globals.contrast}
      style={{ '--kit-sys-shape-field': 'var(--kit-sys-shape-bar)' } as CSSProperties}
      className="kit-showcase__stack"
    >
      <h1>Square fields</h1>
      <TextField label="Name" defaultValue="Placeholder item" />
      <TextField label="Reference" error="Enter a reference" isInvalid />
      <TextArea label="Notes" />
      <SearchField label="Search" placeholder="Search items" icon={<Icon name="search" />} clearIcon={<Icon name="close" />} />
      <Select label="Size" defaultSelectedKey="m">
        <Select.Item id="s">Small</Select.Item>
        <Select.Item id="m">Medium</Select.Item>
      </Select>
      <ComboBox label="Fruit" placeholder="Type a fruit">
        <ComboBox.Item id="apple">Apple</ComboBox.Item>
        <ComboBox.Item id="pear">Pear</ComboBox.Item>
      </ComboBox>
      <DateField label="Date" />
      <div className="kit-showcase__row">
        <Button>Save</Button>
        <Button variant="tonal">Cancel</Button>
        <Chip kind="filter">Filter</Chip>
      </div>
    </div>
  );
}

function Controls() {
  return (
    <div className="kit-showcase__row" data-proof-controls="">
      <Button variant="text">Text</Button>
      <Button variant="outlined">Outlined</Button>
      <Link href="#link">Link</Link>
      <Link href="#current" aria-current="page">Current</Link>
      <IconButton icon={<Icon name="search" />} label="Standard" />
      <IconButton variant="outlined" icon={<Icon name="search" />} label="Outlined icon" />
    </div>
  );
}

/** The controls straight on a fill, then on each plain surface a fill may hold. */
function OnFill() {
  return (
    <div className="kit-showcase__stack">
      <Controls />
      <Card><Controls /></Card>
      <Callout><Controls /></Callout>
      <Disclosure title="Details" headingLevel={2} defaultExpanded><Controls /></Disclosure>
      <CodeBlock code="npm install example-package" label="Example" language="Shell" />
      <TextField label="Field" trailing={<IconButton icon={<Icon name="close" />} label="Clear" />} />
      <SearchField label="Search" defaultValue="Item" icon={<Icon name="search" />} clearIcon={<Icon name="close" />} />
      <div className="kit-showcase__row">
        <Button>Filled</Button>
        <Button variant="tonal">Tonal</Button>
        <Chip kind="filter">Filter</Chip>
        <Checkbox>Checkbox</Checkbox>
        <Switch>Switch</Switch>
      </div>
      <Card action={{ label: 'Open the plain card', onPress: () => {} }}>Plain card</Card>
      <Card variant="tertiary" action={{ label: 'Open the tertiary card', onPress: () => {} }}>Tertiary card</Card>
      <Card include={{ isIncluded: true, onIncludedChange: () => {}, empty: 'Notes', addLabel: 'Add Notes', removeLabel: 'Leave out Notes' }}>Notes</Card>
      <Card variant="secondary">
        <Controls />
        <Card variant="outlined"><Controls /></Card>
      </Card>
    </div>
  );
}

/** Proof (d): controls without a fill of their own read on every filled surface, and on a plain surface inside one (#231). */
function FilledSurfaces() {
  return (
    <div data-proof="filled-surfaces" className="kit-showcase__stack">
      <h1>Filled surfaces</h1>
      <SelectableList label="Chosen" defaultSelectedKeys={['one']} defaultExpandedKeys={['one']}>
        <SelectableList.Item id="one" textValue="Chosen row">
          <SelectableList.Summary>Chosen row</SelectableList.Summary>
          <SelectableList.Panel><OnFill /></SelectableList.Panel>
        </SelectableList.Item>
      </SelectableList>
      <List label="Current">
        <ListItem label="Current row" current supporting={<Link href="#row">Link</Link>} />
      </List>
      <ExpandableList label="Current, open" defaultExpandedKey="one">
        <ExpandableListItem id="one" label="Current row" current><OnFill /></ExpandableListItem>
      </ExpandableList>
      <Card variant="secondary"><OnFill /></Card>
      <Card variant="tertiary"><OnFill /></Card>
      <Card action={{ label: 'Choose', isSelected: true, onPress: () => {} }}><OnFill /></Card>
      <PageSection title="Secondary band" tone="secondary"><OnFill /></PageSection>
      <PageSection title="Tertiary band" tone="tertiary"><OnFill /></PageSection>
    </div>
  );
}

const meta = {
  title: 'Proofs',
  parameters: { layout: 'padded' },
} satisfies Meta;

export default meta;

export const WithoutTokens: StoryObj = { name: 'Without tokens', render: () => <Naked /> };
export const RoundSerifPreset: StoryObj = { name: 'Round serif preset', render: () => <RoundSerif /> };
export const SquareFieldsProof: StoryObj = { name: 'Square fields', render: (_args, { globals }) => <SquareFields globals={globals as Record<string, string>} /> };
export const FilledSurfacesProof: StoryObj = { name: 'Filled surfaces', render: () => <FilledSurfaces /> };
