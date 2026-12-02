import React, { useEffect } from 'react';
import { useCanteen } from '../context/CanteenContext';
import { fireConfetti } from '../utils/confetti';
import { CheckCircle2, MapPin, Sparkles, X } from 'lucide-react';

export const OrderReadyToast: React.FC = () => {
  const { activeReadyOrderNotice, dismissReadyNotice } = useCanteen();

  useEffect(() => {
    if (activeReadyOrderNotice) {
      fireConfetti();
    }
  }, [activeReadyOrderNotice]);

  if (!activeReadyOrderNotice) return null;

  return (
    <div className="fixed bottom-6 right-6 max-w-md w-full bg-slate-900 text-white rounded-2xl p-5 shadow-2xl border-2 border-emerald-500 z-50 animate-in fade-in slide-in-from-bottom-5 duration-300">
      <div className="flex items-start justify-between gap-3">
        <div className="p-3 bg-emerald-500/20 text-emerald-400 rounded-xl">
          <CheckCircle2 className="w-8 h-8" />
        </div>
        <div className="flex-1">
          <div className="flex items-center gap-2">
            <span className="text-xs font-bold uppercase tracking-wider bg-emerald-500/30 text-emerald-300 px-2 py-0.5 rounded-full">
              Order Ready
            </span>
            <Sparkles className="w-4 h-4 text-amber-300 animate-spin" />
          </div>
          <h3 className="text-lg font-bold text-white mt-1">
            Your Order is Ready for Pickup!
          </h3>
          <p className="text-sm text-slate-300 mt-1">
            Please proceed to the pickup counter with your token.
          </p>

          <div className="mt-3 flex items-center gap-3 bg-white/10 rounded-xl p-3 border border-white/10">
            <div>
              <span className="text-[10px] text-slate-400 uppercase tracking-wider block">
                Token Number
              </span>
              <span className="text-2xl font-mono font-black text-amber-400 tracking-wider">
                {activeReadyOrderNotice.tokenNumber}
              </span>
            </div>
            <div className="h-8 w-px bg-white/20 mx-1"></div>
            <div className="flex items-center gap-1.5 text-xs text-emerald-300">
              <MapPin className="w-4 h-4 shrink-0 text-emerald-400" />
              <span className="font-semibold">Canteen Pickup Counter</span>
            </div>
          </div>
        </div>
        <button
          onClick={dismissReadyNotice}
          className="text-slate-400 hover:text-white transition p-1 cursor-pointer"
        >
          <X className="w-5 h-5" />
        </button>
      </div>

      <div className="mt-4 flex gap-2">
        <button
          onClick={dismissReadyNotice}
          className="w-full py-2.5 bg-emerald-500 hover:bg-emerald-600 font-semibold text-slate-950 rounded-xl transition text-sm cursor-pointer shadow-lg shadow-emerald-500/20"
        >
          Got it! Going to Counter
        </button>
      </div>
    </div>
  );
};
