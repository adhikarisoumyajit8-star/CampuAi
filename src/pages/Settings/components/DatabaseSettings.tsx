import { useEffect, useState } from "react";

import {
  Card,
  CardContent,
} from "@/components/ui/card";

import {
  Badge
} from "@/components/ui/badge";
import { apiUrl } from "@/integrations/mongodb/api";

interface DatabaseInfo {
  database: string;
  connected: boolean;
  storage: string;
}

export default function DatabaseSettings() {
  const [info, setInfo] =
    useState<DatabaseInfo>({
      database: "",
      connected: false,
      storage: "",
    });

  useEffect(() => {
    async function loadDatabase() {
      try {
        const response = await fetch(apiUrl("/health"));

        if (!response.ok) {
          throw new Error("Database health check failed.");
        }

        const data = await response.json();

        setInfo({
          database: data.database,
          connected: data.ok && data.database === "PostgreSQL",
          storage: data.storage,
        });

      } catch {
        setInfo({
          database: "Unavailable",
          connected: false,
          storage: "",
        });
      }
    }

    loadDatabase();
  }, []);

  return (
    <Card>

      <CardContent className="space-y-6 pt-6">

        <div className="flex items-center justify-between">

          <span>Database</span>

          <Badge>
            {info.database}
          </Badge>

        </div>

        <div className="flex items-center justify-between">

          <span>Status</span>

          <Badge
            variant={
              info.connected
                ? "default"
                : "destructive"
            }
          >
            {info.connected
              ? "Connected"
              : "Disconnected"}
          </Badge>

        </div>

        <div className="flex items-center justify-between">

          <span>Storage</span>

          <Badge>
            {info.storage || "Unavailable"}
          </Badge>

        </div>

      </CardContent>

    </Card>
  );
}