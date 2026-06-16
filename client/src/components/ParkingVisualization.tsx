import { motion } from "framer-motion";
import { Car } from "lucide-react";

interface ParkingSlot {
  id: number;
  occupied: boolean;
  number: number;
}

interface ParkingVisualizationProps {
  slots: ParkingSlot[];
}

export default function ParkingVisualization({ slots }: ParkingVisualizationProps) {
  return (
    <div className="flex justify-center items-center gap-8 py-8">
      {slots.map((slot) => (
        <motion.div
          key={slot.id}
          initial={{ scale: 0.9, opacity: 0 }}
          animate={{ scale: 1, opacity: 1 }}
          transition={{ duration: 0.3 }}
          className="flex flex-col items-center"
        >
          {/* Slot Container */}
          <motion.div
            animate={{
              backgroundColor: slot.occupied ? "#ef4444" : "#10b981",
              boxShadow: slot.occupied
                ? "0 0 20px rgba(239, 68, 68, 0.5)"
                : "0 0 20px rgba(16, 185, 129, 0.5)",
            }}
            transition={{ duration: 0.5 }}
            className="w-24 h-32 rounded-lg border-2 border-slate-600 flex items-center justify-center relative overflow-hidden"
          >
            {/* Slot Background Pattern */}
            <div className="absolute inset-0 opacity-10">
              <div className="absolute inset-0 bg-gradient-to-b from-white to-transparent"></div>
            </div>

            {/* Car Icon or Empty State */}
            <motion.div
              animate={{ scale: slot.occupied ? 1 : 0.5 }}
              transition={{ duration: 0.3 }}
            >
              {slot.occupied ? (
                <Car className="w-12 h-12 text-white" />
              ) : (
                <div className="text-3xl text-white opacity-50">−</div>
              )}
            </motion.div>
          </motion.div>

          {/* Slot Number */}
          <div className="mt-3 text-center">
            <p className="text-sm font-semibold text-slate-300">Slot {slot.number}</p>
            <p className="text-xs text-slate-500 mt-1">
              {slot.occupied ? "Occupied" : "Available"}
            </p>
          </div>

          {/* Status Indicator Dot */}
          <motion.div
            animate={{
              backgroundColor: slot.occupied ? "#ef4444" : "#10b981",
              scale: slot.occupied ? 1.2 : 1,
            }}
            transition={{ duration: 0.5 }}
            className="w-3 h-3 rounded-full mt-2"
          ></motion.div>
        </motion.div>
      ))}
    </div>
  );
}
