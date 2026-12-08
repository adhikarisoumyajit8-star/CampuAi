import {
  apiUrl,
  getAccessToken,
} from "@/integrations/mongodb/api";

export async function askAI(
  prompt: string
): Promise<string> {
  try {
    const token = getAccessToken();
    const headers = new Headers({
      "Content-Type": "application/json",
    });

    if (token) {
      headers.set("Authorization", `Bearer ${token}`);
    }

    const response = await fetch(apiUrl("/ai"), {
      method: "POST",
      headers,
      body: JSON.stringify({ message: prompt }),
    });

    if (!response.ok) {
      throw new Error(
        `AI request failed with status ${response.status}.`
      );
    }

    const data =
      await response.json();

    return data.reply ?? "No response.";
  } catch (error) {
    console.error(error);

    return "CampusIQ AI is currently unavailable.";
  }
}