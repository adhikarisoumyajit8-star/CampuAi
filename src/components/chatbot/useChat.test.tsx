import { act, renderHook } from "@testing-library/react";
import { afterEach, describe, expect, it, vi } from "vitest";

vi.mock("@/integrations/mongodb/api", () => ({
  apiUrl: (path: string) => `/api${path}`,
  getAccessToken: () => "test-token",
}));

import { useChat } from "./useChat";

describe("useChat", () => {
  afterEach(() => {
    vi.unstubAllGlobals();
  });

  it("shows the backend configuration error to the user", async () => {
    vi.stubGlobal(
      "fetch",
      vi.fn().mockResolvedValue({
        ok: false,
        status: 503,
        json: async () => ({
          error: "AI is not configured for this service.",
        }),
      })
    );

    const { result } = renderHook(() => useChat());

    await act(async () => {
      await result.current.sendMessage("Hello");
    });

    expect(result.current.messages).toHaveLength(2);
    expect(result.current.messages[1].content).toBe(
      "AI is not configured for this service."
    );
    expect(result.current.isTyping).toBe(false);
  });
});
