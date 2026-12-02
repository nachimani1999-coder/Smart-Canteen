import React, { useState } from 'react';
import { useCanteen } from '../context/CanteenContext';
import {
  UtensilsCrossed,
  ShoppingBag,
  Bell,
  User,
  ChefHat,
  Clock,
  Sparkles,
  Receipt,
  Users,
} from 'lucide-react';
import { NotificationTray } from './NotificationTray';

interface NavbarProps {
  onOpenCart: () => void;
  onOpenAuth: () => void;
  onOpenProfile: () => void;
  onViewLiveQueue: () => void;
  onViewOrderHistory: () => void;
  onSwitchToChefPortal: () => void;
  onSwitchToCustomerPortal: () => void;
}

export const Navbar: React.FC<NavbarProps> = ({
  onOpenCart,
  onOpenAuth,
  onOpenProfile,
  onViewLiveQueue,
  onViewOrderHistory,
  onSwitchToChefPortal,
  onSwitchToCustomerPortal,
}) => {
  const {
    currentUser,
    cart,
    unreadNotificationsCount,
    activePortal,
    queueStatus,
    loginDemoUser,
  } = useCanteen();

  const [isNotifOpen, setIsNotifOpen] = useState(false);

  const totalCartCount = cart.reduce((sum, ci) => sum + ci.quantity, 0);

  return (
    <>
      {/* Hackathon Judge Demo Bar */}
      <div className="bg-slate-900 text-slate-300 px-4 py-2 text-xs border-b border-slate-800">
        <div className="max-w-7xl mx-auto flex flex-wrap items-center justify-between gap-2">
          <div className="flex items-center gap-2">
            <span className="flex items-center gap-1.5 font-bold text-amber-400">
              <Sparkles className="w-3.5 h-3.5" />
              <span>Hackathon Demo Switch:</span>
            </span>
            <span className="hidden sm:inline text-slate-400">
              Test full customer & chef workflow in 1-click:
            </span>
          </div>

          <div className="flex items-center gap-2">
            <button
              onClick={() => {
                loginDemoUser('customer');
                onSwitchToCustomerPortal();
              }}
              className={`px-2.5 py-1 rounded-lg font-bold text-[11px] transition cursor-pointer ${
                activePortal === 'customer'
                  ? 'bg-teal-500 text-slate-950 shadow-xs'
                  : 'bg-slate-800 hover:bg-slate-700 text-slate-300'
              }`}
            >
              🎓 Student Mode (Rahul)
            </button>
            <button
              onClick={() => {
                loginDemoUser('chef');
                onSwitchToChefPortal();
              }}
              className={`px-2.5 py-1 rounded-lg font-bold text-[11px] transition cursor-pointer ${
                activePortal === 'chef'
                  ? 'bg-amber-500 text-slate-950 shadow-xs'
                  : 'bg-slate-800 hover:bg-slate-700 text-slate-300'
              }`}
            >
              👨‍🍳 Chef Mode (Ramesh)
            </button>
          </div>
        </div>
      </div>

      {/* Main Navbar */}
      <nav className="bg-white/95 backdrop-blur-md sticky top-0 z-30 border-b border-slate-100 shadow-2xs">
        <div className="max-w-7xl mx-auto px-4 sm:px-8 py-3.5 flex items-center justify-between gap-4">
          {/* Logo & Brand */}
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-2xl bg-teal-600 text-white flex items-center justify-center shadow-md shadow-teal-600/20">
              <UtensilsCrossed className="w-5 h-5" />
            </div>
            <div>
              <div className="flex items-center gap-2">
                <span className="font-black text-slate-900 text-base tracking-tight">
                  Smart Canteen
                </span>
                <span className="hidden md:inline-block text-[10px] uppercase font-bold tracking-wider bg-teal-100 text-teal-800 px-2 py-0.5 rounded-full">
                  Queue Predictor
                </span>
              </div>
              <p className="text-[11px] text-slate-500 hidden sm:block">
                Digital Tokens • Live Queue • Counter Pickup
              </p>
            </div>
          </div>

          {/* Navigation Actions */}
          <div className="flex items-center gap-2 sm:gap-3">
            {/* Live Queue Button */}
            <button
              onClick={onViewLiveQueue}
              className="flex items-center gap-1.5 px-3 py-2 rounded-xl bg-slate-50 hover:bg-slate-100 text-slate-700 text-xs font-semibold border border-slate-200 transition cursor-pointer"
            >
              <Clock className="w-4 h-4 text-teal-600" />
              <span className="hidden sm:inline">Live Queue</span>
              <span className="bg-teal-100 text-teal-800 text-[10px] font-mono font-bold px-1.5 py-0.2 rounded-full">
                {queueStatus.totalActiveOrders}
              </span>
            </button>

            {/* Order History */}
            {currentUser && (
              <button
                onClick={onViewOrderHistory}
                className="hidden md:flex items-center gap-1.5 px-3 py-2 rounded-xl bg-slate-50 hover:bg-slate-100 text-slate-700 text-xs font-semibold border border-slate-200 transition cursor-pointer"
              >
                <Receipt className="w-4 h-4 text-slate-500" />
                <span>Orders</span>
              </button>
            )}

            {/* Cart Trigger Button */}
            <button
              onClick={onOpenCart}
              className="relative p-2.5 rounded-xl bg-teal-50 hover:bg-teal-100 text-teal-800 transition cursor-pointer"
              title="View Cart"
            >
              <ShoppingBag className="w-5 h-5 text-teal-700" />
              {totalCartCount > 0 && (
                <span className="absolute -top-1 -right-1 bg-amber-500 text-slate-950 text-[10px] font-black w-5 h-5 rounded-full flex items-center justify-center shadow-xs animate-in zoom-in">
                  {totalCartCount}
                </span>
              )}
            </button>

            {/* Notifications Bell */}
            <div className="relative">
              <button
                onClick={() => setIsNotifOpen(!isNotifOpen)}
                className="relative p-2.5 rounded-xl hover:bg-slate-100 text-slate-600 transition cursor-pointer"
                title="Notifications"
              >
                <Bell className="w-5 h-5" />
                {unreadNotificationsCount > 0 && (
                  <span className="absolute 1.5 top-1.5 right-1.5 w-2.5 h-2.5 bg-rose-500 rounded-full ring-2 ring-white"></span>
                )}
              </button>
              <NotificationTray isOpen={isNotifOpen} onClose={() => setIsNotifOpen(false)} />
            </div>

            {/* User Profile or Login */}
            {currentUser ? (
              <button
                onClick={onOpenProfile}
                className="flex items-center gap-2 pl-2 pr-3 py-1.5 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-800 text-xs font-semibold transition cursor-pointer"
              >
                <div className="w-6 h-6 rounded-lg bg-teal-600 text-white flex items-center justify-center font-bold text-[11px]">
                  {currentUser.name.charAt(0).toUpperCase()}
                </div>
                <span className="hidden sm:inline max-w-28 truncate">{currentUser.name}</span>
              </button>
            ) : (
              <button
                onClick={onOpenAuth}
                className="px-4 py-2 rounded-xl bg-teal-600 hover:bg-teal-700 text-white text-xs font-bold shadow-md shadow-teal-600/20 transition cursor-pointer"
              >
                Student Login
              </button>
            )}

            {/* Chef Portal Switch Button */}
            <button
              onClick={onSwitchToChefPortal}
              className="p-2 sm:px-3 sm:py-2 rounded-xl bg-slate-900 hover:bg-slate-800 text-amber-400 text-xs font-bold transition flex items-center gap-1.5 cursor-pointer shadow-xs"
              title="Open Kitchen Staff Portal"
            >
              <ChefHat className="w-4 h-4 text-amber-400" />
              <span className="hidden lg:inline">Chef Portal</span>
            </button>
          </div>
        </div>
      </nav>
    </>
  );
};
