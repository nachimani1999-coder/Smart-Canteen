import React from 'react';
import { useCanteen } from '../context/CanteenContext';
import {
  Clock,
  MapPin,
  CheckCircle,
  CookingPot,
  Bell,
  Sparkles,
  Users,
  Flame,
  ArrowLeft,
  ChevronRight,
  ShieldCheck,
} from 'lucide-react';

interface LiveQueueViewProps {
  onBack: () => void;
}

export const LiveQueueView: React.FC<LiveQueueViewProps> = ({ onBack }) => {
  const { orders, currentUser, activeCustomerOrder } = useCanteen();

  // Active queue orders (received, accepted, preparing)
  const activeQueue = orders.filter(
    (o) => o.orderStatus === 'received' || o.orderStatus === 'accepted' || o.orderStatus === 'preparing'
  );

  // Ready for pickup orders
  const readyOrders = orders.filter((o) => o.orderStatus === 'ready');

  // Currently preparing orders
  const preparingOrders = orders.filter((o) => o.orderStatus === 'preparing');

  // Completed orders today
  const completedOrders = orders.filter((o) => o.orderStatus === 'completed');

  // Calculate customer queue position & orders ahead
  const customerActiveIndex = activeCustomerOrder
    ? activeQueue.findIndex((o) => o.orderId === activeCustomerOrder.orderId)
    : -1;

  const ordersAheadCount =
    customerActiveIndex >= 0 ? customerActiveIndex : activeCustomerOrder ? 0 : 0;

  return (
    <div className="space-y-6 max-w-6xl mx-auto">
      {/* Top Bar */}
      <div className="flex items-center justify-between">
        <button
          onClick={onBack}
          className="inline-flex items-center gap-1.5 text-xs font-semibold text-slate-600 hover:text-teal-700 bg-white px-3.5 py-2 rounded-xl border border-slate-200 transition cursor-pointer shadow-2xs"
        >
          <ArrowLeft className="w-4 h-4" />
          Back to Menu
        </button>
        <div className="flex items-center gap-2">
          <span className="inline-flex items-center gap-1.5 bg-emerald-50 text-emerald-700 text-xs font-semibold px-3 py-1 rounded-full border border-emerald-200">
            <span className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse"></span>
            Live Kitchen Display System (KDS)
          </span>
        </div>
      </div>

      {/* Customer Tracking Highlight Card (If customer has active order) */}
      {activeCustomerOrder ? (
        <div className="bg-gradient-to-br from-slate-900 via-slate-800 to-[#0c2340] text-white rounded-3xl p-6 sm:p-8 shadow-xl border border-slate-700 relative overflow-hidden">
          <div className="absolute top-0 right-0 p-8 opacity-10 pointer-events-none">
            <Sparkles className="w-48 h-48 text-amber-400" />
          </div>

          <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-6 relative z-10">
            <div className="space-y-2">
              <div className="inline-flex items-center gap-2 bg-amber-400/20 text-amber-300 px-3 py-1 rounded-full text-xs font-semibold border border-amber-400/30">
                <Flame className="w-3.5 h-3.5" />
                <span>Your Order in Real-Time</span>
              </div>
              <h2 className="text-2xl sm:text-3xl font-black tracking-tight text-white">
                Token Tracking Card
              </h2>
              <p className="text-xs sm:text-sm text-slate-300 max-w-md">
                Estimated wait times dynamically update as kitchen stations complete orders ahead.
              </p>
            </div>

            {/* Giant Token Display */}
            <div className="bg-white/10 backdrop-blur-md border border-white/20 p-5 rounded-2xl flex items-center gap-6 min-w-72">
              <div>
                <span className="text-[10px] text-teal-300 uppercase tracking-widest font-bold block">
                  Your Token
                </span>
                <span className="text-4xl sm:text-5xl font-mono font-black text-amber-400 tracking-wider">
                  {activeCustomerOrder.tokenNumber}
                </span>
              </div>
              <div className="h-12 w-px bg-white/20"></div>
              <div>
                <span className="text-[10px] text-slate-300 uppercase tracking-widest font-bold block">
                  Current Status
                </span>
                <span className="text-sm font-bold capitalize text-emerald-300 flex items-center gap-1.5 mt-0.5">
                  <span className="w-2 h-2 rounded-full bg-emerald-400 animate-ping"></span>
                  {activeCustomerOrder.orderStatus}
                </span>
              </div>
            </div>
          </div>

          {/* Stepper Progress Bar */}
          <div className="mt-8 pt-6 border-t border-white/10">
            <div className="grid grid-cols-4 gap-2 text-center">
              {[
                { key: 'received', label: '1. Received' },
                { key: 'accepted', label: '2. Accepted' },
                { key: 'preparing', label: '3. Cooking' },
                { key: 'ready', label: '4. Ready for Pickup' },
              ].map((step, idx) => {
                const stepOrder = ['received', 'accepted', 'preparing', 'ready', 'completed'];
                const currentIdx = stepOrder.indexOf(activeCustomerOrder.orderStatus);
                const isComplete = currentIdx >= idx;
                const isCurrent = activeCustomerOrder.orderStatus === step.key;

                return (
                  <div key={step.key} className="relative">
                    <div
                      className={`h-2 rounded-full transition-all duration-300 ${
                        isComplete ? 'bg-teal-400' : 'bg-slate-700'
                      }`}
                    />
                    <div className="mt-2 text-[11px] font-semibold text-slate-300 flex items-center justify-center gap-1">
                      {isCurrent && (
                        <span className="w-1.5 h-1.5 rounded-full bg-amber-400 animate-ping"></span>
                      )}
                      <span className={isCurrent ? 'text-amber-300 font-bold' : ''}>
                        {step.label}
                      </span>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>

          {/* Detailed Metric Boxes */}
          <div className="mt-6 grid grid-cols-2 sm:grid-cols-4 gap-3 text-xs">
            <div className="p-3 bg-white/5 rounded-xl border border-white/10">
              <span className="text-slate-400 block text-[10px]">Orders Ahead</span>
              <span className="text-lg font-bold text-white font-mono">
                {ordersAheadCount} {ordersAheadCount === 1 ? 'order' : 'orders'}
              </span>
            </div>
            <div className="p-3 bg-white/5 rounded-xl border border-white/10">
              <span className="text-slate-400 block text-[10px]">Estimated Waiting</span>
              <span className="text-lg font-bold text-sky-300 font-mono">
                ~{activeCustomerOrder.estimatedWaitMinutes} mins
              </span>
            </div>
            <div className="p-3 bg-white/5 rounded-xl border border-white/10">
              <span className="text-slate-400 block text-[10px]">Payment Status</span>
              <span className="text-lg font-bold text-emerald-400 flex items-center gap-1">
                <ShieldCheck className="w-4 h-4" /> Paid
              </span>
            </div>
            <div className="p-3 bg-white/5 rounded-xl border border-white/10">
              <span className="text-slate-400 block text-[10px]">Pickup Location</span>
              <span className="text-sm font-bold text-amber-300 flex items-center gap-1">
                <MapPin className="w-3.5 h-3.5" /> Counter
              </span>
            </div>
          </div>
        </div>
      ) : (
        <div className="p-6 bg-slate-50 border border-slate-200 rounded-3xl text-center">
          <p className="text-sm text-slate-600">
            You do not currently have an active order.{' '}
            <button
              onClick={onBack}
              className="font-bold text-teal-600 hover:underline cursor-pointer"
            >
              Order something tasty from the menu
            </button>{' '}
            to get an assigned token!
          </p>
        </div>
      )}

      {/* Airport / Hospital Style Live Digital Token Boards */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        {/* Column 1: Ready for Pickup */}
        <div className="bg-white rounded-3xl p-6 border-2 border-emerald-500 shadow-md">
          <div className="flex items-center justify-between pb-4 border-b border-emerald-100">
            <div className="flex items-center gap-2">
              <span className="p-2 bg-emerald-100 text-emerald-700 rounded-xl">
                <Bell className="w-5 h-5 animate-bounce" />
              </span>
              <div>
                <h3 className="font-bold text-slate-900 text-sm">READY FOR PICKUP</h3>
                <p className="text-[11px] text-slate-500">Collect immediately at Counter</p>
              </div>
            </div>
            <span className="px-2.5 py-1 bg-emerald-100 text-emerald-800 rounded-full text-xs font-bold font-mono">
              {readyOrders.length}
            </span>
          </div>

          <div className="mt-4 space-y-2.5 max-h-96 overflow-y-auto">
            {readyOrders.length === 0 ? (
              <div className="py-12 text-center text-xs text-slate-400">
                No tokens currently ready. Check back in a few minutes!
              </div>
            ) : (
              readyOrders.map((ord) => {
                const isMyToken = currentUser && ord.userId === currentUser.userId;
                return (
                  <div
                    key={ord.orderId}
                    className={`p-3.5 rounded-2xl flex items-center justify-between transition ${
                      isMyToken
                        ? 'bg-emerald-600 text-white shadow-lg ring-4 ring-emerald-200'
                        : 'bg-emerald-50/80 text-emerald-950 border border-emerald-200'
                    }`}
                  >
                    <div className="flex items-center gap-3">
                      <span className="text-2xl font-mono font-black tracking-wider">
                        {ord.tokenNumber}
                      </span>
                      <div>
                        <span className="text-xs font-bold block truncate max-w-36">
                          {ord.customerName}
                        </span>
                        <span className="text-[10px] opacity-80">
                          {ord.items.length} item{ord.items.length > 1 ? 's' : ''}
                        </span>
                      </div>
                    </div>
                    <div className="text-right">
                      <span className="text-[10px] uppercase font-bold tracking-wider px-2 py-0.5 rounded-md bg-white/20">
                        {isMyToken ? 'YOUR TOKEN' : 'COUNTER'}
                      </span>
                    </div>
                  </div>
                );
              })
            )}
          </div>
        </div>

        {/* Column 2: In Kitchen / Cooking Now */}
        <div className="bg-white rounded-3xl p-6 border border-amber-200 shadow-md">
          <div className="flex items-center justify-between pb-4 border-b border-amber-100">
            <div className="flex items-center gap-2">
              <span className="p-2 bg-amber-100 text-amber-700 rounded-xl">
                <CookingPot className="w-5 h-5" />
              </span>
              <div>
                <h3 className="font-bold text-slate-900 text-sm">PREPARING NOW</h3>
                <p className="text-[11px] text-slate-500">Live at Cooking Stations</p>
              </div>
            </div>
            <span className="px-2.5 py-1 bg-amber-100 text-amber-800 rounded-full text-xs font-bold font-mono">
              {preparingOrders.length}
            </span>
          </div>

          <div className="mt-4 space-y-2.5 max-h-96 overflow-y-auto">
            {preparingOrders.length === 0 ? (
              <div className="py-12 text-center text-xs text-slate-400">
                Kitchen stations ready for next batch
              </div>
            ) : (
              preparingOrders.map((ord) => {
                const isMyToken = currentUser && ord.userId === currentUser.userId;
                return (
                  <div
                    key={ord.orderId}
                    className={`p-3.5 rounded-2xl flex items-center justify-between transition ${
                      isMyToken
                        ? 'bg-amber-500 text-slate-950 font-bold shadow-lg ring-4 ring-amber-200'
                        : 'bg-amber-50/70 text-slate-800 border border-amber-200'
                    }`}
                  >
                    <div className="flex items-center gap-3">
                      <span className="text-2xl font-mono font-black tracking-wider text-amber-900">
                        {ord.tokenNumber}
                      </span>
                      <div>
                        <span className="text-xs font-bold block truncate max-w-36">
                          {ord.customerName}
                        </span>
                        <span className="text-[10px] text-slate-500">
                          ETA: ~{ord.estimatedWaitMinutes}m
                        </span>
                      </div>
                    </div>
                    <span className="text-[10px] font-semibold bg-white/70 px-2 py-0.5 rounded-md border border-amber-300">
                      On Stove
                    </span>
                  </div>
                );
              })
            )}
          </div>
        </div>

        {/* Column 3: In Active Queue */}
        <div className="bg-white rounded-3xl p-6 border border-slate-200 shadow-md">
          <div className="flex items-center justify-between pb-4 border-b border-slate-100">
            <div className="flex items-center gap-2">
              <span className="p-2 bg-slate-100 text-slate-700 rounded-xl">
                <Users className="w-5 h-5" />
              </span>
              <div>
                <h3 className="font-bold text-slate-900 text-sm">UPCOMING IN QUEUE</h3>
                <p className="text-[11px] text-slate-500">Awaiting kitchen dispatch</p>
              </div>
            </div>
            <span className="px-2.5 py-1 bg-slate-100 text-slate-700 rounded-full text-xs font-bold font-mono">
              {activeQueue.filter((o) => o.orderStatus !== 'preparing').length}
            </span>
          </div>

          <div className="mt-4 space-y-2.5 max-h-96 overflow-y-auto">
            {activeQueue.filter((o) => o.orderStatus !== 'preparing').length === 0 ? (
              <div className="py-12 text-center text-xs text-slate-400">
                Queue is clear! Fast service guaranteed.
              </div>
            ) : (
              activeQueue
                .filter((o) => o.orderStatus !== 'preparing')
                .map((ord, idx) => {
                  const isMyToken = currentUser && ord.userId === currentUser.userId;
                  return (
                    <div
                      key={ord.orderId}
                      className={`p-3 rounded-2xl flex items-center justify-between ${
                        isMyToken
                          ? 'bg-teal-50 border-2 border-teal-500'
                          : 'bg-slate-50 border border-slate-100'
                      }`}
                    >
                      <div className="flex items-center gap-2.5">
                        <span className="text-xs font-mono font-bold text-slate-400 w-4">
                          #{idx + 1}
                        </span>
                        <span className="text-xl font-mono font-bold text-slate-800">
                          {ord.tokenNumber}
                        </span>
                      </div>
                      <div className="text-right">
                        <span className="text-[10px] text-slate-400 block">Estimated</span>
                        <span className="text-xs font-mono font-bold text-teal-700">
                          ~{ord.estimatedWaitMinutes}m
                        </span>
                      </div>
                    </div>
                  );
                })
            )}
          </div>
        </div>
      </div>
    </div>
  );
};
