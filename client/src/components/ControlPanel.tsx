import { useState } from "react";
import { motion } from "framer-motion";
import { Card } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { trpc } from "@/lib/trpc";
import { toast } from "sonner";
import { Lock, Unlock, RotateCcw, Zap, AlertCircle } from "lucide-react";

interface ControlPanelProps {
  onRefresh?: () => void;
}

export default function ControlPanel({ onRefresh }: ControlPanelProps) {
  const [activeButton, setActiveButton] = useState<string | null>(null);

  // tRPC mutations
  const gateControl = trpc.parking.controlGate.useMutation();
  const barrierControl = trpc.parking.controlBarrier.useMutation();
  const systemReset = trpc.parking.systemReset.useMutation();

  const handleGateOpen = async () => {
    setActiveButton("gate-open");
    try {
      await gateControl.mutateAsync({ action: "open" });
      toast.success("Gate opened successfully");
      onRefresh?.();
    } catch (error) {
      toast.error("Failed to open gate");
    } finally {
      setActiveButton(null);
    }
  };

  const handleGateClose = async () => {
    setActiveButton("gate-close");
    try {
      await gateControl.mutateAsync({ action: "close" });
      toast.success("Gate closed successfully");
      onRefresh?.();
    } catch (error) {
      toast.error("Failed to close gate");
    } finally {
      setActiveButton(null);
    }
  };

  const handleBarrierControl = async (slotNumber: number, action: "open" | "close") => {
    setActiveButton(`barrier-${slotNumber}`);
    try {
      await barrierControl.mutateAsync({ slotNumber, action });
      toast.success(`Barrier ${slotNumber} ${action}ed successfully`);
      onRefresh?.();
    } catch (error) {
      toast.error(`Failed to ${action} barrier ${slotNumber}`);
    } finally {
      setActiveButton(null);
    }
  };

  const handleSystemReset = async () => {
    setActiveButton("reset");
    try {
      await systemReset.mutateAsync();
      toast.success("System reset successfully");
      onRefresh?.();
    } catch (error) {
      toast.error("Failed to reset system");
    } finally {
      setActiveButton(null);
    }
  };

  const controls = [
    {
      id: "gate-open",
      label: "Open Gate",
      icon: Unlock,
      color: "from-green-600 to-green-700",
      hoverColor: "hover:from-green-500 hover:to-green-600",
      action: handleGateOpen,
      loading: gateControl.isPending && activeButton === "gate-open",
    },
    {
      id: "gate-close",
      label: "Close Gate",
      icon: Lock,
      color: "from-red-600 to-red-700",
      hoverColor: "hover:from-red-500 hover:to-red-600",
      action: handleGateClose,
      loading: gateControl.isPending && activeButton === "gate-close",
    },
    {
      id: "barrier-1",
      label: "Barrier 1",
      icon: Zap,
      color: "from-blue-600 to-blue-700",
      hoverColor: "hover:from-blue-500 hover:to-blue-600",
      action: () => handleBarrierControl(1, "open"),
      loading: barrierControl.isPending && activeButton === "barrier-1",
    },
    {
      id: "barrier-2",
      label: "Barrier 2",
      icon: Zap,
      color: "from-purple-600 to-purple-700",
      hoverColor: "hover:from-purple-500 hover:to-purple-600",
      action: () => handleBarrierControl(2, "open"),
      loading: barrierControl.isPending && activeButton === "barrier-2",
    },
    {
      id: "reset",
      label: "System Reset",
      icon: RotateCcw,
      color: "from-orange-600 to-orange-700",
      hoverColor: "hover:from-orange-500 hover:to-orange-600",
      action: handleSystemReset,
      loading: systemReset.isPending && activeButton === "reset",
    },
  ];

  return (
    <Card className="bg-slate-800 border-slate-700 p-6">
      <h3 className="text-lg font-semibold text-white mb-4 flex items-center gap-2">
        <AlertCircle className="w-5 h-5 text-orange-400" />
        System Controls
      </h3>

      <div className="grid grid-cols-1 gap-3">
        {controls.map((control) => {
          const Icon = control.icon;
          return (
            <motion.button
              key={control.id}
              whileHover={{ scale: 1.02 }}
              whileTap={{ scale: 0.98 }}
              onClick={control.action}
              disabled={control.loading}
              className={`relative w-full py-3 px-4 rounded-lg font-semibold text-white transition-all duration-300 flex items-center justify-center gap-2 bg-gradient-to-r ${control.color} ${control.hoverColor} disabled:opacity-50 disabled:cursor-not-allowed shadow-lg`}
            >
              {control.loading ? (
                <motion.div
                  animate={{ rotate: 360 }}
                  transition={{ duration: 1, repeat: Infinity, ease: "linear" }}
                >
                  <Icon className="w-5 h-5" />
                </motion.div>
              ) : (
                <Icon className="w-5 h-5" />
              )}
              <span>{control.label}</span>
            </motion.button>
          );
        })}
      </div>

      {/* Info Text */}
      <p className="text-xs text-slate-400 mt-4 text-center">
        Use these controls to manage the parking system hardware
      </p>
    </Card>
  );
}
