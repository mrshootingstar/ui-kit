import type { Meta, StoryObj } from '@storybook/react-vite';
import { Button } from '../components/Button';
import { IconButton } from '../components/IconButton';
import { TextField } from '../components/TextField';
import { Icon } from './icons';

/** The plain preset is one token file (tokens/presets/plain.json): other seeds and type, same house shape. */
function PlainPreset() {
  return (
    <div data-theme="plain" className="kit-showcase__preset">
      <div className="kit-showcase__row">
        <Button variant="filled">Save</Button>
        <Button variant="tonal">Share</Button>
        <Button variant="danger">Delete</Button>
        <Button variant="outlined">Cancel</Button>
        <Button variant="text">Skip</Button>
        <IconButton variant="tonal" icon={<Icon name="add" />} label="Add item" />
      </div>
      <div className="kit-showcase__field">
        <TextField label="Display name" description="Shown to other people in your group." isRequired />
      </div>
    </div>
  );
}

const meta = {
  title: 'Presets/Plain',
  component: PlainPreset,
} satisfies Meta<typeof PlainPreset>;

export default meta;

export const Plain: StoryObj<typeof meta> = {};
