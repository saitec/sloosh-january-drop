import { describe, expect, it } from "bun:test";
import { ConnectionsSchema } from "./contract";

const base = {
  id: "conn_1",
  createdAt: "2026-12-01T10:00:00.000Z",
  revokedAt: null,
};

describe("ConnectionsSchema", () => {
  it("reads the app's name, a null name and an older answer without one", () => {
    const out = ConnectionsSchema.parse({
      connections: [
        { ...base, clientName: "ChatGPT" },
        { ...base, id: "conn_2", clientName: null },
        { ...base, id: "conn_3" },
      ],
    });
    expect(out.connections.map((c) => c.clientName)).toEqual([
      "ChatGPT",
      null,
      undefined,
    ]);
  });
  it("reads the client id, a null id and an older answer without one", () => {
    const out = ConnectionsSchema.parse({
      connections: [
        { ...base, clientId: "https://chatgpt.com/oauth/abc" },
        { ...base, id: "conn_2", clientId: null },
        { ...base, id: "conn_3" },
      ],
    });
    expect(out.connections.map((c) => c.clientId)).toEqual([
      "https://chatgpt.com/oauth/abc",
      null,
      undefined,
    ]);
  });
  it("refuses a name or a client id that is not text", () => {
    expect(
      ConnectionsSchema.safeParse({ connections: [{ ...base, clientId: 7 }] })
        .success,
    ).toBe(false);
    expect(
      ConnectionsSchema.safeParse({ connections: [{ ...base, clientName: 7 }] })
        .success,
    ).toBe(false);
  });
});
