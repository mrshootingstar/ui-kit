import type { Meta, StoryObj } from '@storybook/react-vite';
import { PhoneFrame } from './PhoneFrame';

const docs = `
A phone around a screen, for showing an app on a landing page or checking a mock-up. The screen is laid out at the phone's real size (16px in it is 16px on the phone) and scaled as one piece to the width the frame is given, so set only a width on the frame or its container. Portrait only.

Colours and pictures may run under the camera and the home bar; words and buttons may not. Keep them clear with \`padding-block: var(--kit-comp-phone-frame-safe-top) var(--kit-comp-phone-frame-safe-bottom)\` on the screen's content. The frame doesn't add that padding, so a background can still fill the screen.

Controls shrink with the frame, so put \`inert\` on a live screen that is only a picture, and describe it in words beside the frame. It's not a test device: check on a phone or a simulator. Sizes: iPhone 17 (402 by 874, safe areas 62 and 34) and Pixel 10 (412 by 924, safe areas 54 and 24, gesture navigation). The bezel, the corners and the iPhone camera are close approximations.

**Props:** \`children\` (the screen), \`device\` (\`iphone\`, the default, or \`android\`), \`className\`, \`ref\`.

**Classes:** \`kit-phone-frame\`, \`kit-phone-frame__body\`, \`kit-phone-frame__screen\`, \`kit-phone-frame__camera\`, \`kit-phone-frame__home-bar\`.

**State hooks:** \`[data-device]\`.

**Custom properties:** \`--kit-comp-phone-frame-case\`, \`--kit-comp-phone-frame-edge\`, \`--kit-comp-phone-frame-edge-width\`, \`--kit-comp-phone-frame-screen\`, \`--kit-comp-phone-frame-content\`, \`--kit-comp-phone-frame-home-bar\` (set it light over a dark picture). To read inside the frame, set by \`device\`: \`--kit-comp-phone-frame-safe-top\`, \`--kit-comp-phone-frame-safe-bottom\`.
`;

const meta = {
  title: 'Components/PhoneFrame',
  component: PhoneFrame,
  tags: ['autodocs'],
  args: { children: <SampleScreen /> },
  parameters: { docs: { description: { component: docs } } },
  decorators: [(Story) => <div className="kit-showcase__handset"><Story /></div>],
} satisfies Meta<typeof PhoneFrame>;

export default meta;
type Story = StoryObj<typeof meta>;

function SampleScreen() {
  return (
    <div className="kit-showcase__handset-screen">
      <p className="kit-showcase__handset-title">Today</p>
      <p>Three sample items, clear of the camera and the home bar.</p>
      <p className="kit-showcase__handset-end">Last line above the home bar</p>
    </div>
  );
}

export const IPhone: Story = {};

export const Android: Story = { args: { device: 'android' } };

/** Both at one width: the proportions and safe areas differ. */
export const SideBySide: Story = {
  render: () => (
    <div className="kit-showcase__handsets">
      <PhoneFrame>
        <SampleScreen />
      </PhoneFrame>
      <PhoneFrame device="android">
        <SampleScreen />
      </PhoneFrame>
    </div>
  ),
  decorators: [(Story) => <div className="kit-showcase__handset-pair"><Story /></div>],
};
