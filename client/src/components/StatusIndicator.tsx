import { motion } from "framer-motion";

interface StatusIndicatorProps {
  freeSlots: number;
}

export default function StatusIndicator({ freeSlots }: StatusIndicatorProps) {
  const getStatusColor = () => {
    switch (freeSlots) {
      case 3:
        return { bg: "bg-green-500", text: "Green", shadow: "shadow-green-500/50" };
      case 2:
        return { bg: "bg-yellow-500", text: "Yellow", shadow: "shadow-yellow-500/50" };
      case 1:
        return { bg: "bg-orange-500", text: "Orange", shadow: "shadow-orange-500/50" };
      case 0:
        return { bg: "bg-red-500", text: "Red", shadow: "shadow-red-500/50" };
      default:
        return { bg: "bg-slate-500", text: "Gray", shadow: "shadow-slate-500/50" };
    }
  };

  const status = getStatusColor();

  return (
    <div className="flex flex-col items-center gap-3">
      {/* RGB LED Indicator */}
      <motion.div
        animate={{
          scale: [1, 1.1, 1],
        }}
        transition={{
          duration: 2,
          repeat: Infinity,
          repeatType: "loop",
        }}
        className={`w-16 h-16 rounded-full ${status.bg} shadow-lg ${status.shadow} flex items-center justify-center border-4 border-slate-700`}
      >
        <div className="w-12 h-12 rounded-full bg-white/20 flex items-center justify-center">
          <div className="w-8 h-8 rounded-full bg-white/40"></div>
        </div>
      </motion.div>

      {/* Status Label */}
      <div className="text-center">
        <p className="text-xs font-semibold text-slate-400 uppercase tracking-widest">Status</p>
        <p className={`text-sm font-bold mt-1 ${
          freeSlots === 3 ? "text-green-400" :
          freeSlots === 2 ? "text-yellow-400" :
          freeSlots === 1 ? "text-orange-400" :
          "text-red-400"
        }`}>
          {status.text}
        </p>
      </div>

      {/* Capacity Bar */}
      <div className="w-full mt-2">
        <div className="flex gap-1">
          {[1, 2, 3].map((i) => (
            <motion.div
              key={i}
              animate={{
                opacity: i <= freeSlots ? 1 : 0.3,
              }}
              transition={{ duration: 0.3 }}
              className={`flex-1 h-2 rounded-full ${
                i <= freeSlots
                  ? freeSlots === 3
                    ? "bg-green-500"
                    : freeSlots === 2
                    ? "bg-yellow-500"
                    : freeSlots === 1
                    ? "bg-orange-500"
                    : "bg-red-500"
                  : "bg-slate-700"
              }`}
            ></motion.div>
          ))}
        </div>
      </div>
    </div>
  );
}
