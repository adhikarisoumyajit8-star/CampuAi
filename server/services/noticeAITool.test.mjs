import { beforeEach, describe, expect, it, vi } from "vitest";

const { getDbMock } = vi.hoisted(() => ({
  getDbMock: vi.fn(),
}));

vi.mock("../database/postgres.mjs", () => ({
  getDb: getDbMock,
}));

import { getNoticeContext } from "./noticeAITool.mjs";

describe("getNoticeContext", () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  it("returns current published notices and excludes drafts and expired items", async () => {
    const notices = [
      {
        title: "Exam schedule",
        description: "Exams start Monday.",
        status: "Published",
        priority: "High",
        publish_date: "2026-12-01",
        expiry_date: "2026-12-31",
      },
      {
        title: "Expired notice",
        status: "Published",
        publish_date: "2026-10-01",
        expiry_date: "2026-11-01",
      },
      {
        title: "Draft notice",
        status: "Draft",
      },
    ];
    const cursor = {
      sort: vi.fn().mockReturnThis(),
      limit: vi.fn().mockReturnThis(),
      toArray: vi.fn().mockResolvedValue(notices),
    };
    const collection = {
      find: vi.fn().mockReturnValue(cursor),
    };
    getDbMock.mockResolvedValue({
      collection: vi.fn().mockReturnValue(collection),
    });

    const context = await getNoticeContext();

    expect(collection.find).toHaveBeenCalledWith({
      status: "Published",
    });
    expect(cursor.sort).toHaveBeenCalledWith({
      is_pinned: -1,
      publish_date: -1,
    });
    expect(cursor.limit).toHaveBeenCalledWith(15);
    expect(context).toContain("Exam schedule");
    expect(context).toContain("Exams start Monday.");
    expect(context).not.toContain("Expired notice");
    expect(context).not.toContain("Draft notice");
  });

  it("reports when there are no currently available notices", async () => {
    const cursor = {
      sort: vi.fn().mockReturnThis(),
      limit: vi.fn().mockReturnThis(),
      toArray: vi.fn().mockResolvedValue([]),
    };
    getDbMock.mockResolvedValue({
      collection: vi.fn().mockReturnValue({
        find: vi.fn().mockReturnValue(cursor),
      }),
    });

    await expect(getNoticeContext()).resolves.toBe(
      "There are currently no published notices available."
    );
  });
});
