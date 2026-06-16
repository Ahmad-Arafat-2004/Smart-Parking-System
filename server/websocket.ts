import { Server as HTTPServer } from "http";
import { WebSocketServer, WebSocket } from "ws";
import { updateParkingStatus, addParkingEvent } from "./db";

export function setupWebSocket(server: HTTPServer) {
  const wss = new WebSocketServer({ server, path: "/api/ws" });

  wss.on("connection", (ws: WebSocket) => {
    console.log("[WebSocket] Client connected");

    ws.on("message", async (data: Buffer) => {
      try {
        const message = data.toString();
        console.log("[WebSocket] Received:", message);

        // Parse ESP32 data format: SLOTS=3,P1=0,P2=0,P3=0,CUR=1
        const parseESP32Data = (data: string) => {
          const parts = data.split(",");
          const result: Record<string, number> = {};

          parts.forEach((part) => {
            const [key, value] = part.split("=");
            result[key.trim()] = parseInt(value.trim(), 10);
          });

          return result;
        };

        const parsed = parseESP32Data(message);

        // Update parking status in database
        const updateData: Record<string, number> = {
          esp32Connected: 1,
        };

        if (parsed.SLOTS !== undefined) {
          updateData.freeSlots = parsed.SLOTS;
        }
        if (parsed.P1 !== undefined) {
          updateData.slot1Occupied = parsed.P1;
        }
        if (parsed.P2 !== undefined) {
          updateData.slot2Occupied = parsed.P2;
        }
        if (parsed.P3 !== undefined) {
          updateData.slot3Occupied = parsed.P3;
        }
        if (parsed.CUR !== undefined) {
          updateData.curtainClosed = parsed.CUR;
        }

        await updateParkingStatus(updateData);

        // Log significant events
        if (parsed.P1 !== undefined) {
          await addParkingEvent({
            eventType: parsed.P1 === 1 ? "slot_occupied" : "slot_freed",
            slotNumber: 1,
            description: `Slot 1 ${parsed.P1 === 1 ? "occupied" : "freed"}`,
          });
        }
        if (parsed.P2 !== undefined) {
          await addParkingEvent({
            eventType: parsed.P2 === 1 ? "slot_occupied" : "slot_freed",
            slotNumber: 2,
            description: `Slot 2 ${parsed.P2 === 1 ? "occupied" : "freed"}`,
          });
        }
        if (parsed.P3 !== undefined) {
          await addParkingEvent({
            eventType: parsed.P3 === 1 ? "slot_occupied" : "slot_freed",
            slotNumber: 3,
            description: `Slot 3 ${parsed.P3 === 1 ? "occupied" : "freed"}`,
          });
        }

        // Broadcast to all connected clients
        const status = {
          type: "status_update",
          data: updateData,
          timestamp: new Date().toISOString(),
        };

        wss.clients.forEach((client: WebSocket) => {
          if (client.readyState === WebSocket.OPEN) {
            client.send(JSON.stringify(status));
          }
        });
      } catch (error) {
        console.error("[WebSocket] Error processing message:", error);
      }
    });

    ws.on("close", () => {
      console.log("[WebSocket] Client disconnected");
      // Mark ESP32 as disconnected after a delay
      setTimeout(async () => {
        if (wss.clients.size === 0) {
          await updateParkingStatus({ esp32Connected: 0 });
        }
      }, 5000);
    });

    ws.on("error", (error: Error) => {
      console.error("[WebSocket] Error:", error);
    });

    // Send welcome message
    ws.send(
      JSON.stringify({
        type: "welcome",
        message: "Connected to parking system",
        timestamp: new Date().toISOString(),
      })
    );
  });

  return wss;
}
