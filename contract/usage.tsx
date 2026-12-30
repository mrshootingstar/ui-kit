/**
 * A consumer as of 0.3.0, kept by hand: it uses every public export and every kit-owned prop.
 * `pnpm typecheck` compiles it, so a new required prop or a narrowed type fails even if the snapshot
 * in contract/ is updated. Only add to it; changing or removing a line here is a major release.
 */
import { createRef } from 'react';
import * as Headless from '../src/headless.ts';
import {
  Button,
  IconButton,
  TextField,
  type ButtonActionProps,
  type ButtonLinkProps,
  type ButtonProps,
  type ButtonVariant,
  type IconButtonActionProps,
  type IconButtonLinkProps,
  type IconButtonProps,
  type IconButtonVariant,
  type TextFieldProps,
} from '../src/index.ts';

export const buttonVariants: ButtonVariant[] = ['filled', 'tonal', 'danger', 'outlined', 'text'];
export const iconButtonVariants: IconButtonVariant[] = ['standard', 'tonal'];

export const actionProps: ButtonActionProps = {
  variant: 'filled',
  iconStart: <span />,
  iconEnd: <span />,
  className: 'consumer',
  children: 'Save',
  ref: createRef<HTMLButtonElement>(),
  isPending: false,
  isDisabled: false,
  type: 'submit',
  autoFocus: false,
  onPress: () => {},
};

export const linkProps: ButtonLinkProps = {
  href: '/next',
  variant: 'text',
  iconStart: <span />,
  iconEnd: <span />,
  className: 'consumer',
  children: 'Next',
  ref: createRef<HTMLAnchorElement>(),
  target: '_blank',
};

export const buttonProps: ButtonProps[] = [actionProps, linkProps, { children: 'Minimal' }, { variant: 'secondary', children: 'Secondary' }];

export const iconButtonProps: IconButtonProps = {
  icon: <span />,
  label: 'Close',
  variant: 'tonal',
  className: 'consumer',
  ref: createRef<HTMLButtonElement>(),
  isPending: false,
  isDisabled: false,
  onPress: () => {},
};

export const iconButtonActionProps: IconButtonActionProps = { icon: <span />, label: 'Bold', preventFocusOnPress: true };

export const iconButtonLinkProps: IconButtonLinkProps = {
  icon: <span />,
  label: 'Settings',
  href: '/settings',
  target: '_blank',
  rel: 'noopener',
  variant: 'standard',
  ref: createRef<HTMLAnchorElement>(),
};

export const iconButtonPropsList: IconButtonProps[] = [iconButtonProps, iconButtonActionProps, iconButtonLinkProps];

export const textFieldProps: TextFieldProps = {
  label: 'Name',
  description: 'As on your ID',
  error: 'Enter a name',
  placeholder: 'Name',
  requiredLabel: 'required',
  className: 'consumer',
  ref: createRef<HTMLDivElement>(),
  isRequired: true,
  isInvalid: false,
  isDisabled: false,
  name: 'name',
  value: '',
  onChange: (value: string) => void value,
};

export function Consumer() {
  return (
    <>
      {buttonProps.map((props, index) => (
        <Button key={index} {...props} />
      ))}
      <Button>Text only</Button>
      <IconButton icon={<span />} label="Add" />
      <Button preventFocusOnPress>Keep focus</Button>
      <IconButton icon={<span />} label="Bold" preventFocusOnPress />
      <IconButton icon={<span />} label="Settings" href="/settings" target="_blank" />
      <IconButton {...iconButtonProps} />
      <TextField label="Minimal" />
      <TextField aria-labelledby="row-label" />
      <TextField aria-label="Search terms" />
      <TextField {...textFieldProps} />
      <Headless.Button>Unstyled</Headless.Button>
    </>
  );
}

// ---- Added in 0.4.0 ----
import {
  Badge,
  Card,
  Checkbox,
  Chip,
  ConnectedButtonGroup,
  Dialog,
  Disclosure,
  Grid,
  Icon,
  LinearProgress,
  Link,
  List,
  ListItem,
  Menu,
  NavigationBar,
  NavigationRail,
  PageSection,
  RadioGroup,
  Select,
  Slider,
  SnackbarHost,
  snackbarDuration,
  Switch,
  TextArea,
  useSnackbar,
  type AssistChipProps,
  type BadgeProps,
  type BadgeStatus,
  type CardProps,
  type CardVariant,
  type CheckboxProps,
  type ChipProps,
  type ConnectedButtonGroupItemProps,
  type ConnectedButtonGroupProps,
  type Destination,
  type DialogProps,
  type DialogTriggerProps,
  type DisclosureProps,
  type FilterChipProps,
  type GridItemProps,
  type GridProps,
  type GridSpan,
  type IconProps,
  type LinearProgressProps,
  type LinkChipProps,
  type LinkProps,
  type ListItemProps,
  type ListProps,
  type MenuItemProps,
  type MenuProps,
  type MenuSectionProps,
  type NavigationProps,
  type PageSectionProps,
  type PrimaryAction,
  type RadioGroupItemProps,
  type RadioGroupProps,
  type SelectItemProps,
  type SelectProps,
  type SliderProps,
  type SnackbarHostProps,
  type SnackbarMessage,
  type SwitchProps,
  type TextAreaProps,
} from '../src/index.ts';
import * as Core from '../src/core.ts';

const noop = () => {};
const pressAction: PrimaryAction = { label: 'Open lesson', onPress: noop };
const linkAction: PrimaryAction = { label: 'Read more', href: '/more' };
export const badgeStatuses: BadgeStatus[] = ['neutral', 'success', 'warning', 'error'];
export const cardVariants: CardVariant[] = ['filled', 'outlined'];
export const spans: GridSpan[] = [1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12];
export const durations: number[] = [snackbarDuration.min, snackbarDuration.default, snackbarDuration.max];

export const textAreaProps: TextAreaProps = {
  label: 'Notes', description: 'Optional', error: 'Too long', placeholder: 'Notes', rows: 4, requiredLabel: 'required',
  className: 'consumer', ref: createRef<HTMLDivElement>(), value: '', defaultValue: '', onChange: (value: string) => void value,
  isDisabled: false, isReadOnly: false, isRequired: false, isInvalid: false, maxLength: 200, name: 'notes', id: 'notes',
};
export const selectProps: SelectProps = {
  label: 'Size', description: 'Pick one', error: 'Choose a size', children: null, placeholder: 'Choose', selectedKey: null,
  defaultSelectedKey: 's', onSelectionChange: (id: string | null) => void id, disabledKeys: ['xl'], isOpen: false, defaultOpen: false,
  onOpenChange: (open: boolean) => void open, isDisabled: false,
  isRequired: true, isInvalid: false, name: 'size', id: 'size', requiredLabel: 'required', className: 'consumer',
  ref: createRef<HTMLDivElement>(),
};
export const selectItemProps: SelectItemProps = { id: 's', children: 'Small', textValue: 'Small', isDisabled: false, className: 'consumer' };
export const checkboxProps: CheckboxProps = {
  children: 'Agree', isSelected: false, defaultSelected: false, onChange: (on: boolean) => void on, isIndeterminate: false,
  isDisabled: false, isRequired: false, isInvalid: false, name: 'agree', value: 'yes', id: 'agree', className: 'consumer',
  ref: createRef<HTMLLabelElement>(),
};
export const radioGroupProps: RadioGroupProps = {
  label: 'Plan', description: 'Change later', error: 'Pick a plan', children: null, value: null, defaultValue: 'a',
  onChange: (value: string) => void value, orientation: 'vertical', isDisabled: false, isRequired: true, isInvalid: false,
  name: 'plan', id: 'plan', requiredLabel: 'required', className: 'consumer', ref: createRef<HTMLDivElement>(),
};
export const radioItemProps: RadioGroupItemProps = { value: 'a', children: 'A', isDisabled: false, id: 'a', className: 'consumer', ref: createRef<HTMLLabelElement>() };
export const switchProps: SwitchProps = {
  children: 'Sounds', isSelected: true, defaultSelected: true, onChange: (on: boolean) => void on, isDisabled: false,
  name: 'sounds', value: 'on', id: 'sounds', className: 'consumer', ref: createRef<HTMLLabelElement>(),
};
export const sliderProps: SliderProps = {
  label: 'Volume', value: 4, defaultValue: 4, onChange: (value: number) => void value, onChangeEnd: (value: number) => void value,
  minValue: 0, maxValue: 10, step: 1, formatOptions: { style: 'decimal' }, isDisabled: false, name: 'volume', id: 'volume',
  className: 'consumer', ref: createRef<HTMLDivElement>(),
};
export const groupProps: ConnectedButtonGroupProps = {
  label: 'Period', children: null, selectionMode: 'single', selectedKeys: ['day'], defaultSelectedKeys: ['day'],
  onSelectionChange: (ids: Set<string>) => void ids, disallowEmptySelection: true, orientation: 'horizontal', isDisabled: false,
  id: 'period', className: 'consumer', ref: createRef<HTMLDivElement>(),
};
export const groupItemProps: ConnectedButtonGroupItemProps = { id: 'day', children: 'Day', isDisabled: false, className: 'consumer', ref: createRef<HTMLButtonElement>() };
export const filterChip: FilterChipProps = {
  kind: 'filter', children: 'Signs', iconStart: <span />, iconEnd: <span />, isSelected: false, defaultSelected: false,
  onChange: (on: boolean) => void on, isDisabled: false, id: 'signs', className: 'consumer', ref: createRef<HTMLButtonElement>(),
};
export const assistChip: AssistChipProps = { kind: 'assist', children: 'Share', onPress: noop, isDisabled: false, ref: createRef<HTMLButtonElement>() };
export const linkChip: LinkChipProps = { kind: 'link', children: 'Help', href: '/help', target: '_blank', rel: 'noopener', onPress: noop, ref: createRef<HTMLAnchorElement>() };
export const chips: ChipProps[] = [filterChip, assistChip, linkChip];
export const linkProps04: LinkProps = {
  href: '/a', 'aria-current': 'page', target: '_self', rel: 'next', onPress: noop, isDisabled: false, id: 'a', iconStart: <span />,
  iconEnd: <span />, className: 'consumer', children: 'A', ref: createRef<HTMLAnchorElement>(),
};
export const badgeProps: BadgeProps = { label: '3', status: 'success', icon: <span />, className: 'consumer', ref: createRef<HTMLSpanElement>() };
export const iconProps: IconProps = { glyph: <svg />, label: 'Home', className: 'consumer', ref: createRef<HTMLSpanElement>() };
export const progressProps: LinearProgressProps = {
  label: 'Lessons', value: 3, minValue: 0, maxValue: 10, isIndeterminate: false, valueText: '3 of 10', id: 'p', className: 'consumer',
  ref: createRef<HTMLDivElement>(),
};
export const cardProps: CardProps[] = [
  { variant: 'outlined', action: pressAction, children: 'Body', className: 'consumer', ref: createRef<HTMLElement>() },
  { action: linkAction },
];
export const listProps: ListProps = { label: 'Lessons', ordered: true, children: null, className: 'consumer', ref: createRef<HTMLOListElement & HTMLUListElement>() };
export const listItemProps: ListItemProps = {
  label: 'Signs', overline: 'Step 1', supporting: 'Shapes', leading: <span />, trailing: '3', action: pressAction, current: true,
  className: 'consumer', ref: createRef<HTMLLIElement>(),
};
export const disclosureProps: DisclosureProps = {
  title: 'Details', summary: '2 of 5', lead: <span />, headingLevel: 3, children: 'Body', isExpanded: false, defaultExpanded: false,
  onExpandedChange: (open: boolean) => void open, isDisabled: false, id: 'details', className: 'consumer', ref: createRef<HTMLDivElement>(),
};
export const dialogProps: DialogProps = {
  title: 'Discard?', actions: null, role: 'alertdialog', children: 'Body', isOpen: false, defaultOpen: false,
  onOpenChange: (open: boolean) => void open, isDismissable: false, isKeyboardDismissDisabled: false, className: 'consumer',
  ref: createRef<HTMLDivElement>(),
};
export const dialogTriggerProps: DialogTriggerProps = { children: null, isOpen: false, defaultOpen: false, onOpenChange: (open: boolean) => void open };
export const message: SnackbarMessage = { label: 'Saved', action: { label: 'Undo', onPress: noop }, durationMs: null };
export const snackbarHostProps: SnackbarHostProps = { children: null, closeLabel: 'Close', className: 'consumer' };
export const menuProps: MenuProps = {
  trigger: null, 'aria-label': 'More', children: null, onAction: (id: string) => void id, selectionMode: 'multiple',
  selectedKeys: ['a'], defaultSelectedKeys: ['a'], onSelectionChange: (ids: Set<string>) => void ids, disabledKeys: ['b'],
  isOpen: false, defaultOpen: false, onOpenChange: (open: boolean) => void open, className: 'consumer', ref: createRef<HTMLDivElement>(),
};
export const menuItemProps: MenuItemProps = { id: 'a', children: 'Copy', textValue: 'Copy', isDisabled: false, onAction: noop, icon: <span />, shortcut: 'Ctrl+C', className: 'consumer' };
export const menuSectionProps: MenuSectionProps = { id: 's', title: 'Edit', children: null, className: 'consumer' };
export const destinations: Destination[] = [{ id: 'home', label: 'Home', icon: <span />, href: '/' }];
export const navigationProps: NavigationProps = {
  label: 'Main', items: destinations, current: 'home', onNavigate: (id: string) => void id, className: 'consumer', ref: createRef<HTMLElement>(),
};
export const gridProps: GridProps = { children: null, className: 'consumer', ref: createRef<HTMLDivElement>() };
export const gridItemProps: GridItemProps = { span: 6, children: null, className: 'consumer', ref: createRef<HTMLDivElement>() };
export const pageSectionProps: PageSectionProps = {
  title: 'Signs', label: 'Step 1', id: 'signs', headingLevel: 2, children: null, className: 'consumer', ref: createRef<HTMLElement>(),
};

function SnackbarUser() {
  const snackbar = useSnackbar();
  return <Button onPress={() => snackbar.show(message)}>Save</Button>;
}

export function Consumer04() {
  return (
    <SnackbarHost>
      <SnackbarUser />
      <Core.Button>From core</Core.Button>
      <TextArea {...textAreaProps} />
      <TextArea aria-labelledby="row-label" />
      <TextArea aria-label="Notes" />
      <Select {...selectProps}>
        <Select.Item {...selectItemProps} />
      </Select>
      <Checkbox {...checkboxProps} />
      <RadioGroup {...radioGroupProps}>
        <RadioGroup.Item {...radioItemProps} />
      </RadioGroup>
      <Switch {...switchProps} />
      <Slider {...sliderProps} />
      <ConnectedButtonGroup {...groupProps}>
        <ConnectedButtonGroup.Item {...groupItemProps} />
      </ConnectedButtonGroup>
      {chips.map((props, index) => (
        <Chip key={index} {...props} />
      ))}
      <Link {...linkProps04} />
      <Badge {...badgeProps} />
      <Icon {...iconProps} />
      <LinearProgress {...progressProps} />
      {cardProps.map((props, index) => (
        <Card key={index} {...props} />
      ))}
      <List {...listProps}>
        <ListItem {...listItemProps} />
      </List>
      <Disclosure {...disclosureProps} />
      <Dialog.Trigger {...dialogTriggerProps}>
        <Button>Open</Button>
        <Dialog {...dialogProps} />
      </Dialog.Trigger>
      <Menu {...menuProps}>
        <Menu.Section {...menuSectionProps}>
          <Menu.Item {...menuItemProps} />
        </Menu.Section>
      </Menu>
      <NavigationBar {...navigationProps} />
      <NavigationRail {...navigationProps} />
      <Grid {...gridProps}>
        <Grid.Item {...gridItemProps} />
      </Grid>
      <PageSection {...pageSectionProps} />
    </SnackbarHost>
  );
}

// ---- Added in 0.5.0 ----
import {
  Avatar,
  BottomAppBar,
  Callout,
  CircularProgress,
  Divider,
  SearchField,
  Tooltip,
  TopAppBar,
  type AvatarProps,
  type BottomAppBarProps,
  type CalloutProps,
  type CalloutStatus,
  type CircularProgressProps,
  type DividerProps,
  type SearchFieldProps,
  type TooltipPlacement,
  type TooltipProps,
  type TopAppBarProps,
} from '../src/index.ts';

export const dividerProps: DividerProps = { orientation: 'vertical', inset: true, className: 'consumer', ref: createRef<HTMLElement>() };
export const calloutStatuses: CalloutStatus[] = ['neutral', 'success', 'warning', 'error'];
export const calloutProps: CalloutProps = {
  status: 'error', title: 'Not saved', icon: <span />, children: 'Try again', action: <span />, announce: 'assertive', className: 'consumer', ref: createRef<HTMLDivElement>(),
};
export const avatarProps: AvatarProps = { initials: 'AB', src: '/a.png', label: 'Account', className: 'consumer', ref: createRef<HTMLSpanElement>() };
export const circularProgressProps: CircularProgressProps = {
  value: 3, minValue: 0, maxValue: 8, isIndeterminate: false, id: 'upload', label: 'Upload', valueText: '3 of 8', className: 'consumer', ref: createRef<HTMLDivElement>(),
};
export const tooltipPlacements: TooltipPlacement[] = ['top', 'bottom', 'start', 'end'];
export const tooltipProps: Omit<TooltipProps, 'children'> = { label: 'Adds an item', placement: 'bottom', delay: 500, className: 'consumer' };
export const searchFieldProps: SearchFieldProps = {
  label: 'Search', placeholder: 'Search items', icon: <span />, clearIcon: <span />, clearLabel: 'Clear', className: 'consumer', ref: createRef<HTMLDivElement>(),
  value: '', onChange: (value: string) => void value, onSubmit: (value: string) => void value, onClear: () => {}, isDisabled: false,
};
export const topAppBarProps: TopAppBarProps = {
  title: 'Library', headingLevel: 2, leading: <span />, actions: <span />, className: 'consumer', ref: createRef<HTMLElement>(),
};
export const bottomAppBarProps: BottomAppBarProps = { label: 'Actions', children: <span />, primary: <span />, className: 'consumer', ref: createRef<HTMLDivElement>() };

export function Consumer05() {
  return (
    <>
      <Divider {...dividerProps} />
      <Callout {...calloutProps} />
      <Avatar {...avatarProps} />
      <CircularProgress {...circularProgressProps} />
      <Tooltip {...tooltipProps}>
        <Button>Add</Button>
      </Tooltip>
      <SearchField {...searchFieldProps} />
      <TopAppBar {...topAppBarProps} />
      <BottomAppBar {...bottomAppBarProps} />
    </>
  );
}

// ---- Added in 1.0.0 ----
import {
  Chip as Chip100,
  NavigationRail as Rail100,
  Select as Select100,
  TextArea as TextArea100,
  TextField as TextField100,
  type ButtonSize,
  type ChipStatus,
  type NavigationRailProps,
  type StatusChipProps,
  type SelectListProps,
  type SelectNativeProps,
  type SelectOptionProps,
} from '../src/index.ts';

export const buttonSizes: ButtonSize[] = ['default', 'large'];
export const largeActionProps: ButtonActionProps = { size: 'large', children: 'Book', onPress: noop };
export const largeLinkProps: ButtonLinkProps = { size: 'large', href: '/book', children: 'Book' };

export const navigationRailProps: NavigationRailProps = { ...navigationProps, header: <span /> };

export const selectListProps: SelectListProps = { ...selectProps, native: false };
export const selectNativeProps: SelectNativeProps = {
  native: true, label: 'Language', children: null, value: 'ts', defaultValue: 'ts', onChange: (value: string) => void value,
  description: 'Used for highlighting', error: 'Choose one', isDisabled: false, isRequired: true, isInvalid: false, name: 'language',
  id: 'language', requiredLabel: 'required', className: 'consumer', ref: createRef<HTMLDivElement>(),
};
export const selectOptionProps: SelectOptionProps = { value: 'ts', children: 'TypeScript', isDisabled: false };

export const chipStatuses: ChipStatus[] = ['neutral', 'success', 'warning', 'error'];
export const statusChipProps: StatusChipProps = {
  kind: 'status', status: 'success', icon: <span />, children: 'Available', className: 'consumer', id: 'availability', ref: createRef<HTMLSpanElement>(),
};

export function Consumer100() {
  return (
    <>
      <Button {...largeActionProps} />
      <Button {...largeLinkProps} />
      <Button size="default">Save</Button>
      <Rail100 {...navigationRailProps} />
      <Chip100 {...statusChipProps} />
      <Chip100 kind="status">Draft</Chip100>
      <Select100 {...selectListProps} />
      <Select100 {...selectNativeProps}>
        <Select100.Option {...selectOptionProps} />
      </Select100>
      <Select100 native aria-label="Language">
        <Select100.Option value="py">Python</Select100.Option>
      </Select100>
      <Select100 native aria-labelledby="row-label">
        <Select100.Option value="ts">TypeScript</Select100.Option>
      </Select100>
      <TextField100 label="Code" autoCapitalize="characters" autoCorrect="off" spellCheck={false} />
      <TextField100 label="Phone" prefix="+1" />
      <TextField100 label="Password" trailing={<IconButton icon={<span />} label="Show" aria-pressed={false} />} />
      <TextArea100 label="Note" autoCapitalize="sentences" autoCorrect="on" spellCheck />
    </>
  );
}

import { iconNames, iconPath, iconViewBox, type IconName } from '../src/icons.ts';

export const iconName: IconName = 'verified';
export const iconPaths: string[] = iconNames.map((name: IconName) => iconPath(name));
export const iconBox: string = iconViewBox;

// ---- Added in 1.2.0: Sheet, Fab, LargeTopAppBar ----
import {
  Fab,
  LargeTopAppBar,
  Sheet,
  type FabProps,
  type LargeTopAppBarProps,
  type SheetProps,
  type SheetTriggerProps,
} from '../src/index.ts';

export const sheetProps: SheetProps = {
  title: 'Edit', closeAction: <span />, actions: null, children: 'Body', isOpen: false, defaultOpen: false,
  onOpenChange: (open: boolean) => void open, isDismissable: false, isKeyboardDismissDisabled: false, className: 'consumer',
  ref: createRef<HTMLDivElement>(),
};
export const sheetTriggerProps: SheetTriggerProps = { children: null, isOpen: false, defaultOpen: false, onOpenChange: (open: boolean) => void open };
export const fabProps: FabProps = { icon: <span />, children: 'New', onPress: noop, isDisabled: false, className: 'consumer', ref: createRef<HTMLButtonElement>() };
export const largeTopAppBarProps: LargeTopAppBarProps = {
  title: 'Library', headingLevel: 2, leading: <span />, actions: <span />, className: 'consumer', ref: createRef<HTMLElement>(),
};

export function Consumer120Overlay() {
  return (
    <>
      <Sheet.Trigger {...sheetTriggerProps}>
        <Button>Edit</Button>
        <Sheet {...sheetProps} />
      </Sheet.Trigger>
      <Sheet title="Minimal" />
      <Fab {...fabProps} />
      <Fab icon={<span />}>Minimal</Fab>
      <LargeTopAppBar {...largeTopAppBarProps} />
      <LargeTopAppBar title="Minimal" />
    </>
  );
}

import {
  ColorSwatches as ColorSwatches120,
  ComboBox as ComboBox120,
  TabLinks as TabLinks120,
  Tabs as Tabs120,
  type ColorSwatchesProps,
  type ComboBoxItemProps,
  type ComboBoxProps,
  type ComboBoxSectionProps,
  type Swatch,
  type TabLink,
  type TabLinksProps,
  type TabListProps,
  type TabPanelProps,
  type TabProps,
  type TabsProps,
  type TabsVariant,
} from '../src/index.ts';

export const tabsVariants: TabsVariant[] = ['primary', 'secondary'];
export const tabsProps: TabsProps = {
  variant: 'secondary', selectedKey: 'a', defaultSelectedKey: 'a', onSelectionChange: (id: string) => void id, disabledKeys: ['b'],
  isDisabled: false, children: null, className: 'consumer', ref: createRef<HTMLDivElement>(),
};
export const tabListProps: TabListProps = { 'aria-label': 'Sections', 'aria-labelledby': 'heading', children: null, className: 'consumer' };
export const tabProps: TabProps = { id: 'a', children: 'First', count: 3, isDisabled: false, className: 'consumer' };
export const tabPanelProps: TabPanelProps = { id: 'a', children: 'Panel', className: 'consumer' };
export const tabLink: TabLink = { id: 'waiting', label: 'Waiting', href: '/waiting', count: 3 };
export const tabLinksProps: TabLinksProps = {
  label: 'Queue', variant: 'primary', items: [tabLink], current: 'waiting', onNavigate: (id: string) => void id, className: 'consumer',
  ref: createRef<HTMLElement>(),
};

export const comboBoxProps: ComboBoxProps = {
  label: 'Place', children: null, description: 'Type to search', error: 'Choose one', placeholder: 'Search', inputValue: '', defaultInputValue: '',
  onInputChange: (value: string) => void value, selectedKey: null, defaultSelectedKey: 'a', onSelectionChange: (id: string | null) => void id,
  allowsCustomValue: true, filter: 'none', isLoading: false, loadingText: 'Loading', emptyText: 'None', disabledKeys: ['b'], isDisabled: false,
  isReadOnly: false, isRequired: true, isInvalid: false, name: 'place', id: 'place', autoFocus: false, requiredLabel: 'required',
  openLabel: 'Show suggestions', autoCapitalize: 'words', autoCorrect: 'off', spellCheck: false, className: 'consumer', ref: createRef<HTMLDivElement>(),
};
export const comboBoxItemProps: ComboBoxItemProps = { id: 'a', children: 'A', textValue: 'A', isDisabled: false, className: 'consumer' };
export const comboBoxSectionProps: ComboBoxSectionProps = { id: 's', title: 'Saved', 'aria-label': 'Saved', children: null, className: 'consumer' };

export const swatch: Swatch = { id: 'tone-1', label: 'Blue', color: 'var(--tone-1)', onColor: 'var(--on-tone-1)' };
export const colorSwatchesProps: ColorSwatchesProps = {
  label: 'Colour', swatches: [swatch], value: 'tone-1', defaultValue: 'tone-1', onChange: (id: string) => void id, isDisabled: false,
  className: 'consumer', ref: createRef<HTMLDivElement>(),
};
import {
  Calendar as Calendar120,
  DateField as DateField120,
  DatePicker as DatePicker120,
  DateRangePicker as DateRangePicker120,
  MonthGrid as MonthGrid120,
  RangeCalendar as RangeCalendar120,
  TimeField as TimeField120,
  type CalendarBand,
  type CalendarFirstDay,
  type CalendarNaming,
  type CalendarProps,
  type DateFieldBaseProps,
  type DateFieldProps,
  type DatePickerProps,
  type DateRangePickerProps,
  type DayRange,
  type MonthGridProps,
  type RangeCalendarProps,
  type TimeFieldProps,
} from '../src/index.ts';

export const calendarFirstDays: CalendarFirstDay[] = ['sun', 'mon', 'tue', 'wed', 'thu', 'fri', 'sat'];
export const calendarBand: CalendarBand = { from: '2026-10-26', to: '2026-10-30', strong: true };
export const calendarNaming: CalendarNaming = { 'aria-labelledby': 'days-title' };
export const dayRange: DayRange = { start: '2026-11-02', end: '2026-11-04' };
const reason = (day: string) => (day === '2026-10-14' ? 'Closed' : null);

export const calendarProps: CalendarProps = {
  'aria-label': 'Days', 'aria-labelledby': 'days-title', value: ['2026-10-24'], onPick: (day: string) => void day, bands: [calendarBand],
  minValue: '2026-10-01', maxValue: '2027-10-01', today: '2026-10-13', unavailableReason: reason, describeDay: (day: string) => day,
  firstDayOfWeek: 'mon', isDisabled: false, isReadOnly: false, previousLabel: 'Previous month', nextLabel: 'Next month',
  className: 'consumer', ref: createRef<HTMLDivElement>(),
};
export const rangeCalendarProps: RangeCalendarProps = {
  'aria-label': 'Stay', value: dayRange, defaultValue: null, onChange: (range: DayRange) => void range, minValue: '2026-10-01', maxValue: '2027-10-01',
  today: '2026-10-13', unavailableReason: reason, describeDay: () => null, firstDayOfWeek: 'sun', isDisabled: false, isReadOnly: false,
  previousLabel: 'Earlier', nextLabel: 'Later', className: 'consumer', ref: createRef<HTMLDivElement>(),
};
export const monthGridProps: MonthGridProps = {
  'aria-label': 'Schedule', month: '2026-11', defaultMonth: '2026-11', onMonthChange: (month: string) => void month, selected: '2026-11-25',
  defaultSelected: null, onSelect: (day: string) => void day, renderDay: (day: string) => <span>{day}</span>, describeDay: () => '2 items',
  preview: () => <span />, today: '2026-11-25', firstDayOfWeek: 'sun', minValue: '2026-01-01', maxValue: '2027-12-31', isDisabled: false,
  previousLabel: 'Previous month', nextLabel: 'Next month', className: 'consumer', ref: createRef<HTMLDivElement>(),
};
export const dateFieldBaseProps: DateFieldBaseProps = {
  label: 'Start', description: 'Help', error: 'Wrong', isDisabled: false, isReadOnly: false, isRequired: true, isInvalid: false, autoFocus: false,
  name: 'start', id: 'start', requiredLabel: 'required', className: 'consumer', ref: createRef<HTMLDivElement>(),
};
export const dateFieldProps: DateFieldProps = {
  ...dateFieldBaseProps, value: '2026-11-25', defaultValue: null, onChange: (day: string | null) => void day, minValue: '2026-01-01', maxValue: '2027-12-31',
};
export const timeFieldProps: TimeFieldProps = {
  ...dateFieldBaseProps, value: '19:00', defaultValue: null, onChange: (time: string | null) => void time, hourCycle: 12, minuteStep: 15,
};
export const datePickerProps: DatePickerProps = {
  ...dateFieldProps, unavailableReason: reason, today: '2026-11-20', firstDayOfWeek: 'mon', isOpen: false, defaultOpen: false,
  onOpenChange: (open: boolean) => void open, icon: <span />, calendarLabel: 'Show calendar', previousLabel: 'Previous month', nextLabel: 'Next month',
};
export const dateRangePickerProps: DateRangePickerProps = {
  label: 'Stay', value: dayRange, defaultValue: null, onChange: (range: DayRange | null) => void range, startName: 'from', endName: 'to',
  minValue: '2026-01-01', maxValue: '2027-12-31', unavailableReason: reason, today: '2026-11-20', firstDayOfWeek: 'sun', isOpen: false,
  defaultOpen: false, onOpenChange: (open: boolean) => void open, icon: <span />, calendarLabel: 'Show calendar', previousLabel: 'Earlier',
  nextLabel: 'Later', description: 'Both days inclusive', error: 'Wrong', isDisabled: false, isReadOnly: false, isRequired: false, isInvalid: false,
  autoFocus: false, id: 'stay', requiredLabel: 'required', className: 'consumer', ref: createRef<HTMLDivElement>(),
};

export function Consumer120() {
  return (
    <>
      <Tabs120 {...tabsProps}>
        <Tabs120.List {...tabListProps}>
          <Tabs120.Tab {...tabProps} />
        </Tabs120.List>
        <Tabs120.Panel {...tabPanelProps} />
      </Tabs120>
      <TabLinks120 {...tabLinksProps} />
      <TabLinks120 label="Queue" items={[tabLink]} current="waiting" />
      <ComboBox120 {...comboBoxProps}>
        <ComboBox120.Section {...comboBoxSectionProps}>
          <ComboBox120.Item {...comboBoxItemProps} />
        </ComboBox120.Section>
      </ComboBox120>
      <ComboBox120 aria-label="Place">
        <ComboBox120.Item id="a">A</ComboBox120.Item>
      </ComboBox120>
      <ColorSwatches120 {...colorSwatchesProps} />
      <ColorSwatches120 aria-labelledby="row" swatches={[swatch]} />
      <Calendar120 {...calendarProps} />
      <Calendar120 aria-labelledby="days-title" />
      <RangeCalendar120 {...rangeCalendarProps} />
      <MonthGrid120 {...monthGridProps} />
      <DateField120 {...dateFieldProps} />
      <DateField120 aria-label="Start date" />
      <TimeField120 {...timeFieldProps} />
      <TimeField120 aria-labelledby="time-label" />
      <DatePicker120 {...datePickerProps} />
      <DateRangePicker120 {...dateRangePickerProps} />
    </>
  );
}

// ---- Added in 2.0.0 and 2.1.0: DestinationBadge, Banner, CodeBlock, DataTable, FileDrop ----
import {
  Banner,
  CodeBlock,
  DataTable,
  FileDrop,
  NavigationBar as NavigationBar210,
  copiedDuration,
  type BannerProps,
  type CodeBlockProps,
  type DataTableAlign,
  type DataTableColumn,
  type DataTablePagination,
  type DataTableProps,
  type DataTableRange,
  type DataTableSort,
  type DestinationBadge,
  type FileDropProps,
  type FileDropRejection,
  type FileDropRejectionReason,
} from '../src/index.ts';

export const destinationBadge: DestinationBadge = { count: 4, label: '4 unread' };
export const bannerProps: BannerProps = {
  status: 'warning', title: 'Pending', icon: <span />, children: 'Body', action: <span />, closeAction: <span />, announce: 'polite',
  className: 'consumer', ref: createRef<HTMLDivElement>(),
};
export const codeBlockProps: CodeBlockProps = {
  code: 'echo hi', label: 'Command', language: 'shell', wrap: false, highlightLines: [1], copyLabel: 'Copy', copiedLabel: 'Copied',
  className: 'consumer', ref: createRef<HTMLDivElement>(),
};
export const copiedMs: number = copiedDuration;
type Record210 = { id: string; name: string; amount: number };
export const dataTableAlign: DataTableAlign = 'end';
export const dataTableSort: DataTableSort = { column: 'name', direction: 'ascending' };
export const dataTableColumn: DataTableColumn<Record210> = {
  key: 'amount', header: 'Amount', align: 'end', numeric: true, truncate: false, sortable: true, render: (row: Record210) => row.amount,
};
export const dataTableRange = (range: DataTableRange) => `${range.start}–${range.end} of ${range.total}`;
export const dataTablePagination: DataTablePagination = {
  page: 1, pageSize: 50, total: 120, onPageChange: (page: number) => void page, previousLabel: 'Previous', nextLabel: 'Next', rangeLabel: dataTableRange,
};
export const dataTableProps: DataTableProps<Record210> = {
  caption: 'Records', columns: [dataTableColumn], rows: [{ id: 'a', name: 'A', amount: 1 }], getRowId: (row: Record210) => row.id,
  rowHref: (row: Record210) => `#${row.id}`, sortDescriptor: dataTableSort, onSortChange: (sort: DataTableSort) => void sort,
  pagination: dataTablePagination, className: 'consumer', ref: createRef<HTMLDivElement>(),
};
export const fileDropReason: FileDropRejectionReason = 'size';
export const fileDropProps: FileDropProps = {
  accept: ['image/*', '.pdf'], multiple: true, maxSize: 1024, onFiles: (files: File[]) => void files,
  onReject: (rejections: FileDropRejection[]) => void rejections, label: 'Drop files', buttonLabel: 'Choose files', dropLabel: 'Drop to upload',
  children: null, className: 'consumer', ref: createRef<HTMLDivElement>(),
};

export function Consumer210() {
  return (
    <>
      <NavigationBar210 label="Main" current="a" items={[{ id: 'a', label: 'A', icon: <span />, href: '#a', badge: destinationBadge }]} />
      <Banner {...bannerProps} />
      <Banner>Minimal</Banner>
      <CodeBlock {...codeBlockProps} />
      <CodeBlock code="x" label="Minimal" />
      <DataTable {...dataTableProps} />
      <DataTable<Record210> caption="Minimal" columns={[{ key: 'name', header: 'Name' }]} rows={[]} />
      <FileDrop {...fileDropProps} />
      <FileDrop onFiles={(files: File[]) => void files} label="Drop" buttonLabel="Choose" />
    </>
  );
}

// ---- Added in 3.0.0: IconButton filled/outlined, Badge tertiary, defaultFocusedDay, onPartialChange ----
import {
  Badge as Badge300,
  DateRangePicker as DateRangePicker300,
  IconButton as IconButton300,
  RangeCalendar as RangeCalendar300,
  type BadgeStatus as BadgeStatus300,
  type DateRangePickerProps as DateRangePickerProps300,
  type IconButtonVariant as IconButtonVariant300,
  type PartialDayRange,
} from '../src/index.ts';

export const iconButtonVariants300: IconButtonVariant300[] = ['standard', 'tonal', 'filled', 'outlined'];
export const badgeStatus300: BadgeStatus300 = 'tertiary';
export const partialDayRange: PartialDayRange = { start: '2026-11-02', end: null };
export const dateRangePickerProps300: DateRangePickerProps300 = {
  label: 'Stay', defaultFocusedDay: '2027-01-15', onPartialChange: (range: PartialDayRange) => void range,
};

export function Consumer300() {
  return (
    <>
      <IconButton300 icon={<span />} label="Copy" variant="filled" />
      <IconButton300 icon={<span />} label="More" variant="outlined" />
      <Badge300 label="New" status={badgeStatus300} />
      <RangeCalendar300 aria-label="Stay" defaultFocusedDay="2027-01-15" />
      <DateRangePicker300 {...dateRangePickerProps300} />
    </>
  );
}

// ---- Added in 3.1.0: ExpandableList, ListFigure, OneTimeCodeField ----
import {
  ExpandableList,
  ExpandableListItem,
  ListFigure,
  ListItem as ListItem310,
  OneTimeCodeField,
  type ExpandableListItemProps,
  type ExpandableListProps,
  type ListFigureProps,
  type OneTimeCodeFieldProps,
} from '../src/index.ts';

export const expandableListProps: ExpandableListProps = {
  label: 'Schedule', expandedKey: 'a', defaultExpandedKey: null, onExpandedChange: (key: string | null) => void key, children: null,
  className: 'consumer', ref: createRef<HTMLDivElement>(),
};
export const expandableListItemProps: ExpandableListItemProps = {
  id: 'a', label: 'Visit', overline: 'Today', supporting: 'Two plants', leading: <span />, trailing: <span />, current: false,
  children: 'Panel', className: 'consumer', ref: createRef<HTMLLIElement>(),
};
export const listFigureProps: ListFigureProps = { children: '09:30', className: 'consumer', ref: createRef<HTMLSpanElement>() };
export const oneTimeCodeFieldProps: OneTimeCodeFieldProps = {
  label: 'Code', length: 6, value: '', defaultValue: '', onChange: (code: string) => void code, onComplete: (code: string) => void code,
  description: 'Sent by text', error: null, isRequired: true, isDisabled: false, autoFocus: false, name: 'code', requiredLabel: 'required',
  className: 'consumer', ref: createRef<HTMLDivElement>(),
};

export function Consumer310() {
  return (
    <>
      <ExpandableList {...expandableListProps}>
        <ExpandableListItem {...expandableListItemProps} leading={<ListFigure {...listFigureProps} />} />
        <ExpandableListItem id="b" label="Minimal">Panel</ExpandableListItem>
      </ExpandableList>
      <ListItem310 label="Row" leading={<ListFigure>Mon</ListFigure>} />
      <OneTimeCodeField {...oneTimeCodeFieldProps} />
      <OneTimeCodeField aria-label="Code" length={4} />
    </>
  );
}

// ---- Added in 4.0.0: tonal Card and PageSection, Card action states, Chip tags, ChoiceList, PressTarget, labelled ConnectedButtonGroup, triggerRef ----
import {
  Card as Card400,
  ChoiceList,
  ChoiceListItem,
  Chip as Chip400,
  ConnectedButtonGroup as ConnectedButtonGroup400,
  Disclosure as Disclosure400,
  ExpandableList as ExpandableList400,
  ExpandableListItem as ExpandableListItem400,
  PageSection as PageSection400,
  PressTarget,
  type CardAction,
  type ChoiceListItemProps,
  type ChoiceListProps,
  type ChoiceMark,
  type PageSectionTone,
  type PressTargetNaming,
  type PressTargetProps,
} from '../src/index.ts';

export const cardVariants400: CardVariant[] = ['filled', 'outlined', 'secondary', 'tertiary', 'inverse'];
export const chipStatuses400: ChipStatus[] = ['neutral', 'success', 'warning', 'error', 'primary', 'tertiary'];
export const pageSectionTones400: PageSectionTone[] = ['secondary', 'tertiary'];
export const cardSelectAction: CardAction = { label: 'Choose', onPress: () => {}, isSelected: true, isDisabled: false };
export const cardLinkAction: CardAction = { label: 'Open', href: '/a', isDisabled: true };
export const choiceMarks: ChoiceMark[] = ['right', 'wrong', 'selected'];
export const choiceListProps: ChoiceListProps = {
  label: 'Answers', value: 'a', defaultValue: null, onChange: (id: string) => void id, isDisabled: true,
  marks: { a: 'right', b: 'wrong' }, rightLabel: 'Right answer', wrongLabel: 'Wrong answer', selectedLabel: 'Your answer',
  children: null, className: 'consumer', ref: createRef<HTMLUListElement>(),
};
export const choiceListItemProps: ChoiceListItemProps = { id: 'a', children: 'Paris', className: 'consumer', ref: createRef<HTMLLIElement>() };
export const pressTargetNaming: PressTargetNaming = { 'aria-label': 'Jump to 1:20' };
export const pressTargetProps: PressTargetProps = {
  children: 'Answer', isDisabled: false, onPress: () => {}, onHoverChange: (hovered: boolean) => void hovered,
  onFocusChange: (focused: boolean) => void focused, className: 'consumer', style: { left: 4, top: 8 }, ref: createRef<HTMLButtonElement>(),
};

export function Consumer400() {
  const triggerRef = createRef<HTMLButtonElement>();
  return (
    <>
      <Card400 variant="inverse" action={cardSelectAction}>Card</Card400>
      <Card400 variant="secondary" action={cardLinkAction}>Card</Card400>
      <Chip400 kind="status" status="tertiary">New</Chip400>
      <PageSection400 title="Story" tone="tertiary">Band</PageSection400>
      <ChoiceList {...choiceListProps}>
        <ChoiceListItem {...choiceListItemProps} />
      </ChoiceList>
      <PressTarget {...pressTargetProps} />
      <PressTarget aria-label="Marker" />
      <ConnectedButtonGroup400 label="Theme" showLabel description="Follows your device in System">
        <ConnectedButtonGroup400.Item id="light">Light</ConnectedButtonGroup400.Item>
      </ConnectedButtonGroup400>
      <Disclosure400 title="Comfort" triggerRef={triggerRef}>Body</Disclosure400>
      <ExpandableList400 label="Rows">
        <ExpandableListItem400 id="a" label="Row" triggerRef={triggerRef}>Panel</ExpandableListItem400>
      </ExpandableList400>
    </>
  );
}

// ---- Added in 5.0.0: StackedMeter, TileGrid, DataTable currentRowId, circle icon ----
import {
  DataTable as DataTable500,
  StackedMeter,
  TileGrid,
  type DataTableProps as DataTableProps500,
  type StackedMeterPattern,
  type StackedMeterProps,
  type StackedMeterSegment,
  type StackedMeterShare,
  type StackedMeterTone,
  type TileGridProps,
  type TileGridSectionProps,
  type TileGridTileProps,
} from '../src/index.ts';

export const circleIcon: IconName = 'circle';
export const stackedMeterTones: StackedMeterTone[] = ['success', 'warning', 'error', 'neutral', 'primary', 'secondary', 'tertiary'];
export const stackedMeterPatterns: StackedMeterPattern[] = ['solid', 'hatch', 'dots', 'outline'];
export const stackedMeterSegment: StackedMeterSegment = { id: 'done', label: 'done', value: 31, tone: 'success', pattern: 'solid' };
export const stackedMeterProps: StackedMeterProps = {
  label: 'Coverage', segments: [stackedMeterSegment, { id: 'pending', label: 'pending', value: 12, tone: 'warning', pattern: 'hatch' }],
  formatLine: (share: StackedMeterShare) => `${share.label}: ${share.valueText} (${share.percentText}, ${share.percent})`,
  showLine: true, className: 'consumer', ref: createRef<HTMLDivElement>(),
};
export const tileGridProps: TileGridProps = { label: 'Items', children: null, className: 'consumer', ref: createRef<HTMLDivElement>() };
export const tileGridTileProps: TileGridTileProps = {
  id: '41', label: '41: done', children: '41', icon: <span />, current: true, next: false, onPress: () => {}, href: '#41', strip: <span />, className: 'consumer',
};
export const tileGridSectionProps: TileGridSectionProps = { id: 's1', title: 'Part 1', children: null, className: 'consumer' };
export const dataTableCurrent: DataTableProps500<Record210> = { ...dataTableProps, currentRowId: 'a' };

export function Consumer500() {
  return (
    <>
      <StackedMeter {...stackedMeterProps} />
      <StackedMeter label="Minimal" segments={[stackedMeterSegment]} />
      <TileGrid label="Items">
        <TileGrid.Section title="Part 1">
          <TileGrid.Tile {...tileGridTileProps} />
        </TileGrid.Section>
        <TileGrid.Tile id="42" label="42: open">42</TileGrid.Tile>
      </TileGrid>
      <DataTable500 {...dataTableCurrent} />
    </>
  );
}

// ---- Added in 6.0.0: NativeSelect, Toolbar, external Link, ChoiceList marker and emphasis ----
import {
  ChoiceList as ChoiceList600,
  ChoiceListItem as ChoiceListItem600,
  Link as Link600,
  NativeSelect,
  Toolbar,
  type NativeSelectProps,
  type SelectOptionProps as SelectOptionProps600,
  type ToolbarOrientation,
  type ToolbarProps,
  type ToolbarSeparatorProps,
} from '../src/index.ts';

export const nativeSelectProps: NativeSelectProps = {
  label: 'Sounds', value: 'on', defaultValue: 'on', onChange: (value: string) => void value, description: 'Plays on answers', error: null,
  isDisabled: false, isRequired: true, isInvalid: false, name: 'sounds', id: 'sounds', requiredLabel: 'required', children: null,
  className: 'consumer', ref: createRef<HTMLDivElement>(),
};
export const nativeSelectOption: SelectOptionProps600 = { value: 'on', children: 'On', isDisabled: false };
export const toolbarOrientations: ToolbarOrientation[] = ['horizontal', 'vertical'];
export const toolbarProps: ToolbarProps = { label: 'Zoom', orientation: 'horizontal', id: 'zoom', children: null, className: 'consumer', ref: createRef<HTMLDivElement>() };
export const toolbarSeparatorProps: ToolbarSeparatorProps = { className: 'consumer', ref: createRef<HTMLElement>() };

export function Consumer600() {
  return (
    <>
      <NativeSelect {...nativeSelectProps}>
        <NativeSelect.Option {...nativeSelectOption} />
      </NativeSelect>
      <NativeSelect aria-label="Sounds">
        <NativeSelect.Option value="off">Off</NativeSelect.Option>
      </NativeSelect>
      <Toolbar {...toolbarProps}>
        <Toolbar.Separator {...toolbarSeparatorProps} />
      </Toolbar>
      <Link600 href="https://example.com" isExternal newTabLabel="opens in a new tab">Source</Link600>
      <ChoiceList600 label="Answers" emphasizeRight={false}>
        <ChoiceListItem600 id="a" marker="A">Stop at the line</ChoiceListItem600>
      </ChoiceList600>
    </>
  );
}

// ---- Added in 7.0.0: Rating, navigation footer, PageSection titleRef, option lang, undo icon ----
import {
  NavigationBar as NavigationBar700,
  NavigationRail as NavigationRail700,
  NativeSelect as NativeSelect700,
  PageSection as PageSection700,
  Rating,
  type Destination as Destination700,
  type RatingProps,
} from '../src/index.ts';

export const undoIcon: IconName = 'undo';
export const navigationFooter: Destination700 = { id: 'you', label: 'You', icon: <span />, href: '/you' };
export const ratingProps: RatingProps = {
  label: 'How healthy?', max: 5, value: 3, defaultValue: null, onChange: (value: number) => void value,
  icon: <span />, selectedIcon: <span />, valueText: (n: number, max: number) => `${n} of ${max}`, showValue: true,
  description: 'Tap a leaf', error: null, isInvalid: false, isDisabled: false, isReadOnly: false, isRequired: true,
  requiredLabel: 'required', name: 'health', className: 'consumer', ref: createRef<HTMLDivElement>(),
};

export function Consumer700() {
  const titleRef = createRef<HTMLHeadingElement>();
  return (
    <>
      <Rating {...ratingProps} />
      <Rating aria-label="Rating" icon={<span />} selectedIcon={<span />} />
      <NavigationRail700 label="Main" items={[]} current="you" footer={navigationFooter} />
      <NavigationBar700 label="Main" items={[]} current="you" footer={navigationFooter} />
      <PageSection700 title="Your account" titleRef={titleRef}>Body</PageSection700>
      <NativeSelect700 aria-label="Language">
        <NativeSelect700.Option value="de" lang="de">Deutsch</NativeSelect700.Option>
      </NativeSelect700>
    </>
  );
}

// ---- Added in 8.0.0: Button aria-current and aria-description, Destination description ----
import { Button as Button800, type Destination as Destination800 } from '../src/index.ts';

export const describedDestination: Destination800 = { id: 'you', label: 'You', icon: <span />, href: '/you', description: 'Your progress and settings' };

export function Consumer800() {
  return (
    <>
      <Button800 variant="text" aria-current="page" aria-description="Your progress and settings" onPress={() => {}}>You</Button800>
      <Button800 href="/you" aria-current={false} aria-description="Your page">You</Button800>
    </>
  );
}

// ---- Added in 8.1.0: TooltiplessIconButton ----
import { TooltiplessIconButton, type TooltiplessIconButtonProps } from '../src/index.ts';

export const tooltiplessIconButtonProps: TooltiplessIconButtonProps = { icon: <span />, label: 'Menu', variant: 'filled', className: 'consumer', onPress: () => {} };

export function Consumer810() {
  return (
    <>
      <TooltiplessIconButton {...tooltiplessIconButtonProps} />
      <TooltiplessIconButton icon={<span />} label="Open" href="/a" />
    </>
  );
}

// ---- Added in 8.3.0: ComboBox menuTrigger ----
import { ComboBox as ComboBox830, type ComboBoxProps as ComboBoxProps830 } from '../src/index.ts';

export const comboBoxMenuTriggers: NonNullable<ComboBoxProps830['menuTrigger']>[] = ['input', 'focus', 'manual'];

export function Consumer830ComboBox() {
  return (
    <ComboBox830 label="Company" menuTrigger="focus" allowsCustomValue filter="none">
      <ComboBox830.Item id="a">A</ComboBox830.Item>
    </ComboBox830>
  );
}

// ---- Added in 8.3.0: ChoiceTileGroup, search and globe icons ----
import { ChoiceTileGroup, type ChoiceTileGroupProps, type ChoiceTileProps } from '../src/index.ts';
import { iconPath as iconPath830, type IconName as IconName830 } from '../src/icons.ts';

export const choiceTileGroupProps: ChoiceTileGroupProps = {
  label: 'Who can see this?', value: null, defaultValue: 'a', onChange: (id: string) => void id, isDisabled: false, children: null,
  className: 'consumer', ref: createRef<HTMLDivElement>(),
};
export const choiceTileProps: ChoiceTileProps = {
  id: 'a', children: 'Everyone', icon: <span />, isDisabled: false, isBusy: false, className: 'consumer', ref: createRef<HTMLLIElement>(),
};
export const newIcons830: IconName830[] = ['search', 'globe'];
export const newIconPaths830: string[] = newIcons830.map((name) => iconPath830(name));

export function Consumer830ChoiceTiles() {
  return (
    <ChoiceTileGroup {...choiceTileGroupProps}>
      <ChoiceTileGroup.Tile {...choiceTileProps} />
      <ChoiceTileGroup.Tile id="b">Members</ChoiceTileGroup.Tile>
    </ChoiceTileGroup>
  );
}

// ---- Added in 9.2.0: ChoiceTileGroup.Tile isExpanded and controls ----
export const choiceTileReveals: ChoiceTileProps = { ...choiceTileProps, isExpanded: true, controls: 'other-answer' };

export function Consumer920ChoiceTileReveals() {
  return (
    <ChoiceTileGroup label="Who can see this?">
      <ChoiceTileGroup.Tile {...choiceTileReveals} />
      <ChoiceTileGroup.Tile id="other" isExpanded={false} controls="other-answer">Other</ChoiceTileGroup.Tile>
    </ChoiceTileGroup>
  );
}

// ---- Added in 9.5.0: expand icons, Grid as a list with medium and compact spans ----
import {
  type GridCompactSpan as GridCompactSpan950,
  type GridElement as GridElement950,
  type GridItemProps as GridItemProps950,
  type GridMediumSpan as GridMediumSpan950,
} from '../src/index.ts';

export const expandIcons950: IconName830[] = ['expand_more', 'expand_less'];
export const gridElements950: GridElement950[] = ['div', 'ul', 'ol'];
export const gridMediumSpans950: GridMediumSpan950[] = [1, 2, 3, 4, 5, 6, 7, 8];
export const gridCompactSpans950: GridCompactSpan950[] = [1, 2, 3, 4];
export const gridItemByClass950: GridItemProps950 = { ...gridItemProps, spanMedium: 4, spanCompact: 2 };

export function Consumer950ListGrid() {
  return (
    <Grid as="ul" className="consumer" ref={createRef<HTMLDivElement>()}>
      <Grid.Item {...gridItemByClass950} />
    </Grid>
  );
}

// ---- Added in 9.6.0: TextArea autoGrow and maxRows ----
import { TextArea as TextArea960, type TextAreaProps as TextAreaProps960 } from '../src/index.ts';

export const textAreaGrows960: TextAreaProps960 = { label: 'Note', rows: 2, autoGrow: true, maxRows: 6 };

export function Consumer960TextAreaGrows() {
  return <TextArea960 {...textAreaGrows960} />;
}

// ---- Added in 9.7.0: navigation and media icons ----
export const navigationIcons970: IconName830[] = ['arrow_back', 'arrow_forward', 'chevron_right', 'menu_book', 'bar_chart', 'person', 'play_arrow', 'pause'];

// ---- Added in 9.8.0: a navigation footer that opens a menu ----
import { type NavigationRailProps as NavigationRailProps980 } from '../src/index.ts';

export const accountFooter980: NavigationRailProps980 = {
  ...navigationProps,
  footer: { id: 'account', label: 'Account', icon: null, href: '#account' },
  footerMenu: (
    <Menu.Section title="Account">
      <Menu.Item id="sign-out">Sign out</Menu.Item>
    </Menu.Section>
  ),
  onFooterAction: (id: string) => void id,
};

export function Consumer980AccountFooter() {
  return (
    <>
      <NavigationRail {...accountFooter980} />
      <NavigationBar {...accountFooter980} />
    </>
  );
}

// ---- Added in 9.9.0: ConnectedButtonGroup required and error states ----
import { ConnectedButtonGroup as ConnectedButtonGroup990, type ConnectedButtonGroupProps as ConnectedButtonGroupProps990 } from '../src/index.ts';

export const requiredChoice990: Omit<ConnectedButtonGroupProps990, 'children'> = {
  label: 'Visibility',
  showLabel: true,
  isRequired: true,
  requiredLabel: 'required',
  isInvalid: true,
  error: 'Choose one.',
};

export function Consumer990RequiredChoice() {
  return (
    <ConnectedButtonGroup990 {...requiredChoice990}>
      <ConnectedButtonGroup990.Item id="me">Only me</ConnectedButtonGroup990.Item>
    </ConnectedButtonGroup990>
  );
}

// ---- Added in 9.10.0: FileDrop actionPlacement ----
import { FileDrop as FileDrop9100, type FileDropActionPlacement as FileDropActionPlacement9100 } from '../src/index.ts';

export const fileDropPlacements9100: FileDropActionPlacement9100[] = ['start', 'end'];

export function Consumer9100FileDropAtEnd() {
  return <FileDrop9100 label="Files" buttonLabel="Add" onFiles={() => undefined} actionPlacement="end" />;
}

// ---- Added in 9.11.0: DateTimePicker ----
import { DateTimePicker as DateTimePicker9110, type DateTimePickerProps as DateTimePickerProps9110, type DateTimePickerVariant as DateTimePickerVariant9110 } from '../src/index.ts';

export const dateTimeVariants9110: DateTimePickerVariant9110[] = ['field', 'display'];
export const dateTimePicker9110: DateTimePickerProps9110 = {
  label: 'When',
  value: '2026-12-06T07:00',
  onChange: (moment: string | null) => void moment,
  minValue: '2026-12-01T00:00',
  maxValue: '2027-12-01T00:00',
  hourCycle: 12,
  variant: 'display',
  placeholder: 'Choose a time',
  timeLabel: 'Time',
  description: 'Times in Los Angeles time',
};

export function Consumer9110DateTimePicker() {
  return <DateTimePicker9110 {...dateTimePicker9110} />;
}

// 9.12.0: Grid row spans, Card include and the tile corner (#117, #118, #119).
import { Card as Card9120, Grid as Grid9120, type CardInclude as CardInclude9120, type GridRowSpan as GridRowSpan9120 } from '../src/index.ts';

export const rowSpans9120: GridRowSpan9120[] = [1, 2, 3, 4, 5, 6];
export const include9120: CardInclude9120 = {
  isIncluded: false,
  onIncludedChange: (isIncluded: boolean) => void isIncluded,
  empty: 'Notes',
  addLabel: 'Add Notes',
  removeLabel: 'Remove Notes',
  isDisabled: false,
};

export function Consumer9120Tiles() {
  return (
    <Grid9120>
      <Grid9120.Item span={4} rowSpan={2} rowSpanMedium={2}>
        <Card9120 include={include9120}>Notes</Card9120>
      </Grid9120.Item>
    </Grid9120>
  );
}

// 9.13.0: MonthGrid day marks, MediaGrid and two icons (#120, #121, #122).
import { DayMarks as DayMarks9130, MediaGrid as MediaGrid9130, type DayMark as DayMark9130, type DayMarkStatus as DayMarkStatus9130, type DayMarksProps as DayMarksProps9130, type MediaGridProps as MediaGridProps9130, type MediaGridItemProps as MediaGridItemProps9130, type MediaGridSelectionMode as MediaGridSelectionMode9130 } from '../src/index.ts';
import { iconPath as iconPath9130, type IconName as IconName9130 } from '../src/icons.ts';

export const icons9130: IconName9130[] = ['delete', 'videocam'];
export const iconPaths9130 = icons9130.map((name) => iconPath9130(name));
export const dayStatuses9130: DayMarkStatus9130[] = ['neutral', 'success', 'warning', 'error'];
export const dayMark9130: DayMark9130 = { text: '9:00', icon: null, status: 'warning' };
export const dayMarks9130: DayMarksProps9130 = { items: [dayMark9130], max: 3, more: (hidden: number) => `+${hidden}`, className: 'marks' };
export const mediaModes9130: MediaGridSelectionMode9130[] = ['none', 'multiple'];
export const mediaGrid9130: Omit<MediaGridProps9130, 'children'> = {
  label: 'Library',
  selectionMode: 'multiple',
  selectedKeys: ['a'],
  onSelectionChange: (keys: string[]) => void keys,
  showOrder: true,
  onAction: (id: string) => void id,
  disabledKeys: ['b'],
};
export const mediaItem9130: MediaGridItemProps9130 = { id: 'a', label: 'a.jpg', thumb: null, name: 'a.jpg', detail: '1 MB', kind: 'video', disabledReason: 'Too large' };

export function Consumer9130() {
  return (
    <>
      <DayMarks9130 {...dayMarks9130} />
      <MediaGrid9130 {...mediaGrid9130}>
        <MediaGrid9130.Item {...mediaItem9130} />
      </MediaGrid9130>
    </>
  );
}

// 9.14.0: DateTimePicker compact display bar with an inline description (#123).
import { DateTimePicker as DateTimePicker9140, type DateTimePickerDescriptionPlacement as Placement9140, type DateTimePickerSize as Size9140 } from '../src/index.ts';

export const sizes9140: Size9140[] = ['default', 'compact'];
export const placements9140: Placement9140[] = ['below', 'inline'];

export function Consumer9140CompactBar() {
  return <DateTimePicker9140 variant="display" aria-label="Post time" size="compact" descriptionPlacement="inline" description="Best time" defaultValue="2026-12-06T07:00" />;
}

// 9.16.0: MonthGrid header, Sheet full and pinned, FileDrop inline, MediaGrid status (#128, #130, #132, #133).
import { FileDrop as FileDrop9160, MediaGrid as MediaGrid9160, MonthGrid as MonthGrid9160, Sheet as Sheet9160, type FileDropButtonVariant as FileDropButtonVariant9160, type FileDropLayout as FileDropLayout9160, type MonthGridHeader as MonthGridHeader9160, type SheetSize as SheetSize9160 } from '../src/index.ts';

export const headers9160: MonthGridHeader9160[] = ['default', 'none'];
export const sheetSizes9160: SheetSize9160[] = ['default', 'full'];
export const fileDropLayouts9160: FileDropLayout9160[] = ['stack', 'inline'];
export const fileDropButtons9160: FileDropButtonVariant9160[] = ['tonal', 'filled'];

export function Consumer9160() {
  return (
    <>
      <MonthGrid9160 aria-label="Plan" header="none" />
      <Sheet9160 title="Pick" size="full" pinned="Search" />
      <FileDrop9160 label="Upload media" buttonLabel="Upload" onFiles={() => {}} layout="inline" buttonVariant="filled" />
      <MediaGrid9160 label="Library">
        <MediaGrid9160.Item id="a" label="a.jpg" thumb={null} status="In this post" />
      </MediaGrid9160>
    </>
  );
}

// 9.17.0: ConnectedButtonGroup equal segments and named items (#136).
import { ConnectedButtonGroup as ConnectedButtonGroup9170, type ConnectedButtonGroupSegmentWidth as ConnectedButtonGroupSegmentWidth9170 } from '../src/index.ts';

export const segmentWidths9170: ConnectedButtonGroupSegmentWidth9170[] = ['content', 'equal'];

export function Consumer9170() {
  return (
    <ConnectedButtonGroup9170 label="Days" selectionMode="multiple" segmentWidth="equal">
      <ConnectedButtonGroup9170.Item id="mon" aria-label="Monday">
        M
      </ConnectedButtonGroup9170.Item>
    </ConnectedButtonGroup9170>
  );
}

// 9.18.0: DayMarks draft status (#139).
import { DayMarks as DayMarks9180, type DayMarkStatus as DayMarkStatus9180 } from '../src/index.ts';

export const dayMarkDraft9180: DayMarkStatus9180 = 'draft';

export function Consumer9180() {
  return <DayMarks9180 items={[{ text: '9:00', status: 'draft' }]} />;
}

// 9.19.0: Checkbox description (#141).
import { Checkbox as Checkbox9190 } from '../src/index.ts';

export function Consumer9190() {
  return <Checkbox9190 description="Scheduled posts go out at their time.">Post automatically</Checkbox9190>;
}

// 9.20.0: DataTable stacked layout, Steps, DayMarks repeats and projected, Chip projected (#142 to #145).
import {
  Chip as Chip9200,
  DataTable as DataTable9200,
  DayMarks as DayMarks9200,
  Steps as Steps9200,
  type ChipStatus as ChipStatus9200,
  type DataTableLayout as DataTableLayout9200,
  type DataTableSortLabels as DataTableSortLabels9200,
  type DataTableStackedRole as DataTableStackedRole9200,
  type StepItem as StepItem9200,
  type StepState as StepState9200,
  type StepStateLabels as StepStateLabels9200,
  type StepsProps as StepsProps9200,
} from '../src/index.ts';
import type { IconName as IconName9200 } from '../src/icons.ts';

export const layouts9200: DataTableLayout9200[] = ['table', 'stacked', 'auto'];
export const roles9200: DataTableStackedRole9200[] = ['title', 'line', 'figure', 'hidden'];
export const sortLabels9200: DataTableSortLabels9200 = { ascending: 'up', descending: 'down' };
export const stepStates9200: StepState9200[] = ['done', 'current', 'upcoming'];
export const stepLabels9200: StepStateLabels9200 = { done: 'done', current: 'next', upcoming: 'later' };
export const steps9200: StepItem9200[] = [{ id: 'a', label: 'After 1 hour', state: 'done', detail: 'Mon' }];
export const stepsProps9200: Pick<StepsProps9200, 'label'> = { label: 'Reminders' };
export const chipProjected9200: ChipStatus9200 = 'projected';
export const icons9200: IconName9200[] = ['repeat', 'monitoring'];

export function Consumer9200() {
  return (
    <>
      <DataTable9200
        caption="Rows"
        columns={[{ key: 'n', header: 'N', numeric: true, stackedRole: 'figure' }]}
        rows={[{ n: 1 }]}
        layout="auto"
        sortLabels={sortLabels9200}
      />
      <Steps9200 label="Reminders" items={steps9200} stateLabels={stepLabels9200} />
      <DayMarks9200 items={[{ text: '9:00', repeats: true }, { text: '10:00', projected: true }]} />
      <Chip9200 kind="status" status="projected">
        Next
      </Chip9200>
    </>
  );
}

// 9.21.0: CheckboxGroup (#146).
import { Checkbox as Checkbox9210, CheckboxGroup as CheckboxGroup9210, type CheckboxGroupProps as CheckboxGroupProps9210 } from '../src/index.ts';

export const checkboxGroupLabel9210: CheckboxGroupProps9210['label'] = 'Post to';

export function Consumer9210() {
  return (
    <CheckboxGroup9210 label="Post to" description="Choose accounts." defaultValue={['a']} onChange={() => {}} orientation="vertical">
      <Checkbox9210 value="a" description="Posts as the studio.">
        Studio
      </Checkbox9210>
    </CheckboxGroup9210>
  );
}

// 9.22.0: TopAppBar titleWrap, Timeline, ChipGroup, six icons (#110, #147 to #149).
import {
  Chip as Chip9220,
  ChipGroup as ChipGroup9220,
  Timeline as Timeline9220,
  TopAppBar as TopAppBar9220,
  type ChipGroupProps as ChipGroupProps9220,
  type TimelineMarker as TimelineMarker9220,
  type TimelineMarkerLabels as TimelineMarkerLabels9220,
  type TimelineNodeProps as TimelineNodeProps9220,
  type TimelineProps as TimelineProps9220,
} from '../src/index.ts';
import type { IconName as IconName9220 } from '../src/icons.ts';

export const markers9220: TimelineMarker9220[] = ['filled', 'ring', 'error', 'end'];
export const markerLabels9220: TimelineMarkerLabels9220 = { filled: 'done', ring: 'upcoming', error: 'needs attention', end: 'end' };
export const timelineLabel9220: TimelineProps9220['label'] = 'Follow-ups';
export const node9220: Pick<TimelineNodeProps9220, 'marker' | 'markerLabel'> = { marker: 'ring', markerLabel: 'next' };
export const chipGroup9220: Pick<ChipGroupProps9220, 'maxVisible' | 'foldFrom' | 'lessLabel'> = { maxVisible: 4, foldFrom: 6, lessLabel: 'Show fewer' };
export const icons9220: IconName9220[] = ['schedule', 'edit_note', 'call_split', 'block', 'arrow_downward', 'add'];

export function Consumer9220() {
  return (
    <>
      <TopAppBar9220 title="Posts" titleWrap />
      <Timeline9220 label="Follow-ups" markerLabels={markerLabels9220}>
        <Timeline9220.Node marker="filled" time="9:00" connector="Wait 1 day">
          First
        </Timeline9220.Node>
      </Timeline9220>
      <ChipGroup9220 label="Accounts" maxVisible={4} foldFrom={6} moreLabel={(n) => `+${n} more`} lessLabel="Show fewer">
        <Chip9220 kind="status">Studio</Chip9220>
      </ChipGroup9220>
    </>
  );
}

// 9.23.0: TabLinks as primary navigation, TopAppBar label title (#152).
import { TabLinks as TabLinks9230, TopAppBar as TopAppBar9230, type TabLink as TabLink9230, type TabLinkBadge as TabLinkBadge9230 } from '../src/index.ts';

export const badge9230: TabLinkBadge9230 = { label: '2 need you', count: 2, status: 'error' };
export const links9230: TabLink9230[] = [{ id: 'week', label: 'Week', href: '#week', badge: badge9230 }];

export function Consumer9230() {
  return (
    <>
      <TopAppBar9230 title="Week" titleAs="label" hideTitleBelow="24rem" />
      <TabLinks9230 label="Main" items={links9230} current="week" keepCurrentInView overflowHint="auto" />
    </>
  );
}

// 9.24.0: EventCalendar and Agenda (#150, #151).
import {
  Agenda as Agenda9240,
  EventCalendar as EventCalendar9240,
  type AgendaProps as AgendaProps9240,
  type EventCalendarProps as EventCalendarProps9240,
  type EventEntry as EventEntry9240,
  type EventStatus as EventStatus9240,
} from '../src/index.ts';

export const statuses9240: EventStatus9240[] = ['scheduled', 'in-progress', 'done', 'attention', 'draft', 'projected'];
export const entries9240: EventEntry9240[] = [{ id: 'a', day: '2026-12-09', time: '9:00 AM', minutes: 540, title: 'Post', marks: [], status: 'scheduled', statusLabel: 'Scheduled', href: '#a' }];
export const calendarView9240: EventCalendarProps9240['view'] = 'month';
export const runs9240: AgendaProps9240['emptyRuns'] = 'collapse';

export function Consumer9240() {
  return (
    <>
      <EventCalendar9240
        view="week"
        anchor="2026-12-09"
        onAnchorChange={() => undefined}
        entries={entries9240}
        today="2026-12-09"
        selected={null}
        onSelect={() => undefined}
        onOpenDay={() => undefined}
        onOpenEntry={() => undefined}
        firstDayOfWeek="mon"
        weekLayout="auto"
        maxPerDay={6}
        maxMarks={4}
        viewAll={(total) => `View all ${total}`}
        more={(hidden) => `+${hidden} more`}
        summarize={(_day, list) => `${list.length} posts`}
        emptyDayLabel="Nothing planned"
        todayLabel="Today"
        meter={{ max: 10 }}
        isLoading={false}
        label="Week"
      />
      <Agenda9240
        entries={entries9240}
        today="2026-12-09"
        nowMinutes={600}
        nowLabel={() => 'Now'}
        hasEarlier
        onLoadEarlier={() => undefined}
        emptyRuns="collapse"
        emptyRunLabel={(from, to) => `${from} to ${to}`}
        summarize={(_day, list) => `${list.length} posts`}
        dayLabel={(day) => day}
        todayLabel="Today"
        earlierLabel="Load earlier"
        laterLabel="Load later"
        jumpToTodayLabel="Jump to today"
        loadedLabel={(days, end) => `Loaded ${days} ${end} days`}
        label="Agenda"
      />
    </>
  );
}

// 9.25.0: FileButton, Agenda autoLoad and coveredDays, EventEntry.repeats (#154-#156).
import { Agenda as Agenda9250, FileButton as FileButton9250, type EventEntry as EventEntry9250, type FileButtonProps as FileButtonProps9250 } from '../src/index.ts';

export const repeating9250: EventEntry9250 = { id: 'r', day: '2026-12-14', time: '9:00 AM', minutes: 540, title: 'Weekly', marks: [], status: 'scheduled', statusLabel: 'Scheduled', repeats: 'Repeats' };
export const fileVariant9250: FileButtonProps9250['variant'] = 'filled';

export function Consumer9250() {
  return (
    <>
      <FileButton9250 accept={['image/*']} multiple maxSize={1000} onFiles={() => undefined} onReject={() => undefined} variant="filled" isDisabled={false} className="x">
        Upload
      </FileButton9250>
      <Agenda9250
        entries={[repeating9250]}
        today="2026-12-09"
        hasLater
        onLoadLater={() => undefined}
        autoLoad={{ earlier: true, later: false }}
        emptyRuns="collapse"
        emptyRunLabel={(from, to) => `${from} to ${to}`}
        coveredDays={(day) => day < '2026-12-20'}
        summarize={(_day, list) => `${list.length}`}
        dayLabel={(day) => day}
        todayLabel="Today"
        earlierLabel="Earlier"
        laterLabel="Later"
        jumpToTodayLabel="Today"
        label="Agenda"
      />
    </>
  );
}

// 9.27.0: emptyDayLabelFor, the empty word per day (#163).
import type { EventCalendarProps as EventCalendarProps9270 } from '../src/index.ts';

export const emptyDayLabelFor9270: EventCalendarProps9270['emptyDayLabelFor'] = (day) => (day < '2026-12-10' ? 'Nothing planned' : '');

// 10.1.0: LineChart, BarChart and HeatGrid (#166).
import {
  BarChart as BarChart10100,
  HeatGrid as HeatGrid10100,
  LineChart as LineChart10100,
  type ChartPoint as ChartPoint10100,
  type ChartProps as ChartProps10100,
  type ChartSeries as ChartSeries10100,
  type HeatGridCell as HeatGridCell10100,
  type HeatGridProps as HeatGridProps10100,
} from '../src/index.ts';

const point10100: ChartPoint10100 = { x: 1, y: null };
const series10100: ChartSeries10100[] = [{ label: 'A', points: [point10100, { x: new Date(0), y: 3 }] }];
const chart10100: ChartProps10100 = {
  label: 'Chart',
  series: series10100,
  formatX: (x) => String(x),
  formatY: (y) => String(y),
  xLabel: 'Day',
  yLabel: 'Count',
  emptyLabel: 'None',
  tableLabel: 'Table',
  chartLabel: 'Chart',
  missingLabel: 'None',
  className: 'x',
};
const cell10100: HeatGridCell10100 = { value: null, label: '–', marked: true };
const heat10100: HeatGridProps10100 = { label: 'Heat', rows: ['a'], columns: ['b'], cells: [[cell10100]], formatValue: (value) => String(value), legendLabel: 'Value', missingLabel: 'No data', emptyRunLabel: (from, to) => `${from}–${to}`, className: 'x' };

export function Charts10100() {
  return (
    <>
      <LineChart10100 {...chart10100} />
      <BarChart10100 {...chart10100} />
      <HeatGrid10100 {...heat10100} />
    </>
  );
}

// 10.2.0: DataTable spanCell (#167).
import { DataTable as DataTable10200, type DataTableSpan as DataTableSpan10200 } from '../src/index.ts';

const span10200: DataTableSpan10200 = { from: 'b', to: 'c', content: 'None' };

export function DataTableSpan10200Usage() {
  return (
    <DataTable10200
      caption="Rows"
      columns={[{ key: 'a', header: 'A' }, { key: 'b', header: 'B' }, { key: 'c', header: 'C' }]}
      rows={[{ a: 1, b: 2, c: 3 }]}
      spanCell={() => span10200}
    />
  );
}

// 10.3.0: chart and heat grid captions, short headers, marked figures; DataTable wrap, cardOnly and cardOrder (#169, #170, #171).
import {
  BarChart as BarChart10300,
  DataTable as DataTable10300,
  HeatGrid as HeatGrid10300,
  type HeadingLevel as HeadingLevel10300,
} from '../src/index.ts';

const level10300: HeadingLevel10300 = 3;

export function Additions10300() {
  return (
    <>
      <BarChart10300 label="Bars" subtitle="Daily" headingLevel={level10300} series={[]} formatX={String} formatY={String} xLabel="Day" emptyLabel="None" tableLabel="Table" chartLabel="Chart" />
      <HeatGrid10300 label="Heat" subtitle="Weeks" headingLevel={2} figures="marked" rows={['Monday']} shortRows={['Mo']} columns={['a']} shortColumns={['A']} cells={[[{ value: 1, label: '1' }]]} formatValue={String} legendLabel="Value" />
      <DataTable10300 caption="Rows" columns={[{ key: 'a', header: 'A', wrap: true }, { key: 'b', header: 'B', cardOnly: true }]} rows={[{ a: 1, b: 2 }]} cardOrder="columns" />
    </>
  );
}

// 10.9.0: Dialog description, IconButton badge, date and time locale, LocaleProvider, Agenda initialScroll (#194, #195, #196, #186).
import {
  Agenda as Agenda10900,
  DateField as DateField10900,
  DatePicker as DatePicker10900,
  DateRangePicker as DateRangePicker10900,
  DateTimePicker as DateTimePicker10900,
  Dialog as Dialog10900,
  IconButton as IconButton10900,
  LocaleProvider as LocaleProvider10900,
  MonthGrid as MonthGrid10900,
  RangeCalendar as RangeCalendar10900,
  TimeField as TimeField10900,
  type AgendaInitialScroll as AgendaInitialScroll10900,
  type LocaleProviderProps as LocaleProviderProps10900,
} from '../src/index.ts';

const scroll10900: AgendaInitialScroll10900 = 'auto';
const locale10900: LocaleProviderProps10900 = { locale: 'fr-FR', children: null };

export function Additions10900() {
  return (
    <LocaleProvider10900 {...locale10900}>
      <Dialog10900 isOpen title="Delete?" description="It can't be undone." role="alertdialog" actions={null} />
      <IconButton10900 icon={<span />} label="Notifications, 3 unread" badge={3} badgeMax={50} />
      <DateField10900 label="Day" locale="fr-FR" />
      <TimeField10900 label="Time" locale="en-GB" />
      <DatePicker10900 label="Day" locale="de-DE" />
      <DateRangePicker10900 label="Days" locale="de-DE" />
      <DateTimePicker10900 label="When" locale="en-GB" />
      <MonthGrid10900 aria-label="Month" locale="fr-FR" />
      <RangeCalendar10900 aria-label="Range" />
      <Agenda10900
        entries={[]}
        today="2026-12-09"
        initialScroll={scroll10900}
        summarize={() => ''}
        dayLabel={String}
        todayLabel="Today"
        earlierLabel="Earlier"
        laterLabel="Later"
        jumpToTodayLabel="Today"
        label="Agenda"
      />
    </LocaleProvider10900>
  );
}

// 10.10.0
import { IconButton as IconButton101000, TextArea as TextArea101000, type TextAreaSelection as TextAreaSelection101000 } from '../src/index.ts';

const selection101000: TextAreaSelection101000 = { start: 0, end: 4 };

export function Additions101000() {
  return (
    <>
      <TextArea101000 label="Message" value="Text" selection={selection101000} onSelectionChange={(next: TextAreaSelection101000) => void next} focusOnSelect />
      <IconButton101000 icon={<span />} label="Bold" isSelected />
    </>
  );
}

// 10.11.0
import { EventCalendar as EventCalendar101100, type EventEntry as EventEntry101100 } from '../src/index.ts';

const timed101100: EventEntry101100 = { id: 'a', day: '2026-12-08', time: '9:30', minutes: 570, title: 'Post', marks: [], status: 'scheduled', statusLabel: 'Scheduled', start: '2026-12-08T09:30' };

export function Additions101100() {
  return (
    <EventCalendar101100
      view="week"
      anchor="2026-12-08"
      entries={[timed101100]}
      today="2026-12-08"
      viewAll={String}
      more={String}
      summarize={() => ''}
      emptyDayLabel="Nothing planned"
      todayLabel="Today"
      label="Week"
      grid="hours"
      hourSpan="day"
      startHour={8}
      endHour={20}
      slotMinutes={15}
      scrollToHour={9}
      nowMinutes={600}
      nowLabel={(minutes: number) => `Now ${minutes}`}
      allDayLabel="All day"
      onSlot={(dateTime: string) => void dateTime}
      emptySlotLabel="empty"
      onMoveEntry={(id: string, toDateTime: string) => void [id, toDateTime]}
      canMove={(entry: EventEntry101100) => entry.status !== 'done'}
      moveLabel={(entry: EventEntry101100) => `Move ${entry.title}`}
      moveHint="Arrow keys choose a time"
    />
  );
}

// 10.12.0
import {
  Grid as Grid101200,
  PageSection as PageSection101200,
  Sheet as Sheet101200,
  type GridClassColumns as GridClassColumns101200,
  type GridColumnCount as GridColumnCount101200,
  type GridColumns as GridColumns101200,
  type GridItemSpans as GridItemSpans101200,
  type SheetSize as SheetSize101200,
} from '../src/index.ts';

const counts101200: GridColumnCount101200[] = [12, 16];
const classColumns101200: GridClassColumns101200 = { compact: 12, medium: 16, expanded: counts101200[1] };
const twelve101200: GridColumns101200 = '12';
const spans101200: GridItemSpans101200 = { compact: 12, medium: 6, expanded: 4 };
const viewport101200: SheetSize101200 = 'viewport';
const zoom101200: IconName[] = ['remove', 'zoom_in', 'zoom_out'];

export function Additions101200() {
  return (
    <>
      <Grid101200 columns={twelve101200}>
        <Grid101200.Item span={4} spans={spans101200} subgrid>
          <Grid101200.Item span={2} />
        </Grid101200.Item>
      </Grid101200>
      <Grid101200 columns={classColumns101200}>
        <PageSection101200 title="Section" subgrid>
          {zoom101200.map(iconPath).join()}
        </PageSection101200>
      </Grid101200>
      <Sheet101200 title="Page" size={viewport101200} headerActions={<button type="button">Zoom in</button>} />
    </>
  );
}

// 10.13.0
import {
  SelectableList as SelectableList101300,
  type SelectableListItemProps as SelectableListItemProps101300,
  type SelectableListPanelProps as SelectableListPanelProps101300,
  type SelectableListProps as SelectableListProps101300,
  type SelectableListSelectionMode as SelectableListSelectionMode101300,
  type SelectableListSummaryProps as SelectableListSummaryProps101300,
} from '../src/index.ts';

const selectionMode101300: SelectableListSelectionMode101300 = 'multiple';
export const selectableListProps101300: SelectableListProps101300 = {
  label: 'Boards',
  selectionMode: selectionMode101300,
  selectedKeys: ['a'],
  defaultSelectedKeys: ['a'],
  onSelectionChange: (keys: string[]) => void keys,
  expandedKeys: ['a'],
  defaultExpandedKeys: ['a'],
  onExpandedChange: (keys: string[]) => void keys,
  allowsMultipleExpanded: true,
  children: null,
  className: 'consumer',
  ref: createRef<HTMLDivElement>(),
};
export const selectableListItemProps101300: SelectableListItemProps101300 = { id: 'a', textValue: 'Board', children: null, className: 'consumer', ref: createRef<HTMLLIElement>() };
export const selectableListSummaryProps101300: SelectableListSummaryProps101300 = { children: 'Board', className: 'consumer' };
export const selectableListPanelProps101300: SelectableListPanelProps101300 = { children: 'Settings', className: 'consumer' };

export function Additions101300() {
  return (
    <SelectableList101300 {...selectableListProps101300} selectedKeys={undefined} expandedKeys={undefined}>
      <SelectableList101300.Item id="a" textValue="Board">
        <SelectableList101300.Summary>Board</SelectableList101300.Summary>
        <SelectableList101300.Panel>Settings</SelectableList101300.Panel>
      </SelectableList101300.Item>
    </SelectableList101300>
  );
}

// 10.16.0: SelectableList openIndicator (#212)
import { SelectableList as SelectableList101600, type SelectableListOpenIndicator as SelectableListOpenIndicator101600 } from '../src/index.ts';

export const selectableListOpenIndicators101600: SelectableListOpenIndicator101600[] = ['down', 'end'];

export function SelectableListOpenIndicator101600() {
  return (
    <SelectableList101600 label="Boards" openIndicator="end">
      <SelectableList101600.Item id="a" textValue="Board">
        <SelectableList101600.Summary>Board</SelectableList101600.Summary>
        <SelectableList101600.Panel>Settings</SelectableList101600.Panel>
      </SelectableList101600.Item>
    </SelectableList101600>
  );
}

// 10.16.0: FileDrop actionPlacement none (#213)
import { FileButton as FileButton101600, FileDrop as FileDrop101600, type FileDropActionPlacement as FileDropActionPlacement101600 } from '../src/index.ts';

export const fileDropPlacements101600: FileDropActionPlacement101600[] = ['start', 'end', 'none'];

export function FileDropNone101600() {
  return (
    <FileDrop101600 label="Files" buttonLabel="Add" onFiles={() => undefined} actionPlacement="none">
      <FileButton101600 onFiles={() => undefined}>Add</FileButton101600>
    </FileDrop101600>
  );
}

// 10.18.0: PressTarget aria-current (#227)
import { PressTarget as PressTarget101800 } from '../src/index.ts';

export function PressTargetCurrent101800() {
  return (
    <>
      <PressTarget101800 aria-current>Shown</PressTarget101800>
      <PressTarget101800 aria-current="page">Page</PressTarget101800>
    </>
  );
}

// 10.19.0: PhoneFrame and LinearProgress indeterminateStyle (#229)
import {
  LinearProgress as LinearProgress101900,
  PhoneFrame as PhoneFrame101900,
  type LinearProgressIndeterminateStyle as LinearProgressIndeterminateStyle101900,
  type PhoneFrameDevice as PhoneFrameDevice101900,
  type PhoneFrameProps as PhoneFrameProps101900,
} from '../src/index.ts';

export const indeterminateStyles101900: LinearProgressIndeterminateStyle101900[] = ['sweep', 'flow'];
export const phoneFrameDevices101900: PhoneFrameDevice101900[] = ['iphone', 'android'];
export const phoneFrameProps101900: PhoneFrameProps101900 = { device: 'android', className: 'extra', children: 'Screen' };

export function MotionAndFrames101900() {
  return (
    <>
      <PhoneFrame101900>Screen</PhoneFrame101900>
      <PhoneFrame101900 {...phoneFrameProps101900} />
      <LinearProgress101900 label="Answer" isIndeterminate indeterminateStyle="flow" />
    </>
  );
}
