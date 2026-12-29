import { afterEach, describe, expect, it, jest } from "bun:test";
import { getLive, LIVE_MS, resetLive, say, subscribeLive } from "./live";

afterEach(() => {
  resetLive();
  jest.useRealTimers();
});

describe("live region", () => {
  it("reads only the last of a burst, after a pause", () => {
    jest.useFakeTimers();
    let calls = 0;
    const off = subscribeLive(() => {
      calls += 1;
    });
    say("1 selected");
    say("2 selected");
    jest.advanceTimersByTime(LIVE_MS - 1);
    expect(getLive()).toBe("");
    jest.advanceTimersByTime(1);
    expect(getLive()).toBe("2 selected");
    expect(calls).toBe(1);
    say("2 selected");
    jest.advanceTimersByTime(LIVE_MS);
    expect(calls).toBe(1);
    off();
  });
});
