import { fireEvent, render, within } from "@testing-library/react";
import { createMockRoom, linkMockRooms } from "@baditaflorin/mesh-common/testing";
import { describe, expect, it } from "vitest";
import { Feature } from "../../src/Feature";
import { config } from "../../src/config";

function phones(n: number) {
  const rooms = Array.from({ length: n }, (_, i) =>
    createMockRoom({ peerId: `p${i}`, deviceId: `d${i}` }),
  );
  rooms.forEach((a, i) => rooms.slice(i + 1).forEach((b) => linkMockRooms(a, b)));
  return rooms.map((room) => {
    const { container } = render(<Feature room={room} config={config} />);
    const view = within(container);
    const field = (id: string) => container.querySelector<HTMLInputElement>(`[id="${id}"]`);
    return {
      view,
      field,
      write: (id: string, text: string) => {
        const input = field(id)!;
        fireEvent.change(input, { target: { value: text } });
        fireEvent.submit(input.closest("form")!);
      },
      heart: (line: string) =>
        within(view.getByText(line).closest("article")!).getByRole("button", { name: /♥/ }),
    };
  });
}

describe("hearts", () => {
  it("gives every phone one heart, which moves to the line that is tapped", () => {
    const [ana, tom, leo] = phones(3);
    ana!.write("prompt", "A cactus meets a balloon");
    ana!.write("caption", "Free hugs");
    tom!.write("caption", "We need to talk");
    fireEvent.click(leo!.heart("Free hugs"));
    fireEvent.click(leo!.heart("We need to talk"));
    expect(ana!.heart("Free hugs")).toHaveTextContent("♥ 0");
    expect(ana!.heart("We need to talk")).toHaveTextContent("♥ 1");
    expect(leo!.heart("We need to talk")).toHaveAttribute("aria-pressed", "true");
  });

  it("lets a line change until it has a heart, and not after", () => {
    const [ana, tom] = phones(2);
    ana!.write("prompt", "A cactus meets a balloon");
    ana!.write("caption", "Free hugs");
    ana!.write("caption", "Hug me gently");
    expect(tom!.view.queryByText("Free hugs")).toBeNull();
    fireEvent.click(tom!.heart("Hug me gently"));
    expect(ana!.field("caption")).toBeNull();
    expect(ana!.view.getByText(/stays as it is/)).toBeInTheDocument();
  });
});
