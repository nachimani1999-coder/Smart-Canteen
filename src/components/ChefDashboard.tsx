import React, { useState, useMemo } from 'react';
import { useCanteen } from '../context/CanteenContext';
import { Order, OrderStatus } from '../types';
import {
  ChefHat,
  Clock,
  CheckCircle2,
  CookingPot,
  Bell,
  Search,
  Check,
  AlertCircle,
  TrendingUp,
  DollarSign,
  Utensils,
  LogOut,
  Layers,
  Filter,
  Flame,
  Volume2,
} from 'lucide-react';

interface ChefDashboardProps {
  onLogout: () => void;
  onSwitchPortal: () => void;
}

type TabKey = 'new' | 'preparing' | 'ready' | 'completed' | 'menu' | 'analytics';

export const ChefDashboard: React.FC<ChefDashboardProps> = ({
  onLogout,
  onSwitchPortal,
}) => {
  const {
    orders,
    updateOrderStatus,
    menuItems,
    updateMenuItemAvailability,
    updateMenuItemPrepTime,
    currentUser,
  } = useCanteen();

  const [activeTab, setActiveTab] = useState<TabKey>('new');
  const [searchQuery, setSearchQuery] = useState('');

  // Tab filtered orders
  const newOrders = useMemo(
    () => orders.filter((o) => o.orderStatus === 'received'),
    [orders]
  );

  const preparingOrders = useMemo(
    () => orders.filter((o) => o.orderStatus === 'accepted' || o.orderStatus === 'preparing'),
    [orders]
  );

  const readyOrders = useMemo(
    () => orders.filter((o) => o.orderStatus === 'ready'),
    [orders]
  );

  const completedOrders = useMemo(
    () => orders.filter((o) => o.orderStatus === 'completed'),
    [orders]
  );

  // Filter current tab orders by search query
  const displayedOrders = useMemo(() => {
    let list: Order[] = [];
    if (activeTab === 'new') list = newOrders;
    else if (activeTab === 'preparing') list = preparingOrders;
    else if (activeTab === 'ready') list = readyOrders;
    else if (activeTab === 'completed') list = completedOrders;

    if (!searchQuery.trim()) return list;

    const q = searchQuery.toLowerCase();
    return list.filter(
      (o) =>
        o.tokenNumber.toLowerCase().includes(q) ||
        o.customerName.toLowerCase().includes(q) ||
        o.orderId.toLowerCase().includes(q)
    );
  }, [activeTab, newOrders, preparingOrders, readyOrders, completedOrders, searchQuery]);

  // Analytics
  const analytics = useMemo(() => {
    const totalSales = orders.reduce((sum, o) => sum + (o.paymentStatus === 'completed' ? o.totalAmount : 0), 0);
    const totalItemsCooked = orders
      .filter((o) => o.orderStatus === 'completed' || o.orderStatus === 'ready')
      .reduce((sum, o) => sum + o.items.reduce((s, i) => s + i.quantity, 0), 0);
    return {
      totalSales,
      totalOrders: orders.length,
      totalItemsCooked,
      activeQueueCount: newOrders.length + preparingOrders.length,
    };
  }, [orders, newOrders, preparingOrders]);

  return (
    <div className="min-h-screen bg-slate-900 text-slate-100 pb-16">
      {/* Chef Portal Top Header */}
      <header className="bg-slate-950 border-b border-slate-800 sticky top-0 z-30 px-4 sm:px-8 py-3.5">
        <div className="max-w-7xl mx-auto flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-amber-500/20 text-amber-400 flex items-center justify-center border border-amber-500/30">
              <ChefHat className="w-6 h-6" />
            </div>
            <div>
              <div className="flex items-center gap-2">
                <h1 className="text-base font-black text-white tracking-tight">
                  KITCHEN DISPLAY SYSTEM
                </h1>
                <span className="text-[10px] bg-emerald-500/20 text-emerald-300 font-bold px-2 py-0.5 rounded-full border border-emerald-500/30">
                  LIVE SYNC ON
                </span>
              </div>
              <p className="text-xs text-slate-400">
                Logged in as <strong>{currentUser?.name || 'Head Chef'}</strong> • Counter Pickup
              </p>
            </div>
          </div>

          <div className="flex items-center gap-3">
            <button
              onClick={onSwitchPortal}
              className="px-3 py-1.5 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-300 text-xs font-semibold transition cursor-pointer border border-slate-700"
            >
              Customer Portal View
            </button>
            <button
              onClick={onLogout}
              className="p-2 rounded-xl bg-rose-500/20 hover:bg-rose-500/30 text-rose-300 text-xs font-semibold transition cursor-pointer border border-rose-500/30"
              title="Sign Out"
            >
              <LogOut className="w-4 h-4" />
            </button>
          </div>
        </div>
      </header>

      <div className="max-w-7xl mx-auto px-4 sm:px-8 pt-6 space-y-6">
        {/* Quick Kitchen KPI Metrics */}
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
          <div className="bg-slate-800/80 border border-slate-700 rounded-2xl p-4">
            <span className="text-[11px] text-slate-400 uppercase tracking-wider block font-medium">
              New Received
            </span>
            <div className="text-2xl font-black text-rose-400 font-mono mt-1">
              {newOrders.length}
            </div>
            <span className="text-[10px] text-slate-400">Requires acceptance</span>
          </div>

          <div className="bg-slate-800/80 border border-slate-700 rounded-2xl p-4">
            <span className="text-[11px] text-slate-400 uppercase tracking-wider block font-medium">
              Cooking / Preparing
            </span>
            <div className="text-2xl font-black text-amber-400 font-mono mt-1">
              {preparingOrders.length}
            </div>
            <span className="text-[10px] text-slate-400">On kitchen stations</span>
          </div>

          <div className="bg-slate-800/80 border border-slate-700 rounded-2xl p-4">
            <span className="text-[11px] text-slate-400 uppercase tracking-wider block font-medium">
              Ready for Pickup
            </span>
            <div className="text-2xl font-black text-emerald-400 font-mono mt-1">
              {readyOrders.length}
            </div>
            <span className="text-[10px] text-slate-400">At counter waiting</span>
          </div>

          <div className="bg-slate-800/80 border border-slate-700 rounded-2xl p-4">
            <span className="text-[11px] text-slate-400 uppercase tracking-wider block font-medium">
              Today's Revenue
            </span>
            <div className="text-2xl font-black text-teal-400 font-mono mt-1">
              ₹{analytics.totalSales.toFixed(0)}
            </div>
            <span className="text-[10px] text-slate-400">{orders.length} total orders</span>
          </div>
        </div>

        {/* Tab Navigation & Search Bar */}
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 bg-slate-950 p-2 rounded-2xl border border-slate-800">
          <div className="flex items-center gap-1.5 overflow-x-auto pb-1 md:pb-0 scrollbar-none">
            <button
              onClick={() => setActiveTab('new')}
              className={`px-4 py-2 rounded-xl text-xs font-bold transition whitespace-nowrap cursor-pointer flex items-center gap-2 ${
                activeTab === 'new'
                  ? 'bg-rose-500 text-white shadow-md'
                  : 'text-slate-400 hover:text-white'
              }`}
            >
              <span>1. New Orders</span>
              {newOrders.length > 0 && (
                <span className="bg-rose-700 text-white text-[10px] px-1.5 py-0.2 rounded-full">
                  {newOrders.length}
                </span>
              )}
            </button>

            <button
              onClick={() => setActiveTab('preparing')}
              className={`px-4 py-2 rounded-xl text-xs font-bold transition whitespace-nowrap cursor-pointer flex items-center gap-2 ${
                activeTab === 'preparing'
                  ? 'bg-amber-500 text-slate-950 shadow-md'
                  : 'text-slate-400 hover:text-white'
              }`}
            >
              <span>2. In Kitchen / Preparing</span>
              {preparingOrders.length > 0 && (
                <span className="bg-amber-600 text-slate-950 text-[10px] px-1.5 py-0.2 rounded-full font-black">
                  {preparingOrders.length}
                </span>
              )}
            </button>

            <button
              onClick={() => setActiveTab('ready')}
              className={`px-4 py-2 rounded-xl text-xs font-bold transition whitespace-nowrap cursor-pointer flex items-center gap-2 ${
                activeTab === 'ready'
                  ? 'bg-emerald-500 text-slate-950 shadow-md'
                  : 'text-slate-400 hover:text-white'
              }`}
            >
              <span>3. Ready for Pickup</span>
              {readyOrders.length > 0 && (
                <span className="bg-emerald-700 text-white text-[10px] px-1.5 py-0.2 rounded-full">
                  {readyOrders.length}
                </span>
              )}
            </button>

            <button
              onClick={() => setActiveTab('completed')}
              className={`px-4 py-2 rounded-xl text-xs font-bold transition whitespace-nowrap cursor-pointer ${
                activeTab === 'completed'
                  ? 'bg-slate-700 text-white shadow-md'
                  : 'text-slate-400 hover:text-white'
              }`}
            >
              4. Completed ({completedOrders.length})
            </button>

            <button
              onClick={() => setActiveTab('menu')}
              className={`px-4 py-2 rounded-xl text-xs font-bold transition whitespace-nowrap cursor-pointer ${
                activeTab === 'menu'
                  ? 'bg-teal-500 text-slate-950 shadow-md'
                  : 'text-slate-400 hover:text-white'
              }`}
            >
              Menu Management
            </button>

            <button
              onClick={() => setActiveTab('analytics')}
              className={`px-4 py-2 rounded-xl text-xs font-bold transition whitespace-nowrap cursor-pointer ${
                activeTab === 'analytics'
                  ? 'bg-indigo-500 text-white shadow-md'
                  : 'text-slate-400 hover:text-white'
              }`}
            >
              Sales Summary
            </button>
          </div>

          {/* Search bar inside orders tabs */}
          {activeTab !== 'menu' && activeTab !== 'analytics' && (
            <div className="relative w-full md:w-64">
              <Search className="w-4 h-4 text-slate-500 absolute left-3 top-2.5" />
              <input
                type="text"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Search token #A024, name..."
                className="w-full pl-9 pr-3 py-1.5 rounded-xl bg-slate-900 border border-slate-700 text-xs text-white placeholder-slate-500 focus:outline-none focus:ring-1 focus:ring-teal-400"
              />
            </div>
          )}
        </div>

        {/* Tab 1, 2, 3, 4: Orders Grid */}
        {activeTab !== 'menu' && activeTab !== 'analytics' && (
          <div>
            {displayedOrders.length === 0 ? (
              <div className="p-16 bg-slate-950 border border-slate-800 rounded-3xl text-center space-y-2">
                <ChefHat className="w-12 h-12 text-slate-700 mx-auto" />
                <h3 className="text-base font-bold text-slate-300">No orders in this column</h3>
                <p className="text-xs text-slate-500">
                  Orders will update here automatically via real-time synchronization.
                </p>
              </div>
            ) : (
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
                {displayedOrders.map((order) => {
                  const isNew = order.orderStatus === 'received';
                  const isAccepted = order.orderStatus === 'accepted';
                  const isPreparing = order.orderStatus === 'preparing';
                  const isReady = order.orderStatus === 'ready';
                  const isCompleted = order.orderStatus === 'completed';

                  return (
                    <div
                      key={order.orderId}
                      className={`rounded-3xl border p-5 flex flex-col justify-between transition shadow-lg ${
                        isNew
                          ? 'bg-slate-950 border-rose-500/50 ring-2 ring-rose-500/20'
                          : isPreparing
                          ? 'bg-slate-950 border-amber-500/40 ring-1 ring-amber-500/10'
                          : isReady
                          ? 'bg-slate-950 border-emerald-500/50'
                          : 'bg-slate-950 border-slate-800'
                      }`}
                    >
                      {/* Top Header of Card */}
                      <div>
                        <div className="flex items-start justify-between gap-3 pb-3 border-b border-slate-800">
                          <div>
                            <span className="text-[10px] text-slate-400 uppercase tracking-widest font-semibold block">
                              Canteen Token
                            </span>
                            <div className="text-3xl font-mono font-black text-amber-400">
                              {order.tokenNumber}
                            </div>
                            <span className="text-xs font-bold text-white mt-0.5 block">
                              {order.customerName}
                            </span>
                          </div>

                          <div className="text-right">
                            <span
                              className={`text-[10px] uppercase font-bold px-2 py-0.5 rounded-full inline-block ${
                                isNew
                                  ? 'bg-rose-500/20 text-rose-300 border border-rose-500/30'
                                  : isAccepted
                                  ? 'bg-sky-500/20 text-sky-300 border border-sky-500/30'
                                  : isPreparing
                                  ? 'bg-amber-500/20 text-amber-300 border border-amber-500/30'
                                  : isReady
                                  ? 'bg-emerald-500/20 text-emerald-300 border border-emerald-500/30'
                                  : 'bg-slate-800 text-slate-400'
                              }`}
                            >
                              {order.orderStatus}
                            </span>
                            <span className="text-[11px] text-slate-400 block mt-1 font-mono">
                              {new Date(order.createdAt).toLocaleTimeString([], {
                                hour: '2-digit',
                                minute: '2-digit',
                              })}
                            </span>
                          </div>
                        </div>

                        {/* Order Items List */}
                        <div className="mt-4 space-y-2">
                          <span className="text-[11px] text-slate-400 uppercase font-semibold tracking-wider block">
                            Items to Prepare:
                          </span>
                          <div className="space-y-1.5 max-h-48 overflow-y-auto">
                            {order.items.map((it, idx) => (
                              <div
                                key={idx}
                                className="flex items-center justify-between text-xs py-1.5 px-3 rounded-xl bg-slate-900 border border-slate-800"
                              >
                                <div className="flex items-center gap-2">
                                  <span className="w-5 h-5 rounded-md bg-amber-400/20 text-amber-300 font-bold flex items-center justify-center font-mono text-[11px]">
                                    {it.quantity}x
                                  </span>
                                  <span className="font-semibold text-slate-200">
                                    {it.name}
                                  </span>
                                </div>
                                <span className="text-[10px] text-slate-400 font-mono">
                                  ~{it.preparationTime}m
                                </span>
                              </div>
                            ))}
                          </div>
                        </div>

                        {/* Special Instructions Note */}
                        {order.specialInstructions && (
                          <div className="mt-3 p-2.5 rounded-xl bg-amber-500/10 border border-amber-500/30 text-xs text-amber-300">
                            <strong>Note:</strong> {order.specialInstructions}
                          </div>
                        )}
                      </div>

                      {/* Bottom Action Workflow Buttons */}
                      <div className="mt-6 pt-4 border-t border-slate-800 space-y-2">
                        <div className="flex items-center justify-between text-xs text-slate-400 pb-1">
                          <span>Payment: Verified ({order.paymentMethod})</span>
                          <span className="font-mono text-teal-400 font-bold">
                            ₹{order.totalAmount}
                          </span>
                        </div>

                        {isNew && (
                          <div className="grid grid-cols-2 gap-2">
                            <button
                              onClick={() => updateOrderStatus(order.orderId, 'accepted')}
                              className="py-2.5 bg-sky-600 hover:bg-sky-500 text-white font-bold rounded-xl text-xs transition cursor-pointer shadow-md"
                            >
                              1. Accept Order
                            </button>
                            <button
                              onClick={() => updateOrderStatus(order.orderId, 'preparing')}
                              className="py-2.5 bg-amber-500 hover:bg-amber-400 text-slate-950 font-bold rounded-xl text-xs transition cursor-pointer shadow-md"
                            >
                              Start Cooking
                            </button>
                          </div>
                        )}

                        {isAccepted && (
                          <button
                            onClick={() => updateOrderStatus(order.orderId, 'preparing')}
                            className="w-full py-2.5 bg-amber-500 hover:bg-amber-400 text-slate-950 font-bold rounded-xl text-xs transition cursor-pointer shadow-md flex items-center justify-center gap-1.5"
                          >
                            <CookingPot className="w-4 h-4" />
                            2. Start Preparing (Move to Stove)
                          </button>
                        )}

                        {isPreparing && (
                          <button
                            onClick={() => updateOrderStatus(order.orderId, 'ready')}
                            className="w-full py-2.5 bg-emerald-500 hover:bg-emerald-400 text-slate-950 font-bold rounded-xl text-xs transition cursor-pointer shadow-lg shadow-emerald-500/20 flex items-center justify-center gap-1.5"
                          >
                            <Bell className="w-4 h-4" />
                            3. Mark Ready for Pickup (Alert Student)
                          </button>
                        )}

                        {isReady && (
                          <button
                            onClick={() => updateOrderStatus(order.orderId, 'completed')}
                            className="w-full py-2.5 bg-teal-600 hover:bg-teal-500 text-white font-bold rounded-xl text-xs transition cursor-pointer shadow-md flex items-center justify-center gap-1.5"
                          >
                            <CheckCircle2 className="w-4 h-4" />
                            4. Handed to Student (Mark Completed)
                          </button>
                        )}

                        {isCompleted && (
                          <div className="text-center text-xs text-emerald-400 font-semibold py-1">
                            ✓ Handed over at Counter
                          </div>
                        )}
                      </div>
                    </div>
                  );
                })}
              </div>
            )}
          </div>
        )}

        {/* Tab 5: Menu Management */}
        {activeTab === 'menu' && (
          <div className="bg-slate-950 border border-slate-800 rounded-3xl p-6">
            <div className="flex items-center justify-between mb-6">
              <div>
                <h3 className="text-lg font-bold text-white">Canteen Menu Catalog Management</h3>
                <p className="text-xs text-slate-400">
                  Toggle items as "Sold Out" or modify base preparation times based on kitchen staff availability.
                </p>
              </div>
              <span className="text-xs bg-slate-800 text-slate-300 px-3 py-1 rounded-xl">
                {menuItems.length} items configured
              </span>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
              {menuItems.map((item) => (
                <div
                  key={item.itemId}
                  className="p-4 bg-slate-900 border border-slate-800 rounded-2xl flex items-center justify-between gap-3"
                >
                  <div className="flex items-center gap-3 min-w-0">
                    <img
                      src={item.imageUrl}
                      alt={item.name}
                      className="w-12 h-12 object-cover rounded-xl shrink-0"
                    />
                    <div className="min-w-0">
                      <h4 className="text-xs font-bold text-white truncate">{item.name}</h4>
                      <span className="text-xs font-mono text-teal-400 font-semibold">
                        ₹{item.price} • {item.category}
                      </span>
                    </div>
                  </div>

                  <div className="flex flex-col items-end gap-2 shrink-0">
                    <button
                      onClick={() =>
                        updateMenuItemAvailability(item.itemId, !item.isAvailable)
                      }
                      className={`px-2.5 py-1 rounded-lg text-xs font-bold transition cursor-pointer ${
                        item.isAvailable
                          ? 'bg-emerald-500/20 text-emerald-300 border border-emerald-500/30'
                          : 'bg-rose-500/20 text-rose-300 border border-rose-500/30'
                      }`}
                    >
                      {item.isAvailable ? 'Available' : 'Sold Out'}
                    </button>

                    <div className="flex items-center gap-1 text-[11px] text-slate-400">
                      <span>Prep:</span>
                      <select
                        value={item.preparationTime}
                        onChange={(e) =>
                          updateMenuItemPrepTime(item.itemId, parseInt(e.target.value, 10))
                        }
                        className="bg-slate-800 border border-slate-700 text-white rounded px-1 text-[10px] focus:outline-none"
                      >
                        {[2, 3, 4, 5, 6, 7, 8, 10, 12, 15].map((m) => (
                          <option key={m} value={m}>
                            {m}m
                          </option>
                        ))}
                      </select>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* Tab 6: Sales & Analytics */}
        {activeTab === 'analytics' && (
          <div className="bg-slate-950 border border-slate-800 rounded-3xl p-6 space-y-6">
            <h3 className="text-lg font-bold text-white">Daily Kitchen Summary & Metrics</h3>

            <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
              <div className="p-5 bg-slate-900 rounded-2xl border border-slate-800">
                <span className="text-xs text-slate-400 block font-medium">Total Orders Today</span>
                <span className="text-3xl font-black text-white font-mono mt-1 block">
                  {orders.length}
                </span>
                <span className="text-[11px] text-emerald-400 mt-1 block">
                  {completedOrders.length} fulfilled successfully
                </span>
              </div>

              <div className="p-5 bg-slate-900 rounded-2xl border border-slate-800">
                <span className="text-xs text-slate-400 block font-medium">Total Canteen Revenue</span>
                <span className="text-3xl font-black text-teal-400 font-mono mt-1 block">
                  ₹{analytics.totalSales.toFixed(2)}
                </span>
                <span className="text-[11px] text-slate-400 mt-1 block">
                  Average ticket: ₹
                  {orders.length > 0 ? (analytics.totalSales / orders.length).toFixed(0) : '0'}
                </span>
              </div>

              <div className="p-5 bg-slate-900 rounded-2xl border border-slate-800">
                <span className="text-xs text-slate-400 block font-medium">Total Meals Served</span>
                <span className="text-3xl font-black text-amber-400 font-mono mt-1 block">
                  {analytics.totalItemsCooked}
                </span>
                <span className="text-[11px] text-slate-400 mt-1 block">Across all kitchen stations</span>
              </div>
            </div>

            <div className="p-5 bg-slate-900 rounded-2xl border border-slate-800">
              <h4 className="text-xs font-semibold text-slate-300 uppercase tracking-wider mb-3">
                Recent Order Activity
              </h4>
              <div className="space-y-2 max-h-64 overflow-y-auto">
                {orders.slice(0, 10).map((o) => (
                  <div
                    key={o.orderId}
                    className="flex items-center justify-between text-xs py-2 px-3 bg-slate-950 rounded-xl border border-slate-800/60"
                  >
                    <div className="flex items-center gap-2">
                      <span className="font-mono font-bold text-amber-400">#{o.tokenNumber}</span>
                      <span className="text-slate-300">{o.customerName}</span>
                    </div>
                    <div className="flex items-center gap-3">
                      <span className="text-slate-400 capitalize">{o.orderStatus}</span>
                      <span className="font-mono text-teal-400 font-bold">₹{o.totalAmount}</span>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};
