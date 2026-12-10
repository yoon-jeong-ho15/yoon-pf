import { useState } from "react";
import type { Meta, StoryObj } from "@storybook/nextjs-vite";
import { expect, userEvent, within } from "storybook/test";
import { ModalDialog } from "./modal";

function ExampleDialog() {
  const [isOpen, setIsOpen] = useState(false);
  return (
    <>
      <button type="button">Background action</button>
      <button type="button" onClick={() => setIsOpen(true)}>
        Open dialog
      </button>
      <ModalDialog isOpen={isOpen} onClose={() => setIsOpen(false)} aria-labelledby="example-title">
        <h2 id="example-title">Example dialog</h2>
        <button type="button" onClick={() => setIsOpen(false)}>
          Close dialog
        </button>
        <a href="#example">Dialog link</a>
      </ModalDialog>
    </>
  );
}

const meta = {
  title: "UI/Modal",
  component: ExampleDialog,
} satisfies Meta<typeof ExampleDialog>;

export default meta;
type Story = StoryObj<typeof meta>;

export const FocusRestoration: Story = {
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    const body = within(canvasElement.ownerDocument.body);
    const trigger = canvas.getByRole("button", { name: "Open dialog" });

    await userEvent.click(trigger);
    const dialog = body.getByRole("dialog", { name: "Example dialog" });
    const close = within(dialog).getByRole("button", { name: "Close dialog" });
    await expect(close).toHaveFocus();
    await userEvent.click(close);
    await expect(dialog).not.toBeVisible();
    await expect(trigger).toHaveFocus();
  },
};
