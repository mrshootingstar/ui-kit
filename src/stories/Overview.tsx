import { Avatar } from '../components/Avatar';
import { BottomAppBar } from '../components/BottomAppBar';
import { Calendar, DateField, DatePicker, DateRangePicker, MonthGrid, RangeCalendar, TimeField } from '../components/Calendar';
import { Banner } from '../components/Banner';
import { Callout } from '../components/Callout';
import { OneTimeCodeField } from '../components/OneTimeCodeField';
import { CircularProgress } from '../components/CircularProgress';
import { CodeBlock } from '../components/CodeBlock';
import { Divider } from '../components/Divider';
import { SearchField } from '../components/SearchField';
import { Tooltip } from '../components/Tooltip';
import { LargeTopAppBar, TopAppBar } from '../components/TopAppBar';
import { Fab } from '../components/Fab';
import { FileDrop } from '../components/FileDrop';
import { Sheet } from '../components/Sheet';
import type { ReactNode } from 'react';
import { Badge } from '../components/Badge';
import { Button, type ButtonVariant } from '../components/Button';
import { Card } from '../components/Card';
import { Checkbox } from '../components/Checkbox';
import { ColorSwatches, type Swatch } from '../components/ColorSwatches';
import { ComboBox } from '../components/ComboBox';
import { Chip } from '../components/Chip';
import { ConnectedButtonGroup } from '../components/ConnectedButtonGroup';
import { DataTable, type DataTableColumn } from '../components/DataTable';
import { Dialog } from '../components/Dialog';
import { Disclosure } from '../components/Disclosure';
import { ChoiceList, ChoiceListItem } from '../components/ChoiceList';
import { ChoiceTileGroup } from '../components/ChoiceTileGroup';
import { ExpandableList, ExpandableListItem } from '../components/ExpandableList';
import { Grid } from '../components/Grid';
import { Icon } from './icons';
import { Icon as KitIcon } from '../components/Icon';
import { IconButton, TooltiplessIconButton, type IconButtonVariant } from '../components/IconButton';
import { LinearProgress } from '../components/LinearProgress';
import { StackedMeter, type StackedMeterSegment } from '../components/StackedMeter';
import { BarChart, LineChart, type ChartSeries } from '../components/Chart';
import { HeatGrid } from '../components/HeatGrid';
import { Link } from '../components/Link';
import { List, ListFigure, ListItem } from '../components/List';
import { Menu } from '../components/Menu';
import { NavigationBar, NavigationRail, type Destination } from '../components/Navigation';
import { PageSection } from '../components/PageSection';
import { PhoneFrame } from '../components/PhoneFrame';
import { PressTarget } from '../components/PressTarget';
import { RadioGroup } from '../components/RadioGroup';
import { Rating } from '../components/Rating';
import { Select } from '../components/Select';
import { SelectableList } from '../components/SelectableList';
import { Slider } from '../components/Slider';
import { SnackbarHost, useSnackbar } from '../components/Snackbar';
import { Switch } from '../components/Switch';
import { TabLinks, Tabs, type TabLink } from '../components/Tabs';
import { TextArea, TextField } from '../components/TextField';
import { TileGrid } from '../components/TileGrid';
import { Toolbar } from '../components/Toolbar';
import { StateHooks } from './StateHooks';
import { iconPath, iconViewBox } from '../icons';

const buttonVariants: ButtonVariant[] = ['filled', 'tonal', 'secondary', 'danger', 'outlined', 'text'];
const iconButtonVariants: IconButtonVariant[] = ['standard', 'tonal', 'filled', 'outlined'];

const destinations: Destination[] = [
  { id: 'home', label: 'Home', icon: <Icon name="home" />, href: '#home' },
  { id: 'library', label: 'Library', icon: <Icon name="menuBook" />, href: '#library' },
  { id: 'search', label: 'Search', icon: <Icon name="search" />, href: '#search' },
  { id: 'profile', label: 'Profile', icon: <Icon name="person" />, href: '#profile' },
];

const accountDestination: Destination = { id: 'account', label: 'Account', icon: <Avatar initials="A" />, href: '#account' };

const swatches: Swatch[] = [
  { id: 'primary', label: 'Primary', color: 'var(--kit-sys-color-primary)', onColor: 'var(--kit-sys-color-on-primary)' },
  { id: 'secondary', label: 'Secondary', color: 'var(--kit-sys-color-secondary)', onColor: 'var(--kit-sys-color-on-secondary)' },
  { id: 'tertiary', label: 'Tertiary', color: 'var(--kit-sys-color-tertiary)', onColor: 'var(--kit-sys-color-on-tertiary)' },
  { id: 'neutral', label: 'Grey', color: 'var(--kit-sys-color-surface-container-highest)', onColor: 'var(--kit-sys-color-on-surface)' },
];

const tabLinks: TabLink[] = [
  { id: 'waiting', label: 'Waiting', href: '#waiting', count: 3 },
  { id: 'published', label: 'Published', href: '#published' },
  { id: 'rejected', label: 'Rejected', href: '#rejected' },
];

type TableEntry = { id: string; title: string; note: string; amount: string };

const tableEntries: TableEntry[] = [
  { id: 'a', title: 'Sample entry', note: 'A longer placeholder note cut to one line in its column', amount: '1,200.00' },
  { id: 'b', title: 'Example item', note: 'Short note', amount: '35.50' },
  { id: 'c', title: 'Placeholder record', note: 'Short note', amount: '980.25' },
];

const tableColumns: DataTableColumn<TableEntry>[] = [
  { key: 'title', header: 'Title', sortable: true },
  { key: 'note', header: 'Note', truncate: true },
  { key: 'amount', header: 'Amount', numeric: true, sortable: true },
];

const chartDay = (offset: number) => new Date(Date.UTC(2026, 10, 1 + offset));
const chartSeries: ChartSeries[] = [
  { label: 'Series A', points: Array.from({ length: 14 }, (_, index) => ({ x: chartDay(index), y: 120 + index * 9 + ((index * 37) % 23) })) },
];
const chartTwo: ChartSeries[] = [
  chartSeries[0]!,
  { label: 'Series B', points: Array.from({ length: 14 }, (_, index) => ({ x: chartDay(index), y: 90 + ((index * 53) % 41) })) },
];
const chartDate = new Intl.DateTimeFormat('en-GB', { day: 'numeric', month: 'short', timeZone: 'UTC' });
const chartText = {
  formatX: (x: Date | number) => (typeof x === 'number' ? String(x) : chartDate.format(x)),
  formatY: (y: number) => String(y),
  xLabel: 'Day',
  emptyLabel: 'No readings yet',
  tableLabel: 'Show as table',
  chartLabel: 'Show as chart',
};
const heatRows = ['Mon', 'Tue', 'Wed'];
const heatColumns = ['06', '09', '12', '15', '18', '21'];
const heatCells = heatRows.map((_, row) => heatColumns.map((__, column) => {
  const value = (row * 11 + column * 17) % 40;
  return { value, label: String(value) };
}));

const meterSegments: StackedMeterSegment[] = [
  { id: 'done', label: 'done', value: 31, tone: 'success', pattern: 'solid' },
  { id: 'pending', label: 'pending', value: 12, tone: 'warning', pattern: 'hatch' },
  { id: 'excluded', label: 'excluded', value: 4, tone: 'neutral', pattern: 'dots' },
  { id: 'missing', label: 'missing', value: 3, tone: 'error', pattern: 'outline' },
];

const accentSegments: StackedMeterSegment[] = [
  { id: 'a', label: 'first kind', value: 5, tone: 'primary', pattern: 'solid' },
  { id: 'b', label: 'second kind', value: 3, tone: 'secondary', pattern: 'hatch' },
  { id: 'c', label: 'third kind', value: 2, tone: 'tertiary', pattern: 'dots' },
];

function SnackbarDemo() {
  const snackbar = useSnackbar();
  return (
    <Button variant="tonal" onPress={() => snackbar.show({ label: 'Item deleted', action: { label: 'Undo', onPress: () => {} } })}>
      Show snackbar
    </Button>
  );
}

function Section({ title, children }: { title: string; children: ReactNode }) {
  return (
    <section className="kit-showcase__section" aria-label={title}>
      <h2 className="kit-showcase__heading">{title}</h2>
      {children}
    </section>
  );
}

function Group({ label, children }: { label: string; children: ReactNode }) {
  return (
    <div className="kit-showcase__group">
      <p className="kit-showcase__label">{label}</p>
      {children}
    </div>
  );
}

/** Every component in one page: the Overview story, the visual suite and the token-file proofs render it. */
export function Overview({ title = 'UI kit overview' }: { title?: string }) {
  return (
    <main className="kit-showcase">
      <h1 className="kit-showcase__title">{title}</h1>

      <Section title="Button">
        <Group label="Variants">
          <div className="kit-showcase__row">
            {buttonVariants.map((variant) => (
              <Button key={variant} variant={variant}>
                {variant}
              </Button>
            ))}
          </div>
        </Group>
        <Group label="Icons">
          <div className="kit-showcase__row">
            {buttonVariants.map((variant) => (
              <Button key={variant} variant={variant} iconStart={<Icon name="add" />}>
                Add item
              </Button>
            ))}
            <Button variant="filled" iconEnd={<Icon name="arrowForward" />}>
              Continue
            </Button>
          </div>
        </Group>
        <Group label="Large">
          <div className="kit-showcase__row">
            <Button size="large" iconStart={<Icon name="add" />}>
              Add item
            </Button>
            <Button size="large" variant="tonal">
              Book
            </Button>
          </div>
        </Group>
        <Group label="Link form">
          <div className="kit-showcase__row">
            {buttonVariants.map((variant) => (
              <Button key={variant} variant={variant} href="#overview">
                Open guide
              </Button>
            ))}
          </div>
        </Group>
        <Group label="Disabled">
          <div className="kit-showcase__row">
            {buttonVariants.map((variant) => (
              <Button key={variant} variant={variant} isDisabled>
                Save
              </Button>
            ))}
          </div>
        </Group>
        <Group label="Pending">
          <div className="kit-showcase__row">
            {buttonVariants.map((variant) => (
              <Button key={variant} variant={variant} isPending>
                Saving
              </Button>
            ))}
          </div>
        </Group>
        <Group label="State hooks">
          <StateHooks className="kit-button" variants={buttonVariants}>
            {(state) => <span className="kit-button__label">{state}</span>}
          </StateHooks>
        </Group>
      </Section>

      <Section title="IconButton">
        <Group label="Variants, disabled and pending">
          <div className="kit-showcase__row">
            {iconButtonVariants.map((variant) => (
              <IconButton key={variant} variant={variant} icon={<Icon name="add" />} label={`Add item (${variant})`} />
            ))}
            {iconButtonVariants.map((variant) => (
              <IconButton
                key={`${variant}-disabled`}
                variant={variant}
                icon={<Icon name="close" />}
                label={`Close (${variant}, disabled)`}
                isDisabled
              />
            ))}
            {iconButtonVariants.map((variant) => (
              <IconButton
                key={`${variant}-pending`}
                variant={variant}
                icon={<Icon name="check" />}
                label={`Confirm (${variant}, pending)`}
                isPending
              />
            ))}
          </div>
        </Group>
        <Group label="Without tooltip (TooltiplessIconButton)">
          <div className="kit-showcase__row">
            <TooltiplessIconButton variant="tonal" icon={<Icon name="menu" />} label="Menu" />
          </div>
        </Group>
        <Group label="State hooks">
          <StateHooks className="kit-icon-button" variants={iconButtonVariants}>
            {() => (
              <span className="kit-icon-button__icon">
                <Icon name="check" />
              </span>
            )}
          </StateHooks>
        </Group>
      </Section>

      <Section title="Toolbar">
        <Group label="Tools, a connected group and a link">
          <Toolbar label="Zoom">
            <IconButton icon={<Icon name="remove" />} label="Zoom out" />
            <Button variant="text">100%</Button>
            <IconButton icon={<Icon name="add" />} label="Zoom in" />
            <Toolbar.Separator />
            <ConnectedButtonGroup label="View" defaultSelectedKeys={['page']} disallowEmptySelection>
              <ConnectedButtonGroup.Item id="page">Page</ConnectedButtonGroup.Item>
              <ConnectedButtonGroup.Item id="spread">Spread</ConnectedButtonGroup.Item>
            </ConnectedButtonGroup>
            <Toolbar.Separator />
            <Button variant="text" href="#overview">
              Source
            </Button>
          </Toolbar>
        </Group>
      </Section>

      <Section title="Fab">
        <Group label="Enabled and disabled">
          <div className="kit-showcase__row">
            <Fab icon={<Icon name="add" />}>New entry</Fab>
            <Fab icon={<Icon name="add" />} isDisabled>
              New entry (disabled)
            </Fab>
          </div>
        </Group>
        <Group label="State hooks">
          <StateHooks className="kit-fab" variants={['default']} hooks={['hovered', 'focus-visible', 'pressed', 'disabled']}>
            {(state) => (
              <>
                <span className="kit-fab__icon">
                  <Icon name="add" />
                </span>
                <span className="kit-fab__label">{state}</span>
              </>
            )}
          </StateHooks>
        </Group>
      </Section>

      <Section title="Fields">
        <div className="kit-showcase__fields">
          <TextField label="Empty" />
          <TextField label="With value" defaultValue="Sample text" />
          <TextField label="With description" description="Shown to other people in your group." />
          <TextField label="With placeholder" placeholder="For example, Sam" />
          <TextField label="Invalid" defaultValue="x" error="Use at least two characters." />
          <TextField label="Required" isRequired />
          <TextField label="Disabled" defaultValue="Locked value" isDisabled />
          <TextField label="Read-only" defaultValue="Read-only value" isReadOnly />
          <TextField label="With prefix" prefix="+1" type="tel" defaultValue="555 0100" />
          <TextField
            label="With trailing action"
            type="password"
            defaultValue="example"
            trailing={<IconButton icon={<Icon name="visibility" />} label="Show password" aria-pressed={false} />}
          />
          <OneTimeCodeField label="Verification code" length={6} defaultValue="123456" />
          <TextArea label="Text area" defaultValue="A short paragraph of sample text." />
          <TextArea label="Text area, invalid" error="Write at least ten characters." />
          <Select label="Select" placeholder="Choose a size">
            <Select.Item id="s">Small</Select.Item>
            <Select.Item id="m">Medium</Select.Item>
          </Select>
          <Select label="Select, chosen" defaultSelectedKey="m">
            <Select.Item id="s">Small</Select.Item>
            <Select.Item id="m">Medium</Select.Item>
          </Select>
          <Select label="Select, disabled" isDisabled defaultSelectedKey="s">
            <Select.Item id="s">Small</Select.Item>
          </Select>
          <Select native label="Select, native" defaultValue="py">
            <Select.Option value="ts">TypeScript</Select.Option>
            <Select.Option value="py">Python</Select.Option>
          </Select>
          <Slider label="Slider" defaultValue={40} />
          <Slider label="Slider, disabled" defaultValue={70} isDisabled />
          <SearchField label="Search, empty" placeholder="Search items" icon={<Icon name="search" />} clearIcon={<Icon name="close" />} />
          <SearchField label="Search, typed" defaultValue="paper" icon={<Icon name="search" />} clearIcon={<Icon name="close" />} />
          <SearchField label="Search, disabled" placeholder="Search items" icon={<Icon name="search" />} isDisabled />
          <ComboBox label="Combo box" placeholder="Type a fruit">
            <ComboBox.Item id="apple">Apple</ComboBox.Item>
            <ComboBox.Item id="pear">Pear</ComboBox.Item>
          </ComboBox>
          <ComboBox label="Combo box, chosen" defaultSelectedKey="pear" description="Pick one or type your own." allowsCustomValue>
            <ComboBox.Item id="apple">Apple</ComboBox.Item>
            <ComboBox.Item id="pear">Pear</ComboBox.Item>
          </ComboBox>
          <ComboBox label="Combo box, loading" isLoading filter="none">
            {[]}
          </ComboBox>
          <ComboBox label="Combo box, invalid" error="Choose a fruit from the list.">
            <ComboBox.Item id="apple">Apple</ComboBox.Item>
          </ComboBox>
          <ComboBox label="Combo box, disabled" isDisabled defaultSelectedKey="apple">
            <ComboBox.Item id="apple">Apple</ComboBox.Item>
          </ComboBox>
        </div>
      </Section>

      <Section title="FileDrop">
        <div className="kit-showcase__stack">
          <FileDrop accept={['image/*', 'application/pdf']} multiple label="Upload files" buttonLabel="Choose files" onFiles={() => {}}>
            <p className="kit-showcase__text">Drop images or PDFs on this region, or choose them with the button.</p>
          </FileDrop>
          <div className="kit-file-drop" data-drop-target="true" aria-hidden="true">
            <p className="kit-showcase__text">Page content under the drag-over overlay.</p>
            <div className="kit-file-drop__overlay">
              <span className="kit-file-drop__label">Drop images or PDFs to upload</span>
            </div>
          </div>
        </div>
      </Section>

      <Section title="Dates">
        <div className="kit-showcase__fields">
          <DateField label="Date" defaultValue="2026-11-25" />
          <DateField label="Date, empty" />
          <DateField label="Date, invalid" defaultValue="2026-11-25" error="Choose a later day." />
          <DateField label="Date, disabled" defaultValue="2026-11-25" isDisabled />
          <TimeField label="Time, 24-hour" defaultValue="19:00" hourCycle={24} minuteStep={15} />
          <TimeField label="Time, 12-hour" defaultValue="07:30" hourCycle={12} />
          <DatePicker label="Date picker" defaultValue="2026-11-25" today="2026-11-20" />
          <DateRangePicker label="Date range" defaultValue={{ start: '2026-11-23', end: '2026-11-25' }} today="2026-11-20" />
        </div>
        <Group label="Calendar">
          <div className="kit-showcase__row">
            <Calendar
              aria-label="Days"
              today="2026-11-20"
              value={['2026-11-24', '2026-11-25']}
              bands={[{ from: '2026-11-02', to: '2026-11-06' }, { from: '2026-11-09', to: '2026-11-11', strong: true }]}
              minValue="2026-11-02"
              unavailableReason={(day) => (day === '2026-11-18' ? 'Fully booked' : null)}
            />
            <RangeCalendar aria-label="Stay" today="2026-11-20" defaultValue={{ start: '2026-11-16', end: '2026-11-19' }} />
          </div>
        </Group>
        <Group label="MonthGrid">
          <MonthGrid
            aria-label="Schedule"
            defaultMonth="2026-11"
            today="2026-11-20"
            defaultSelected="2026-11-12"
            renderDay={(day) => (day === '2026-11-12' || day === '2026-11-25' ? <span>09:00 Review</span> : null)}
            describeDay={(day) => (day === '2026-11-12' || day === '2026-11-25' ? '1 item: Review' : null)}
          />
        </Group>
      </Section>

      <Section title="Choices">
        <Group label="Checkbox">
          <div className="kit-showcase__row">
            <Checkbox>Unchecked</Checkbox>
            <Checkbox defaultSelected>Checked</Checkbox>
            <Checkbox isIndeterminate>Indeterminate</Checkbox>
            <Checkbox isInvalid>Invalid</Checkbox>
            <Checkbox isDisabled defaultSelected>
              Disabled
            </Checkbox>
          </div>
        </Group>
        <Group label="Colour swatches">
          <div className="kit-showcase__stack">
            <ColorSwatches label="Colour" swatches={swatches} defaultValue="secondary" />
            <ColorSwatches label="Colour, disabled" swatches={swatches} defaultValue="primary" isDisabled />
          </div>
        </Group>
        <Group label="Radio group">
          <div className="kit-showcase__row">
            <RadioGroup label="Reminders" defaultValue="weekly" orientation="horizontal">
              <RadioGroup.Item value="daily">Daily</RadioGroup.Item>
              <RadioGroup.Item value="weekly">Weekly</RadioGroup.Item>
              <RadioGroup.Item value="never" isDisabled>
                Never
              </RadioGroup.Item>
            </RadioGroup>
            <RadioGroup label="Invalid group" error="Choose one.">
              <RadioGroup.Item value="a">Option A</RadioGroup.Item>
              <RadioGroup.Item value="b">Option B</RadioGroup.Item>
            </RadioGroup>
          </div>
        </Group>
        <Group label="Rating">
          <div className="kit-showcase__row">
            <Rating label="Rating" defaultValue={3} showValue icon={<Icon name="star" />} selectedIcon={<Icon name="starFilled" />} />
            <Rating label="Rating, read-only" defaultValue={4} isReadOnly icon={<Icon name="star" />} selectedIcon={<Icon name="starFilled" />} />
            <Rating label="Rating, invalid" error="Choose a rating." icon={<Icon name="star" />} selectedIcon={<Icon name="starFilled" />} />
            <Rating label="Rating, disabled" defaultValue={2} isDisabled icon={<Icon name="star" />} selectedIcon={<Icon name="starFilled" />} />
          </div>
        </Group>
        <Group label="Switch">
          <div className="kit-showcase__row">
            <Switch>Off</Switch>
            <Switch defaultSelected>On</Switch>
            <Switch isDisabled>Disabled</Switch>
            <Switch isDisabled defaultSelected>
              Disabled on
            </Switch>
          </div>
        </Group>
        <Group label="Connected button group">
          <div className="kit-showcase__row">
            <ConnectedButtonGroup label="Period" defaultSelectedKeys={['week']} disallowEmptySelection>
              <ConnectedButtonGroup.Item id="day">Day</ConnectedButtonGroup.Item>
              <ConnectedButtonGroup.Item id="week">Week</ConnectedButtonGroup.Item>
              <ConnectedButtonGroup.Item id="month">Month</ConnectedButtonGroup.Item>
            </ConnectedButtonGroup>
            <ConnectedButtonGroup label="Days" selectionMode="multiple" defaultSelectedKeys={['mon', 'wed']}>
              <ConnectedButtonGroup.Item id="mon">Mon</ConnectedButtonGroup.Item>
              <ConnectedButtonGroup.Item id="tue">Tue</ConnectedButtonGroup.Item>
              <ConnectedButtonGroup.Item id="wed">Wed</ConnectedButtonGroup.Item>
              <ConnectedButtonGroup.Item id="thu" isDisabled>
                Thu
              </ConnectedButtonGroup.Item>
            </ConnectedButtonGroup>
            <ConnectedButtonGroup label="Theme" showLabel description="System follows your device." defaultSelectedKeys={['system']} disallowEmptySelection>
              <ConnectedButtonGroup.Item id="light">Light</ConnectedButtonGroup.Item>
              <ConnectedButtonGroup.Item id="dark">Dark</ConnectedButtonGroup.Item>
              <ConnectedButtonGroup.Item id="system">System</ConnectedButtonGroup.Item>
            </ConnectedButtonGroup>
          </div>
        </Group>
        <Group label="Chips">
          <div className="kit-showcase__row">
            <Chip kind="filter">Unread</Chip>
            <Chip kind="filter" defaultSelected>
              Mine
            </Chip>
            <Chip kind="assist" iconStart={<Icon name="add" />}>
              Add to list
            </Chip>
            <Chip kind="link" href="#guide" iconStart={<Icon name="menuBook" />}>
              Guide, page 14
            </Chip>
            <Chip kind="filter" isDisabled>
              Disabled
            </Chip>
          </div>
        </Group>
        <Group label="Status chips">
          <div className="kit-showcase__row">
            <Chip kind="status">Draft</Chip>
            <Chip kind="status" status="success" icon={<Icon name="checkCircle" />}>
              Available
            </Chip>
            <Chip kind="status" status="warning" icon={<Icon name="warning" />}>
              Few left
            </Chip>
            <Chip kind="status" status="error" icon={<Icon name="error" />}>
              Unavailable
            </Chip>
            <Chip kind="status" status="primary">
              Current
            </Chip>
            <Chip kind="status" status="tertiary">
              New
            </Chip>
          </div>
        </Group>
      </Section>

      <Section title="Text and status">
        <Group label="Link">
          <p className="kit-showcase__text">
            Read the <Link href="#terms">terms of use</Link>, the{' '}
            <Link href="#guide" iconEnd={<Icon name="openInNew" />}>
              official guide
            </Link>
            , the{' '}
            <Link href="https://example.com/" isExternal>
              official source
            </Link>{' '}
            or <Link href="#overview" aria-current="page">this page</Link>.
          </p>
        </Group>
        <Group label="Badge">
          <div className="kit-showcase__row">
            <Badge label="Draft" />
            <Badge label="Passed" status="success" icon={<Icon name="checkCircle" />} />
            <Badge label="Due soon" status="warning" icon={<Icon name="warning" />} />
            <Badge label="Failed" status="error" icon={<Icon name="error" />} />
            <Badge label="Featured" status="tertiary" />
          </div>
        </Group>
        <Group label="Icon">
          <div className="kit-showcase__row">
            <Icon name="home" />
            <Icon name="search" />
            <Icon name="settings" />
            <Icon name="info" label="Information" />
            <KitIcon
              label="Verified, from ui-kit/icons"
              glyph={
                <svg viewBox={iconViewBox} fill="currentColor" focusable="false" aria-hidden="true">
                  <path d={iconPath('verified')} />
                </svg>
              }
            />
          </div>
        </Group>
        <Group label="Linear progress">
          <div className="kit-showcase__stack">
            <LinearProgress label="Determinate" value={12} maxValue={30} valueText="12 of 30" />
            <LinearProgress label="Empty" value={0} />
            <LinearProgress label="Complete" value={100} />
            <LinearProgress label="Indeterminate" isIndeterminate />
            <LinearProgress label="Indeterminate, flowing" isIndeterminate indeterminateStyle="flow" />
          </div>
        </Group>
        <Group label="Stacked meter">
          <div className="kit-showcase__stack">
            <StackedMeter label="Stacked meter with line" segments={meterSegments} showLine />
            <StackedMeter label="Stacked meter, accents" segments={accentSegments} showLine />
            <StackedMeter label="Stacked meter without line" segments={meterSegments} />
          </div>
        </Group>
        <Group label="Charts">
          <div className="kit-showcase__stack">
            <LineChart label="Line chart" series={chartSeries} {...chartText} />
            <BarChart label="Bar chart, two series" series={chartTwo} {...chartText} />
            <HeatGrid label="Heat grid" rows={heatRows} columns={heatColumns} cells={heatCells} formatValue={(value) => String(Math.round(value))} legendLabel="Value" />
          </div>
        </Group>
        <Group label="Circular progress">
          <div className="kit-showcase__row">
            <CircularProgress label="Circular, determinate" value={3} maxValue={8} valueText="3 of 8" />
            <CircularProgress label="Circular, empty" value={0} />
            <CircularProgress label="Circular, complete" value={100} />
          </div>
        </Group>
        <Group label="Callout">
          <div className="kit-showcase__stack">
            <Callout icon={<Icon name="info" />}>Changes are saved as you type.</Callout>
            <Callout status="success" icon={<Icon name="checkCircle" />} title="Right">The answer matches.</Callout>
            <Callout status="warning" icon={<Icon name="warning" />} title="Check the units">The answer has no unit.</Callout>
            <Callout status="error" icon={<Icon name="error" />} title="Not saved" action={<Button variant="text">Retry</Button>}>
              The last change could not be saved.
            </Callout>
          </div>
        </Group>
        <Group label="Banner">
          <Banner
            status="warning"
            icon={<Icon name="warning" />}
            action={<Button variant="text">Review</Button>}
            closeAction={<IconButton icon={<Icon name="close" />} label="Dismiss" />}
          >
            Two entries are waiting for a decision.
          </Banner>
        </Group>
        <Group label="Avatar">
          <div className="kit-showcase__row">
            <Avatar initials="AB" label="Account" />
            <Avatar initials="C" />
          </div>
        </Group>
        <Group label="CodeBlock">
          <div className="kit-showcase__stack">
            <CodeBlock code="npm install example-package" label="Install command" language="Shell" />
            <CodeBlock
              code={'{\n  "id": "item-0001",\n  "name": "Example item",\n  "description": "A placeholder line long enough to scroll sideways inside the block at narrow widths."\n}'}
              label="Result example"
              language="JSON"
              highlightLines={[3]}
            />
          </div>
        </Group>
      </Section>

      <Section title="Containers">
        <div className="kit-showcase__fields">
          <Card>
            <h3 className="kit-showcase__card-title">Filled card</h3>
            <p className="kit-showcase__card-text">Content on a surface-container tier.</p>
          </Card>
          <Card variant="outlined">
            <h3 className="kit-showcase__card-title">Outlined card</h3>
            <p className="kit-showcase__card-text">Content with an outline.</p>
          </Card>
          <Card action={{ label: 'Open the actionable card', onPress: () => {} }}>
            <h3 className="kit-showcase__card-title">Actionable card</h3>
            <p className="kit-showcase__card-text">One target covers the card.</p>
            <div className="kit-showcase__row">
              <Badge label="New" status="success" />
              <Button variant="text">Share</Button>
            </div>
          </Card>
          <Card variant="secondary">
            <h3 className="kit-showcase__card-title">Secondary card</h3>
            <p className="kit-showcase__text">Content on the secondary container.</p>
          </Card>
          <Card variant="tertiary">
            <h3 className="kit-showcase__card-title">Tertiary card</h3>
            <p className="kit-showcase__text">Content on the tertiary container.</p>
          </Card>
          <Card variant="inverse">
            <h3 className="kit-showcase__card-title">Inverse card</h3>
            <p className="kit-showcase__text">Content on the inverse surface.</p>
            <div className="kit-showcase__row">
              <Button variant="text">Details</Button>
            </div>
          </Card>
          <Card action={{ label: 'Choose the selected card', onPress: () => {}, isSelected: true }}>
            <h3 className="kit-showcase__card-title">Selected card</h3>
            <p className="kit-showcase__text">The selected container and a check mark.</p>
          </Card>
          <Card action={{ label: 'Open the disabled card', onPress: () => {}, isDisabled: true }}>
            <h3 className="kit-showcase__card-title">Disabled card</h3>
            <p className="kit-showcase__text">Its action is unavailable for now.</p>
          </Card>
        </div>
        <Group label="List">
          <div className="kit-showcase__stack">
            <List label="Lessons" ordered>
              <ListItem leading={<Icon name="checkCircle" />} label="Introduction" supporting="Three short pages" trailing={<Badge label="Done" status="success" />} action={{ label: 'Introduction', onPress: () => {} }} />
              <ListItem leading={<Icon name="menuBook" />} overline="Part 2" label="The basics" supporting="Seven short pages" trailing="3 of 7" current action={{ label: 'The basics', onPress: () => {} }} />
              <ListItem leading={<Icon name="menuBook" />} label="Reference" supporting="Read-only row" />
            </List>
          </div>
        </Group>
        <Group label="Expandable list">
          <div className="kit-showcase__stack">
            <ExpandableList label="Schedule" defaultExpandedKey="second">
              <ExpandableListItem id="first" leading={<ListFigure>09:00</ListFigure>} label="Morning check" supporting="Room 2" trailing={<Badge label="Done" status="success" icon={<Icon name="checkCircle" />} />}>
                <Button>Open notes</Button>
              </ExpandableListItem>
              <ExpandableListItem id="second" leading={<ListFigure>10:30</ListFigure>} label="Planning session" supporting="Room 4" trailing={<Badge label="Due" status="warning" icon={<Icon name="warning" />} />} current>
                <Button>Start session</Button>
              </ExpandableListItem>
              <ExpandableListItem id="third" leading={<ListFigure>14:15</ListFigure>} label="Review" supporting="Room 1">
                <Button>Join review</Button>
              </ExpandableListItem>
            </ExpandableList>
          </div>
        </Group>
        <Group label="Selectable list">
          <div className="kit-showcase__stack">
            <SelectableList label="Boards" defaultSelectedKeys={['north']} defaultExpandedKeys={['north', 'south']} allowsMultipleExpanded>
              <SelectableList.Item id="north" textValue="North board">
                <SelectableList.Summary>
                  <span className="kit-showcase__row">
                    North board <Badge label="Ready" status="success" icon={<Icon name="checkCircle" />} />
                  </span>
                </SelectableList.Summary>
                <SelectableList.Panel>
                  <Button variant="tonal">Preview</Button>
                </SelectableList.Panel>
              </SelectableList.Item>
              <SelectableList.Item id="south" textValue="South board">
                <SelectableList.Summary>
                  <span className="kit-showcase__row">
                    South board <Button variant="text">Fix</Button>
                  </span>
                </SelectableList.Summary>
                <SelectableList.Panel>
                  <Button variant="tonal">Preview</Button>
                </SelectableList.Panel>
              </SelectableList.Item>
            </SelectableList>
          </div>
        </Group>
        <Group label="Choice list">
          <div className="kit-showcase__stack">
            <ChoiceList label="Graded answers" value="second" isDisabled marks={{ first: 'right', second: 'wrong' }}>
              <ChoiceListItem id="first" marker="A">The right answer</ChoiceListItem>
              <ChoiceListItem id="second" marker="B">The wrong pick</ChoiceListItem>
              <ChoiceListItem id="third" marker="C">A neutral answer whose text is long enough to wrap onto a second line</ChoiceListItem>
            </ChoiceList>
            <ChoiceList label="Ungraded answers" defaultValue="first">
              <ChoiceListItem id="first">A selected answer</ChoiceListItem>
              <ChoiceListItem id="second">Another answer</ChoiceListItem>
            </ChoiceList>
          </div>
        </Group>
        <Group label="Choice tiles">
          <ChoiceTileGroup label="Who can see this?" defaultValue="members">
            <ChoiceTileGroup.Tile id="everyone" icon={<Icon name="search" />} isBusy>
              People who search for it
            </ChoiceTileGroup.Tile>
            <ChoiceTileGroup.Tile id="members" icon={<Icon name="person" />}>
              Members
            </ChoiceTileGroup.Tile>
            <ChoiceTileGroup.Tile id="home" icon={<Icon name="home" />}>
              Only my household
            </ChoiceTileGroup.Tile>
            <ChoiceTileGroup.Tile id="nobody" icon={<Icon name="visibilityOff" />} isDisabled>
              Nobody
            </ChoiceTileGroup.Tile>
          </ChoiceTileGroup>
        </Group>
        <Group label="Press target">
          <div className="kit-showcase__stage">
            <PressTarget className="kit-showcase__tag" style={{ left: '30%', top: '40%' }} onPress={() => {}}>
              Placed label
            </PressTarget>
            <PressTarget className="kit-showcase__tag" style={{ left: '70%', top: '65%' }} isDisabled>
              Disabled label
            </PressTarget>
          </div>
        </Group>
        <Group label="Phone frame">
          <div className="kit-showcase__handsets">
            <PhoneFrame>
              <div className="kit-showcase__handset-screen">
                <p className="kit-showcase__handset-title">iPhone</p>
                <p className="kit-showcase__handset-end">Above the home bar</p>
              </div>
            </PhoneFrame>
            <PhoneFrame device="android">
              <div className="kit-showcase__handset-screen">
                <p className="kit-showcase__handset-title">Android</p>
                <p className="kit-showcase__handset-end">Above the home bar</p>
              </div>
            </PhoneFrame>
          </div>
        </Group>
        <Group label="Divider">
          <div className="kit-showcase__stack">
            <p className="kit-showcase__text">Above the rule</p>
            <Divider />
            <p className="kit-showcase__text">Between an inset rule</p>
            <Divider inset />
            <div className="kit-showcase__row">
              <span>Left</span>
              <Divider orientation="vertical" />
              <span>Right</span>
            </div>
          </div>
        </Group>
        <Group label="Disclosure">
          <div className="kit-showcase__stack">
            <Disclosure title="Closed" summary="Its summary stays visible">
              <p>Hidden details.</p>
            </Disclosure>
            <Disclosure title="Open" defaultExpanded lead={<LinearProgress label="Open section progress" value={50} />}>
              <p>Details shown under the heading.</p>
            </Disclosure>
          </div>
        </Group>
      </Section>

      <Section title="Overlays">
        <div className="kit-showcase__row">
          <Dialog.Trigger>
            <Button variant="outlined">Open dialog</Button>
            <Dialog
              title="Discard changes?"
              actions={
                <>
                  <Button variant="text" slot="close">
                    Keep editing
                  </Button>
                  <Button variant="danger" slot="close">
                    Discard
                  </Button>
                </>
              }
            >
              Your edits on this page will be lost.
            </Dialog>
          </Dialog.Trigger>
          <Sheet.Trigger>
            <Button variant="outlined">Open sheet</Button>
            <Sheet
              title="Edit item"
              closeAction={<IconButton slot="close" icon={<Icon name="close" />} label="Close sheet" />}
              actions={
                <>
                  <Button variant="text" slot="close">
                    Cancel
                  </Button>
                  <Button slot="close">Save</Button>
                </>
              }
            >
              <TextField label="Item name" />
            </Sheet>
          </Sheet.Trigger>
          <Menu aria-label="Item actions" trigger={<IconButton icon={<Icon name="moreVert" />} label="More actions" />}>
            <Menu.Item id="edit">Edit</Menu.Item>
            <Menu.Item id="copy">Duplicate</Menu.Item>
          </Menu>
          <SnackbarHost>
            <SnackbarDemo />
          </SnackbarHost>
          <Tooltip label="Adds a new item">
            <IconButton icon={<Icon name="add" />} label="Add with tooltip" />
          </Tooltip>
        </div>
      </Section>

      <Section title="Navigation">
        <div className="kit-showcase__frame">
          <NavigationRail label="Rail example" items={destinations} current="home" header={<IconButton icon={<Icon name="menu" />} label="Open menu" />} footer={accountDestination} />
          <div className="kit-showcase__stack">
            <NavigationBar label="Bar example" items={destinations} current="library" footer={accountDestination} />
          </div>
        </div>
      </Section>

      <Section title="Tabs">
        <div className="kit-showcase__stack">
          <Tabs variant="primary">
            <Tabs.List aria-label="Primary tabs example">
              <Tabs.Tab id="overview">Overview</Tabs.Tab>
              <Tabs.Tab id="activity" count={12}>
                Activity
              </Tabs.Tab>
              <Tabs.Tab id="settings">Settings</Tabs.Tab>
              <Tabs.Tab id="archive" isDisabled>
                Archive
              </Tabs.Tab>
            </Tabs.List>
            <Tabs.Panel id="overview">
              <p className="kit-showcase__text">Primary tabs switch main views.</p>
            </Tabs.Panel>
            <Tabs.Panel id="activity">
              <p className="kit-showcase__text">Recent activity.</p>
            </Tabs.Panel>
            <Tabs.Panel id="settings">
              <p className="kit-showcase__text">Settings.</p>
            </Tabs.Panel>
            <Tabs.Panel id="archive">
              <p className="kit-showcase__text">Archive.</p>
            </Tabs.Panel>
          </Tabs>
          <TabLinks label="Secondary tab links example" variant="secondary" items={tabLinks} current="waiting" />
        </div>
      </Section>

      <Section title="Tile grid">
        <TileGrid label="Tile grid example">
          {[
            { title: 'Part 1', tiles: [1, 2, 3, 4, 5, 6] },
            { title: 'Part 2', tiles: [7, 8, 9, 10, 11, 12] },
          ].map((part) => (
            <TileGrid.Section key={part.title} id={part.title} title={part.title}>
              {part.tiles.map((n) => {
                const state = n < 8 ? 'done' : 'stale';
                return (
                  <TileGrid.Tile
                    key={n}
                    id={String(n)}
                    label={`${n}: ${state}${n === 8 ? ', next' : ''}`}
                    icon={<KitIcon glyph={<svg viewBox={iconViewBox} fill="currentColor" aria-hidden="true"><path d={iconPath(n < 8 ? 'check' : 'refresh')} /></svg>} />}
                    current={n === 7}
                    next={n === 8}
                    onPress={() => {}}
                  >
                    {n}
                  </TileGrid.Tile>
                );
              })}
            </TileGrid.Section>
          ))}
        </TileGrid>
      </Section>

      <Section title="Data table">
        <DataTable
          caption="Data table example"
          columns={tableColumns}
          rows={tableEntries}
          getRowId={(row) => row.id}
          rowHref={(row) => `#${row.id}`}
          currentRowId="b"
          sortDescriptor={{ column: 'title', direction: 'ascending' }}
          pagination={{ page: 1, pageSize: 3, total: 1318, onPageChange: () => {} }}
        />
      </Section>

      <Section title="App bars">
        <div className="kit-showcase__stack">
          <TopAppBar
            title="Screen title"
            headingLevel={2}
            leading={<IconButton icon={<Icon name="arrowBack" />} label="Back" />}
            actions={<IconButton icon={<Icon name="moreVert" />} label="Screen actions" />}
          />
          <LargeTopAppBar
            title="Main screen title"
            headingLevel={2}
            leading={<IconButton icon={<Icon name="menu" />} label="Main menu" />}
            actions={<IconButton icon={<Icon name="search" />} label="Search screen" />}
          />
          <BottomAppBar label="Bottom actions" primary={<Button iconStart={<Icon name="add" />}>New item</Button>}>
            <IconButton icon={<Icon name="search" />} label="Find" />
            <IconButton icon={<Icon name="settings" />} label="Options" />
          </BottomAppBar>
        </div>
      </Section>

      <Section title="Layout">
        <Grid>
          <Grid.Item span={8}>
            <PageSection title="Page section" label="Label above the title" headingLevel={3}>
              <p className="kit-showcase__text">Title and content share one column edge.</p>
            </PageSection>
            <PageSection title="Next section" headingLevel={3}>
              <p className="kit-showcase__text">A rule parts consecutive sections.</p>
            </PageSection>
            <PageSection title="Toned section" label="On a band" headingLevel={3} tone="tertiary">
              <p className="kit-showcase__text">A band parts this section from the page.</p>
            </PageSection>
          </Grid.Item>
          <Grid.Item span={4}>
            <div className="kit-showcase__cell">span 4</div>
          </Grid.Item>
        </Grid>
      </Section>
    </main>
  );
}
