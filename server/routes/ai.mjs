import {
  send,
  sendError,
  parseBody,
} from "../utils/response.mjs";

import { detectIntent } from "../utils/aiIntent.mjs";
import { getStudentContext } from "../services/studentAITool.mjs";
import { getFacultyContext } from "../services/facultyAITool.mjs";
import { getAttendanceContext } from "../services/attendanceAITool.mjs";
import { getNoticeContext } from "../services/noticeAITool.mjs";
import { getAuthUser } from "../middleware/authMiddleware.mjs";
import { GEMINI_API_KEY } from "../config/env.mjs";

const GEMINI_API_URL =
  "https://generativelanguage.googleapis.com/v1beta/models/gemini-4-hydrogen:generateContent";
const GEMINI_REQUEST_TIMEOUT_MS = 30_000;

export async function handleAI(req, res) {
  if (req.method !== "POST") {
    return sendError(
      res,
      405,
      "Method not allowed."
    );
  }

  try {
    const user = await getAuthUser(req);

    if (!user) {
      return sendError(res, 401, "Authentication required.");
    }

    if (!GEMINI_API_KEY) {
      return sendError(
        res,
        503,
        "AI is not configured. Add GEMINI_API_KEY to the server environment."
      );
    }

    const { message } =
      await parseBody(req);

    if (!message?.trim()) {
      return sendError(
        res,
        400,
        "Message is required."
      );
    }

    const intent =
      detectIntent(message);

    let context = "";

    switch (intent) {
      case "students": {
        context =
          await getStudentContext(user);

        break;
      }
      case "faculty": {
        context =
          await getFacultyContext();

        break;
      }

      case "attendance": {
        context = await getAttendanceContext(user);

        break;
      }

      case "notice": {
        context = await getNoticeContext();
        break;
      }

      case "event":
        context =
          "Event tool coming soon.";
        break;

      default:
        context = "";
    }

    const response = await fetch(
      GEMINI_API_URL,
      {
        method: "POST",

        headers: {
          "x-goog-api-key": GEMINI_API_KEY,
          "Content-Type": "application/json",
        },
        signal: AbortSignal.timeout(GEMINI_REQUEST_TIMEOUT_MS),

        body: JSON.stringify({
          systemInstruction: {
            parts: [{
              text: `
You are CampusIQ AI.

CampusIQ is an AI-powered Campus Management System.

You assist students,
faculty and administrators.

Always answer professionally.

If campus data is provided below,
use ONLY that data.

If no campus data is available,
answer normally.

The Notice Board is available from the app's left sidebar at /notices.
For notice questions, use the published notice data below. Never say the
notice feature is coming soon.

Campus Data:

${context}
`,
            }],
          },
          contents: [{
            role: "user",
            parts: [{ text: message }],
          }],
          generationConfig: {
            maxOutputTokens: 1024,
          },
        }),
      }
    );

    if (!response.ok) {
      console.error("Gemini API request failed:", response.status);

      let errorMessage =
        "Gemini API request failed. Check the server logs for details.";

      if (response.status === 401 || response.status === 403) {
        errorMessage =
          "Gemini rejected the API key or its restrictions. Verify the key and Gemini API access.";
      } else if (response.status === 404) {
        errorMessage =
          "The configured Gemini model is unavailable for this API key.";
      } else if (response.status === 429) {
        errorMessage =
          "Gemini quota or rate limit reached. Check your Google AI Studio quota and billing.";
      }

      return sendError(
        res,
        502,
        errorMessage
      );
    }

    const data =
      await response.json();

    const responseParts = data.candidates?.[0]?.content?.parts;
    const reply = Array.isArray(responseParts)
      ? responseParts
        .flatMap((part) =>
          typeof part?.text === "string" ? [part.text] : []
        )
        .join("")
        .trim()
      : "";

    if (!reply) {
      return sendError(
        res,
        502,
        "Gemini did not return a text response. Please try again."
      );
    }

    return send(res, 200, {
      success: true,
      reply,
    });

  } catch (error) {
    console.error("AI request failed:", error);

    const errorName =
      typeof error === "object" && error !== null && "name" in error
        ? error.name
        : undefined;

    if (errorName === "TimeoutError") {
      return sendError(
        res,
        504,
        "Gemini took too long to respond. Please try again."
      );
    }

    return sendError(
      res,
      500,
      "CampusIQ AI is unavailable."
    );
  }
}