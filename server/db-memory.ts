/**
 * In-Memory Database for Local Development
 * 
 * This module provides in-memory storage for parking data.
 * Perfect for local development without needing a real database.
 * Data is stored in RAM and lost when the server restarts.
 */

interface ParkingStatus {
  freeSlots: number;
  slot1Occupied: number;
  slot2Occupied: number;
  slot3Occupied: number;
  curtainClosed: number;
  gateOpen: number;
  barrier1Open: number;
  barrier2Open: number;
  barrier3Open: number;
  esp32Connected: number;
}

interface ParkingEvent {
  id: number;
  eventType: string;
  slotNumber?: number;
  description?: string;
  createdAt: Date;
}

// In-memory storage
let parkingStatus: ParkingStatus = {
  freeSlots: 3,
  slot1Occupied: 0,
  slot2Occupied: 0,
  slot3Occupied: 0,
  curtainClosed: 1,
  gateOpen: 0,
  barrier1Open: 0,
  barrier2Open: 0,
  barrier3Open: 0,
  esp32Connected: 0,
};

let parkingEvents: ParkingEvent[] = [];
let eventIdCounter = 1;

/**
 * Get current parking status
 */
export async function getParkingStatus(): Promise<ParkingStatus | null> {
  console.log("[Memory DB] Getting parking status");
  return { ...parkingStatus };
}

/**
 * Update parking status
 */
export async function updateParkingStatus(
  updates: Partial<ParkingStatus>
): Promise<ParkingStatus | null> {
  console.log("[Memory DB] Updating parking status:", updates);
  
  parkingStatus = {
    ...parkingStatus,
    ...updates,
  };
  
  return { ...parkingStatus };
}

/**
 * Add a parking event
 */
export async function addParkingEvent(event: {
  eventType: string;
  slotNumber?: number;
  description?: string;
}): Promise<ParkingEvent | null> {
  console.log("[Memory DB] Adding event:", event);
  
  const newEvent: ParkingEvent = {
    id: eventIdCounter++,
    eventType: event.eventType,
    slotNumber: event.slotNumber,
    description: event.description,
    createdAt: new Date(),
  };
  
  parkingEvents.push(newEvent);
  
  // Keep only last 100 events to prevent memory bloat
  if (parkingEvents.length > 100) {
    parkingEvents = parkingEvents.slice(-100);
  }
  
  return newEvent;
}

/**
 * Get parking events
 */
export async function getParkingEvents(limit: number = 20): Promise<ParkingEvent[]> {
  console.log("[Memory DB] Getting parking events, limit:", limit);
  
  // Return the most recent events
  return parkingEvents.slice(-limit).reverse();
}

/**
 * Reset all data
 */
export async function resetAllData(): Promise<void> {
  console.log("[Memory DB] Resetting all data");
  
  parkingStatus = {
    freeSlots: 3,
    slot1Occupied: 0,
    slot2Occupied: 0,
    slot3Occupied: 0,
    curtainClosed: 1,
    gateOpen: 0,
    barrier1Open: 0,
    barrier2Open: 0,
    barrier3Open: 0,
    esp32Connected: 0,
  };
  
  parkingEvents = [];
  eventIdCounter = 1;
}

/**
 * Get memory usage info
 */
export function getMemoryInfo(): {
  statusSize: number;
  eventsCount: number;
  totalEvents: number;
} {
  return {
    statusSize: JSON.stringify(parkingStatus).length,
    eventsCount: parkingEvents.length,
    totalEvents: eventIdCounter - 1,
  };
}

console.log("[Memory DB] In-memory database initialized");
console.log("[Memory DB] Data will be stored in RAM and lost on server restart");
console.log("[Memory DB] Perfect for local development and testing!");
