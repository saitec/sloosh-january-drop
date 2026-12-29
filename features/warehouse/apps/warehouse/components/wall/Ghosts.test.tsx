import { afterEach, describe, expect, it } from "bun:test";
import { getUi, resetUi } from "@/lib/store";

const { cleanup, fireEvent, render } = await import("@testing-library/react");
const { Ghosts } = await import("./Ghosts");

afterEach(() => {
  cleanup();
  resetUi();
});

describe("Ghosts", () => {
  it("opens How it works and What's new", () => {
    const { getAllByRole } = render(<Ghosts />);
    const [how, news, ...rest] = getAllByRole("button");
    expect(rest).toEqual([]);
    fireEvent.click(how as HTMLElement);
    expect(getUi().modal).toBe("readme");
    resetUi();
    fireEvent.click(news as HTMLElement);
    expect(getUi().modal).toBe("news");
  });
});
