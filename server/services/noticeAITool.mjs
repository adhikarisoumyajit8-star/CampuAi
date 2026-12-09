import { getDb } from "../database/postgres.mjs";

const MAX_NOTICES = 15;

export async function getNoticeContext() {
  const db = await getDb();
  const notices = await db
    .collection("notices")
    .find({ status: "Published" })
    .sort({ is_pinned: -1, publish_date: -1 })
    .limit(MAX_NOTICES)
    .toArray();
  const now = new Date();
  const availableNotices = notices.filter((notice) => {
    if (notice.status !== "Published") {
      return false;
    }

    if (notice.publish_date && new Date(notice.publish_date) > now) {
      return false;
    }

    return !notice.expiry_date || new Date(notice.expiry_date) >= now;
  });

  if (availableNotices.length === 0) {
    return "There are currently no published notices available.";
  }

  return `Published Campus Notices\n\n${availableNotices
    .map((notice, index) => {
      const details = [
        `${index + 1}. ${notice.title}`,
        `Priority: ${notice.priority || "Normal"}`,
        `Published: ${notice.publish_date || "Date not provided"}`,
        notice.expiry_date ? `Expires: ${notice.expiry_date}` : null,
        `Details: ${notice.description || "No details provided."}`,
      ].filter(Boolean);

      return details.join("\n");
    })
    .join("\n\n")}`;
}
