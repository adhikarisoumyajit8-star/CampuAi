import { AnalyticsData } from "../types";
import { apiUrl } from "@/integrations/mongodb/api";

export async function getAnalytics(): Promise<AnalyticsData> {
  const response = await fetch(apiUrl("/analytics"));

  if (!response.ok) {
    throw new Error("Failed to fetch analytics.");
  }

  const result = await response.json();

  return result.data;
}