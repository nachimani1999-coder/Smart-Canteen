import React, { useEffect } from 'react';
import { Order } from '../types';
import { fireConfetti } from '../utils/confetti';
import {
  CheckCircle,
  Clock,
  MapPin,
  Sparkles,
  Receipt,
  ArrowRight,
  ShieldCheck,
  X,
} from 'lucide-react';

interface OrderConfirmationModalProps {
  order: Order | null;
  isOpen: boolean;
  onClose: () => void;
  onViewLiveQueue: () => void;
}

export const OrderConfirmationModal: React.FC<OrderConfirmationModalProps> = ({
  order,
  isOpen,
  onClose,
  onViewLiveQueue,
}) => {
  useEffect(() => {
    if (isOpen) {
      fireConfetti();
    }
  }, [isOpen]);

  if (!isOpen || !order) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/60 backdrop-blur-xs animate-in fade-in duration-200">
      <div className="relative w-full max-w-lg bg-white rounded-3xl shadow-2xl overflow-hidden border border-slate-100 animate-in zoom-in-95 duration-200">
        {/* Top Banner */}
        <div className="bg-gradient-to-r from-teal-600 to-emerald-600 text-white p-6 text-center relative">
          <button
            onClick={onClose}
            className="absolute top-4 right-4 p-1 rounded-full bg-white/10 hover:bg-white/20 text-white transition cursor-pointer"
          >
            <X className="w-5 h-5" />
          </button>
          <div className="w-14 h-14 bg-white/20 rounded-2xl flex items-center justify-center mx-auto mb-2 backdrop-blur-xs">
            <CheckCircle className="w-8 h-8 text-white" />
          </div>
          <h3 className="text-xl font-black tracking-tight">Order Confirmed!</h3>
          <p className="text-teal-100 text-xs mt-1">
            Sent immediately to the kitchen staff display
          </p>
        </div>

        {/* Content Body */}
        <div className="p-6 space-y-5">
          {/* Main Token Badge Card */}
          <div className="bg-slate-900 text-white rounded-2xl p-5 text-center relative overflow-hidden shadow-lg">
            <div className="absolute top-0 right-0 p-3 opacity-10">
              <Sparkles className="w-24 h-24" />
            </div>
            <span className="text-[11px] font-bold uppercase tracking-widest text-teal-400 block mb-1">
              Your Official Pickup Token
            </span>
            <div className="text-5xl font-mono font-black text-amber-400 tracking-wider my-1 drop-shadow-sm">
              {order.tokenNumber}
            </div>
            <div className="mt-2 inline-flex items-center gap-1.5 bg-white/10 px-3 py-1 rounded-full text-xs text-slate-200">
              <MapPin className="w-3.5 h-3.5 text-teal-400" />
              <span>Collect at <strong>Canteen Counter</strong> when called</span>
            </div>
          </div>

          {/* Quick Metrics Grid */}
          <div className="grid grid-cols-2 gap-3">
            <div className="p-3.5 bg-sky-50 rounded-2xl border border-sky-100">
              <div className="flex items-center gap-2 text-sky-700 text-xs font-semibold mb-1">
                <Clock className="w-4 h-4" />
                <span>Estimated Wait</span>
              </div>
              <div className="text-xl font-black text-sky-950 font-mono">
                ~{order.estimatedWaitMinutes} mins
              </div>
              <span className="text-[10px] text-sky-500">
                ETA: {order.expectedReadyTime || 'Ready soon'}
              </span>
            </div>

            <div className="p-3.5 bg-emerald-50 rounded-2xl border border-emerald-100">
              <div className="flex items-center gap-2 text-emerald-700 text-xs font-semibold mb-1">
                <ShieldCheck className="w-4 h-4" />
                <span>Payment Verified</span>
              </div>
              <div className="text-xl font-black text-emerald-950 font-mono">
                ₹{order.totalAmount.toFixed(2)}
              </div>
              <span className="text-[10px] text-emerald-600 truncate block">
                Ref: {order.transactionReference.slice(0, 15)}...
              </span>
            </div>
          </div>

          {/* Items Summary */}
          <div className="p-4 bg-slate-50 rounded-2xl border border-slate-100">
            <div className="flex items-center justify-between text-xs font-semibold text-slate-700 mb-2">
              <span className="flex items-center gap-1.5">
                <Receipt className="w-3.5 h-3.5 text-teal-600" />
                Items ({order.items.reduce((acc, i) => acc + i.quantity, 0)})
              </span>
              <span className="text-slate-400 font-mono text-[11px]">#{order.orderId.slice(-6)}</span>
            </div>
            <div className="space-y-1.5 max-h-32 overflow-y-auto">
              {order.items.map((it, idx) => (
                <div key={idx} className="flex justify-between text-xs text-slate-600">
                  <span>
                    {it.quantity}x {it.name}
                  </span>
                  <span className="font-mono">₹{(it.price * it.quantity).toFixed(2)}</span>
                </div>
              ))}
            </div>
          </div>

          {/* Action Buttons */}
          <div className="flex gap-3 pt-1">
            <button
              onClick={() => {
                onClose();
                onViewLiveQueue();
              }}
              className="flex-1 py-3 bg-teal-600 hover:bg-teal-700 text-white rounded-2xl font-bold text-xs shadow-lg shadow-teal-600/20 transition flex items-center justify-center gap-1.5 cursor-pointer"
            >
              Track Live Queue Position
              <ArrowRight className="w-4 h-4" />
            </button>
            <button
              onClick={onClose}
              className="px-4 py-3 bg-slate-100 hover:bg-slate-200 text-slate-700 rounded-2xl font-semibold text-xs transition cursor-pointer"
            >
              Done
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};
