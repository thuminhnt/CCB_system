import { API_BASE_URL } from "@/config";
import { getAccessToken } from "@/lib/authStorage";
import {
  HubConnection,
  HubConnectionBuilder,
  LogLevel,
} from "@microsoft/signalr";

let connection: HubConnection | null = null;
let startPromise: Promise<void> | null = null;

export function connectNotificationHub(onReceived: () => void) {
  const token = getAccessToken();
  if (!token) return () => undefined;

  if (!connection) {
    connection = new HubConnectionBuilder()
      .withUrl(`${API_BASE_URL}/hubs/notifications`, {
        accessTokenFactory: () => getAccessToken() ?? "",
      })
      .withAutomaticReconnect()
      .configureLogging(LogLevel.Warning)
      .build();
  }

  const handler = () => {
    onReceived();
  };

  connection.on("notificationReceived", handler);

  if (!startPromise) {
    startPromise = connection.start().catch(() => {
      startPromise = null;
    });
  }

  return () => {
    connection?.off("notificationReceived", handler);
  };
}
