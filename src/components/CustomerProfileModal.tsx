import React from 'react';
import { useCanteen } from '../context/CanteenContext';
import {
  User,
  Mail,
  GraduationCap,
  Calendar,
  LogOut,
  X,
  Receipt,
  Sparkles,
} from 'lucide-react';

interface CustomerProfileModalProps {
  isOpen: boolean;
  onClose: () => void;
  onLogout: () => void;
  onViewOrderHistory: () => void;
}

export const CustomerProfileModal: React.FC<CustomerProfileModalProps> = ({
  isOpen,
  onClose,
  onLogout,
  onViewOrderHistory,
}) => {
  const { currentUser, orders } = useCanteen();

  if (!isOpen || !currentUser) return null;

  const myOrders = orders.filter((o) => o.userId === currentUser.userId);
  const totalSpent = myOrders.reduce((sum, o) => sum + o.totalAmount, 0);

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/60 backdrop-blur-xs animate-in fade-in duration-200">
      <div className="relative w-full max-w-sm bg-white rounded-3xl shadow-2xl overflow-hidden border border-slate-100 animate-in zoom-in-95 duration-200">
        <div className="p-6 bg-slate-900 text-white relative text-center">
          <button
            onClick={onClose}
            className="absolute top-4 right-4 p-1 rounded-full bg-white/10 hover:bg-white/20 text-white transition cursor-pointer"
          >
            <X className="w-5 h-5" />
          </button>
          <div className="w-16 h-16 rounded-2xl bg-teal-500/20 text-teal-300 flex items-center justify-center mx-auto mb-3 border border-teal-500/30">
            <GraduationCap className="w-8 h-8" />
          </div>
          <h3 className="text-lg font-bold">{currentUser.name}</h3>
          <p className="text-xs text-slate-400 mt-0.5">{currentUser.email}</p>
          <span className="inline-block mt-2 text-[10px] uppercase font-bold tracking-wider bg-teal-500/20 text-teal-300 px-2.5 py-0.5 rounded-full border border-teal-500/30">
            Verified Student
          </span>
        </div>

        <div className="p-6 space-y-4">
          <div className="grid grid-cols-2 gap-3">
            <div className="p-3 bg-slate-50 rounded-2xl border border-slate-100 text-center">
              <span className="text-[10px] text-slate-400 uppercase font-bold block">
                Orders Placed
              </span>
              <span className="text-xl font-bold font-mono text-slate-800">
                {myOrders.length}
              </span>
            </div>
            <div className="p-3 bg-slate-50 rounded-2xl border border-slate-100 text-center">
              <span className="text-[10px] text-slate-400 uppercase font-bold block">
                Total Spent
              </span>
              <span className="text-xl font-bold font-mono text-teal-600">
                ₹{totalSpent.toFixed(0)}
              </span>
            </div>
          </div>

          <div className="space-y-2 text-xs">
            <div className="flex items-center gap-2 text-slate-600 p-2.5 bg-slate-50 rounded-xl">
              <Calendar className="w-4 h-4 text-slate-400" />
              <span>Joined: {new Date(currentUser.createdAt).toLocaleDateString()}</span>
            </div>
            <div className="flex items-center gap-2 text-slate-600 p-2.5 bg-slate-50 rounded-xl">
              <Sparkles className="w-4 h-4 text-teal-500" />
              <span>Counter Pickup Pass: Activated</span>
            </div>
          </div>

          <div className="space-y-2 pt-2">
            <button
              onClick={() => {
                onClose();
                onViewOrderHistory();
              }}
              className="w-full py-2.5 bg-slate-100 hover:bg-slate-200 text-slate-800 rounded-xl text-xs font-semibold transition cursor-pointer flex items-center justify-center gap-1.5"
            >
              <Receipt className="w-4 h-4 text-slate-500" />
              View My Order Receipts
            </button>
            <button
              onClick={() => {
                onLogout();
                onClose();
              }}
              className="w-full py-2.5 bg-rose-50 hover:bg-rose-100 text-rose-700 rounded-xl text-xs font-semibold transition cursor-pointer flex items-center justify-center gap-1.5"
            >
              <LogOut className="w-4 h-4 text-rose-500" />
              Sign Out
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};
