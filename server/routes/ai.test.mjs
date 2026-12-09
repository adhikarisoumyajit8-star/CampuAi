import { beforeEach, describe, expect, it, vi } from "vitest";

const { getAuthUserMock } = vi.hoisted(() => ({
  getAuthUserMock: vi.fn(),
}));

vi.mock("../middleware/authMiddleware.mjs", () => ({
  getAuthUser: getAuthUserMock,
}));

vi.mock("../config/env.mjs", () => ({
  CLIENT_ORIGINS: [],
  GEMINI_API_KEY: "test-gemini-api-key",
}));

import { handleAI } from "./ai.mjs";

function makeRequest(message) {
  return {
    method: "POST",
    headers: {},
    async *[Symbol.asyncIterator]() {
      yield Buffer.from(JSON.stringify({ message }));
    },
  };
}

function makeResponse() {
  return {
    status: null,
    body: null,
    writeHead(status) {
      this.status = status;
    },
    end(body) {
      this.body = body;
    },
  };
}

describe("AI route", () => {
  beforeEach(() => {
    vi.clearAllMocks();
    getAuthUserMock.mockResolvedValue({ id: "student-1" });
  });

  it("sends authenticated prompts to Gemini and joins response text parts", async () => {
    const fetchMock = vi.fn().mockResolvedValue({
      ok: true,
      async json() {
        return {
          candidates: [{
            content: {
              parts: [{ text: "Hello" }, { text: " from Gemini." }],
            },
          }],
        };
      },
    });
    vi.stubGlobal("fetch", fetchMock);
    const response = makeResponse();

    await handleAI(makeRequest("Hello"), response);

    expect(fetchMock).toHaveBeenCalledWith(
      "https://generativelanguage.googleapis.com/v1beta/models/gemini-4-hydrogen:generateContent",
      expect.objectContaining({
        method: "POST",
        headers: {
          "x-goog-api-key": "test-gemini-api-key",
          "Content-Type": "application/json",
        },
      })
    );
    expect(JSON.parse(fetchMock.mock.calls[0][1].body)).toMatchObject({
      contents: [{
        role: "user",
        parts: [{ text: "Hello" }],
      }],
      generationConfig: {
        maxOutputTokens: 1024,
      },
    });
    expect(response.status).toBe(200);
    expect(JSON.parse(response.body)).toMatchObject({
      success: true,
      reply: "Hello from Gemini.",
    });
  });

  it("reports Gemini quota failures without returning a successful response", async () => {
    vi.stubGlobal("fetch", vi.fn().mockResolvedValue({
      ok: false,
      status: 429,
    }));
    const response = makeResponse();

    await handleAI(makeRequest("Hello"), response);

    expect(response.status).toBe(502);
    expect(JSON.parse(response.body)).toEqual({
      error: "Gemini quota or rate limit reached. Check your Google AI Studio quota and billing.",
    });
  });

  it("identifies rejected Gemini credentials", async () => {
    vi.stubGlobal("fetch", vi.fn().mockResolvedValue({
      ok: false,
      status: 401,
    }));
    const response = makeResponse();

    await handleAI(makeRequest("Hello"), response);

    expect(response.status).toBe(502);
    expect(JSON.parse(response.body)).toEqual({
      error: "Gemini rejected the API key or its restrictions. Verify the key and Gemini API access.",
    });
  });

  it("returns a timeout error if Gemini does not respond in time", async () => {
    vi.stubGlobal(
      "fetch",
      vi.fn().mockRejectedValue(
        new DOMException("Request timed out", "TimeoutError")
      )
    );
    const response = makeResponse();

    await handleAI(makeRequest("Hello"), response);

    expect(response.status).toBe(504);
    expect(JSON.parse(response.body)).toEqual({
      error: "Gemini took too long to respond. Please try again.",
    });
  });
});
