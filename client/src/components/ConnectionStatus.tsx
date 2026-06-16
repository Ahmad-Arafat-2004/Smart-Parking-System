import { motion } from "framer-motion";
import { Wifi, WifiOff } from "lucide-react";

interface ConnectionStatusProps {
  isConnected: boolean;
  lastUpdate: Date | null;
}

export default function ConnectionStatus({ isConnected, lastUpdate }: ConnectionStatusProps) {
  return (
    <motion.div
      animate={{
        backgroundColor: isConnected ? "rgba(16, 185, 129, 0.1)" : "rgba(239, 68, 68, 0.1)",
        borderColor: isConnected ? "rgba(16, 185, 129, 0.3)" : "rgba(239, 68, 68, 0.3)",
      }}
      transition={{ duration: 0.5 }}
      className="flex items-center gap-3 px-4 py-3 rounded-lg border-2 backdrop-blur-sm"
    >
      <motion.div
        animate={{
          scale: isConnected ? [1, 1.2, 1] : 1,
        }}
        transition={{
          duration: 2,
          repeat: isConnected ? Infinity : 0,
          repeatType: "loop",
        }}
      >
        {isConnected ? (
          <Wifi className="w-5 h-5 text-green-400" />
        ) : (
          <WifiOff className="w-5 h-5 text-red-400" />
        )}
      </motion.div>

      <div>
        <p className={`text-sm font-semibold ${isConnected ? "text-green-400" : "text-red-400"}`}>
          {isConnected ? "Connected" : "Disconnected"}
        </p>
        <p className="text-xs text-slate-400">
          {lastUpdate ? `${lastUpdate.toLocaleTimeString()}` : "No data"}
        </p>
      </div>

      {/* Pulse Animation */}
      {isConnected && (
        <motion.div
          animate={{
            scale: [1, 1.5],
            opacity: [1, 0],
          }}
          transition={{
            duration: 1.5,
            repeat: Infinity,
            repeatType: "loop",
          }}
          className="absolute inset-0 rounded-lg border-2 border-green-400"
          style={{ pointerEvents: "none" }}
        ></motion.div>
      )}
    </motion.div>
  );
}
