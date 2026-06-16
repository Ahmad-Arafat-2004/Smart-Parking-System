import { useEffect, useState } from "react";
import { trpc } from "@/lib/trpc";
import { Card } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import ParkingVisualization from "@/components/ParkingVisualization";
import StatusIndicator from "@/components/StatusIndicator";
import ControlPanel from "@/components/ControlPanel";
import ConnectionStatus from "@/components/ConnectionStatus";
import { useParkingWebSocket } from "@/hooks/useParkingWebSocket";

export default function Dashboard() {
  const [lastUpdate, setLastUpdate] = useState<Date | null>(null);

  // WebSocket connection for real-time updates
  const { isConnected } = useParkingWebSocket();

  // Fetch parking status with polling
  const { data: parkingStatus, refetch } = trpc.parking.getStatus.useQuery(undefined, {
    refetchInterval: 2000, // Poll every 2 seconds
  });

  // Update timestamp when data changes
  useEffect(() => {
    if (parkingStatus) {
      setLastUpdate(new Date());
    }
  }, [parkingStatus]);

  const freeSlots = parkingStatus?.freeSlots ?? 3;
  const slot1 = parkingStatus?.slot1Occupied ?? 0;
  const slot2 = parkingStatus?.slot2Occupied ?? 0;
  const slot3 = parkingStatus?.slot3Occupied ?? 0;
  const curtainClosed = parkingStatus?.curtainClosed ?? 1;

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-900 via-slate-800 to-slate-900 p-6">
      {/* Header */}
      <div className="max-w-7xl mx-auto mb-8">
        <div className="flex items-center justify-between mb-6">
          <div>
            <h1 className="text-4xl font-bold text-white mb-2">Smart Parking System</h1>
            <p className="text-slate-400">Real-time parking management dashboard</p>
          </div>
          <ConnectionStatus isConnected={isConnected} lastUpdate={lastUpdate} />
        </div>
      </div>

      {/* Main Content Grid */}
      <div className="max-w-7xl mx-auto grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Left Column - Parking Visualization */}
        <div className="lg:col-span-2 space-y-6">
          {/* Parking Lot Visualization */}
          <Card className="bg-slate-800 border-slate-700 p-8">
            <h2 className="text-xl font-semibold text-white mb-6">Parking Lot Status</h2>
            <ParkingVisualization
              slots={[
                { id: 1, occupied: slot1 === 1, number: 1 },
                { id: 2, occupied: slot2 === 1, number: 2 },
                { id: 3, occupied: slot3 === 1, number: 3 },
              ]}
            />
          </Card>

          {/* System Status Cards */}
          <div className="grid grid-cols-2 gap-4">
            <Card className="bg-slate-800 border-slate-700 p-6">
              <h3 className="text-sm font-medium text-slate-400 mb-3">Curtain Status</h3>
              <div className="flex items-center justify-between">
                <span className="text-2xl font-bold text-white">
                  {curtainClosed === 1 ? "Closed" : "Open"}
                </span>
                <Badge variant={curtainClosed === 1 ? "secondary" : "default"}>
                  {curtainClosed === 1 ? "🌙" : "☀️"}
                </Badge>
              </div>
            </Card>

            <Card className="bg-slate-800 border-slate-700 p-6">
              <h3 className="text-sm font-medium text-slate-400 mb-3">Gate Status</h3>
              <div className="flex items-center justify-between">
                <span className="text-2xl font-bold text-white">
                  {parkingStatus?.gateOpen === 1 ? "Open" : "Closed"}
                </span>
                <Badge variant={parkingStatus?.gateOpen === 1 ? "default" : "secondary"}>
                  {parkingStatus?.gateOpen === 1 ? "🔓" : "🔒"}
                </Badge>
              </div>
            </Card>
          </div>
        </div>

        {/* Right Column - Status & Controls */}
        <div className="space-y-6">
          {/* Free Slots Status */}
          <Card className="bg-gradient-to-br from-slate-800 to-slate-700 border-slate-600 p-8">
            <h3 className="text-sm font-medium text-slate-400 mb-4">Available Slots</h3>
            <div className="flex items-center justify-between mb-6">
              <div className="text-5xl font-bold text-white">{freeSlots}</div>
              <StatusIndicator freeSlots={freeSlots} />
            </div>
            <div className="text-sm text-slate-400">
              {freeSlots === 0 && <span className="text-red-400">Parking Full</span>}
              {freeSlots === 1 && <span className="text-orange-400">Only 1 slot available</span>}
              {freeSlots === 2 && <span className="text-yellow-400">2 slots available</span>}
              {freeSlots === 3 && <span className="text-green-400">All slots available</span>}
            </div>
          </Card>

          {/* Control Panel */}
          <ControlPanel onRefresh={() => refetch()} />

          {/* Connection Info */}
          <Card className="bg-slate-800 border-slate-700 p-4">
            <div className="flex items-center gap-2 mb-3">
              {isConnected ? (
                <div className="w-4 h-4 rounded-full bg-green-400 animate-pulse"></div>
              ) : (
                <div className="w-4 h-4 rounded-full bg-red-400"></div>
              )}
              <span className="text-sm font-medium text-white">
                ESP32 {isConnected ? "Connected" : "Disconnected"}
              </span>
            </div>
            <p className="text-xs text-slate-400">
              {lastUpdate ? `Last update: ${lastUpdate.toLocaleTimeString()}` : "Waiting for data..."}
            </p>
          </Card>
        </div>
      </div>
    </div>
  );
}
