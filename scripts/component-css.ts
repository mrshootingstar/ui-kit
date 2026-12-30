import { readFileSync } from 'node:fs';
import { dirname, join } from 'node:path';

/**
 * Each public component's CSS (dist/css/<Name>.css), with the shared files it needs first, relative
 * to src/. One source for the per-component CSS build; a component in another's folder shares its file.
 */
const own = (name: string) => `components/${name}/${name}.css`;
const fallbacks = 'internal/fallbacks.css';
const field = own('TextField');
const spinner = 'internal/Spinner.css';
const mark = 'internal/Mark.css';
const placeholder = 'internal/Placeholder.css';
const onFill = 'internal/OnFill.css';

export const componentCss: Record<string, string[]> = {
  Avatar: [fallbacks, own('Avatar')],
  Badge: [fallbacks, own('Badge')],
  Banner: [fallbacks, own('Callout'), own('Banner')],
  BottomAppBar: [fallbacks, own('BottomAppBar')],
  Button: [fallbacks, spinner, own('Button')],
  Calendar: [fallbacks, field, mark, spinner, own('IconButton'), own('Calendar')],
  Callout: [fallbacks, own('Callout')],
  Chart: [fallbacks, placeholder, own('Chart')],
  Card: [fallbacks, onFill, mark, own('Card')],
  Checkbox: [fallbacks, mark, own('Checkbox')],
  CheckboxGroup: [fallbacks, field, mark, own('Checkbox'), own('CheckboxGroup')],
  Chip: [fallbacks, mark, own('Chip')],
  ChipGroup: [fallbacks, spinner, mark, own('Button'), own('Chip'), own('ChipGroup')],
  ChoiceList: [fallbacks, own('ChoiceList')],
  ChoiceTileGroup: [fallbacks, mark, spinner, own('ChoiceTileGroup')],
  CircularProgress: [fallbacks, own('CircularProgress')],
  CodeBlock: [fallbacks, spinner, own('Button'), own('CodeBlock')],
  ColorSwatches: [fallbacks, mark, own('ColorSwatches')],
  ComboBox: [fallbacks, field, mark, spinner, own('ComboBox')],
  ConnectedButtonGroup: [fallbacks, mark, own('ConnectedButtonGroup')],
  DataTable: [fallbacks, mark, placeholder, spinner, own('IconButton'), own('DataTable')],
  EventCalendar: [fallbacks, spinner, mark, own('Button'), own('IconButton'), own('EventCalendar')],
  DateField: [fallbacks, field, own('Calendar')],
  DatePicker: [fallbacks, field, mark, spinner, own('IconButton'), own('Calendar')],
  DateTimePicker: [fallbacks, field, mark, spinner, own('IconButton'), own('Calendar')],
  Dialog: [fallbacks, own('Dialog')],
  Disclosure: [fallbacks, mark, own('Disclosure')],
  Divider: [fallbacks, own('Divider')],
  ExpandableList: [fallbacks, onFill, mark, own('List'), own('ExpandableList')],
  Fab: [fallbacks, own('Fab')],
  FileDrop: [fallbacks, spinner, own('Button'), own('FileDrop')],
  Grid: [fallbacks, own('Grid')],
  HeatGrid: [fallbacks, placeholder, own('HeatGrid')],
  Icon: [fallbacks, own('Icon')],
  IconButton: [fallbacks, spinner, own('IconButton')],
  LargeTopAppBar: [fallbacks, own('TopAppBar')],
  LinearProgress: [fallbacks, own('LinearProgress')],
  Link: [fallbacks, mark, own('Link')],
  List: [fallbacks, onFill, own('List')],
  ListFigure: [fallbacks, onFill, own('List')],
  MediaGrid: [fallbacks, own('MediaGrid')],
  Menu: [fallbacks, mark, own('Menu')],
  MonthGrid: [fallbacks, mark, spinner, own('IconButton'), own('Calendar')],
  NativeSelect: [fallbacks, field, mark, own('Select')],
  Navigation: [fallbacks, mark, own('Menu'), own('Navigation')],
  OneTimeCodeField: [fallbacks, field, own('OneTimeCodeField')],
  PageSection: [fallbacks, onFill, own('PageSection')],
  PhoneFrame: [fallbacks, own('PhoneFrame')],
  PressTarget: [fallbacks, own('PressTarget')],
  RadioGroup: [fallbacks, field, own('RadioGroup')],
  Rating: [fallbacks, field, own('Rating')],
  SearchField: [fallbacks, own('SearchField')],
  Select: [fallbacks, field, mark, own('Select')],
  SelectableList: [fallbacks, onFill, mark, own('Checkbox'), own('List'), own('SelectableList')],
  Sheet: [fallbacks, own('Sheet')],
  Slider: [fallbacks, own('Slider')],
  Snackbar: [fallbacks, spinner, own('Button'), own('Snackbar')],
  StackedMeter: [fallbacks, own('StackedMeter')],
  Steps: [fallbacks, mark, own('Steps')],
  Timeline: [fallbacks, own('Timeline')],
  Switch: [fallbacks, mark, own('Switch')],
  Tabs: [fallbacks, own('Tabs')],
  TextArea: [fallbacks, field],
  TextField: [fallbacks, field],
  TileGrid: [fallbacks, own('TileGrid')],
  Toolbar: [fallbacks, own('Toolbar')],
  Tooltip: [fallbacks, own('Tooltip')],
  TooltiplessIconButton: [fallbacks, spinner, own('IconButton')],
  TopAppBar: [fallbacks, own('TopAppBar')],
};

/** Inlines relative @imports once each, keeping the `@layer kit;` order statement on top. */
export function inline(file: string, seen = new Set<string>()): string {
  if (seen.has(file)) return '';
  seen.add(file);
  return readFileSync(file, 'utf8').replace(/@import "([^"]+)";\n?/g, (_, path: string) => inline(join(dirname(file), path), seen));
}

/** One component's shipped CSS (dist/css/<Name>.css), built from the sources in `src`. */
export function componentCssText(src: string, name: string) {
  const seen = new Set<string>();
  return `@layer kit;\n\n${componentCss[name]!.map((file) => inline(join(src, file), seen)).join('\n')}`;
}
