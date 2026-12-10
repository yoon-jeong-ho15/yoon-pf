import type { Meta, StoryObj } from "@storybook/nextjs-vite";
import { fn } from "@storybook/test";
import { MacWindow } from "./mac-window";

const meta: Meta<typeof MacWindow> = {
  title: "UI/MacWindow",
  component: MacWindow,
  parameters: {
    layout: "centered",
  },
  tags: ["autodocs"],
  args: {
    className: "w-80",
  },
};

export default meta;
type Story = StoryObj<typeof MacWindow>;

const body = (text: string) => <p className="p-4 text-sm">{text}</p>;

/** No drag and no handlers: every light shows its hover icon but does nothing. */
export const Static: Story = {
  args: {
    title: "readme.md",
    meta: "2026",
    children: body("A fixed window whose traffic lights do nothing."),
  },
};

/** Only the lights that get a handler become buttons. */
export const WithControls: Story = {
  args: {
    title: "controls",
    onClose: fn(),
    onMinimize: fn(),
    onExpand: fn(),
    children: body("Red, yellow and green are all buttons here."),
  },
};

export const Draggable: Story = {
  args: {
    title: "drag me",
    draggable: true,
    size: "md",
    children: body("Drag the title bar. Double-click it to reset the position."),
  },
};

export const DraggableInContainer: Story = {
  args: {
    title: "Constrained window",
    draggable: { containerSelector: "#story-container" },
    children: body("This window only drags within #story-container."),
  },
  decorators: [
    (Story) => (
      <div
        id="story-container"
        className="w-[600px] h-[400px] border border-dashed border-gray-400 bg-gray-50 flex items-center justify-center relative rounded-lg"
      >
        <div className="absolute top-2 left-2 text-xs text-gray-400">#story-container</div>
        <Story />
      </div>
    ),
  ],
};
