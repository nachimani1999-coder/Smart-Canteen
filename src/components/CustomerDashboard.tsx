import React, { useState, useMemo } from 'react';
import { useCanteen } from '../context/CanteenContext';
import { FoodCategory, MenuItem } from '../types';
import {
  Search,
  Clock,
  Sparkles,
  Flame,
  Plus,
  Minus,
  Check,
  ChevronRight,
  TrendingUp,
  Award,
  Users,
} from 'lucide-react';

interface CustomerDashboardProps {
  onOpenCart: () => void;
  onViewLiveQueue: () => void;
  onViewOrderHistory: () => void;
  onOpenAuth: () => void;
}

const CATEGORIES: ('All' | FoodCategory)[] = [
  'All',
  'Breakfast',
  'Meals',
  'Snacks',
  'Fast Food',
  'Beverages',
  'Desserts',
];

export const CustomerDashboard: React.FC<CustomerDashboardProps> = ({
  onOpenCart,
  onViewLiveQueue,
  onViewOrderHistory,
  onOpenAuth,
}) => {
  const {
    menuItems,
    cart,
    addToCart,
    updateCartQuantity,
    currentUser,
    queueStatus,
    activeCustomerOrder,
  } = useCanteen();

  const [selectedCategory, setSelectedCategory] = useState<'All' | FoodCategory>('All');
  const [searchQuery, setSearchQuery] = useState('');
  const [vegOnly, setVegOnly] = useState(false);

  // Filtered menu items
  const filteredItems = useMemo(() => {
    return menuItems.filter((item) => {
      const matchCat =
        selectedCategory === 'All' || item.category === selectedCategory;
      const matchSearch =
        item.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
        item.description.toLowerCase().includes(searchQuery.toLowerCase());
      const matchVeg = !vegOnly || item.isVeg;
      return matchCat && matchSearch && matchVeg;
    });
  }, [menuItems, selectedCategory, searchQuery, vegOnly]);

  // Today's specials (items with high rating or popular)
  const specials = useMemo(() => {
    return menuItems.filter((m) => m.rating && m.rating >= 4.8).slice(0, 3);
  }, [menuItems]);

  const getItemQuantityInCart = (itemId: string) => {
    const ci = cart.find((c) => c.item.itemId === itemId);
    return ci ? ci.quantity : 0;
  };

  return (
    <div className="space-y-8">
      {/* Hero Welcome Banner */}
      <div className="bg-gradient-to-r from-slate-900 via-[#0c2340] to-teal-950 text-white rounded-3xl p-6 sm:p-8 shadow-xl relative overflow-hidden">
        <div className="absolute -top-12 -right-12 w-64 h-64 bg-teal-500/10 rounded-full blur-2xl pointer-events-none" />
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-6 relative z-10">
          <div className="space-y-2">
            <div className="inline-flex items-center gap-1.5 bg-teal-500/20 text-teal-300 px-3 py-1 rounded-full text-xs font-semibold border border-teal-500/30">
              <Sparkles className="w-3.5 h-3.5" />
              <span>Smart Canteen • Zero Waiting Experience</span>
            </div>
            <h1 className="text-2xl sm:text-3xl font-black tracking-tight text-white">
              {currentUser ? `Welcome back, ${currentUser.name.split(' ')[0]}!` : 'College Smart Canteen'}
            </h1>
            <p className="text-xs sm:text-sm text-slate-300 max-w-lg leading-relaxed">
              Order your favorite hot meals directly, receive a unique digital token, and collect at the counter when called.
            </p>
          </div>

          {/* Live Queue Pulse Widget */}
          <div className="bg-white/10 backdrop-blur-md rounded-2xl p-4 border border-white/20 flex items-center gap-4 shrink-0 shadow-lg">
            <div>
              <span className="text-[10px] text-teal-300 uppercase tracking-widest font-bold block">
                Live Kitchen Queue
              </span>
              <div className="flex items-baseline gap-2 mt-0.5">
                <span className="text-3xl font-mono font-black text-amber-400">
                  {queueStatus.totalActiveOrders}
                </span>
                <span className="text-xs text-slate-300 font-medium">orders ahead</span>
              </div>
              <span className="text-[11px] text-slate-300 block mt-1">
                Avg. wait: ~{queueStatus.averageWaitTimeMinutes} mins
              </span>
            </div>

            <button
              onClick={onViewLiveQueue}
              className="p-3 bg-teal-500 hover:bg-teal-400 text-slate-950 rounded-xl transition cursor-pointer font-bold text-xs flex items-center gap-1 shadow-md"
            >
              Queue Board
              <ChevronRight className="w-4 h-4" />
            </button>
          </div>
        </div>
      </div>

      {/* Active Order Highlight Card (If Customer has an order being prepared) */}
      {activeCustomerOrder && (
        <div className="bg-gradient-to-r from-teal-50 via-emerald-50 to-sky-50 border-2 border-teal-500 rounded-3xl p-5 shadow-sm flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div className="flex items-center gap-4">
            <div className="w-14 h-14 rounded-2xl bg-teal-700 text-amber-300 font-mono font-black text-2xl flex items-center justify-center shadow-md">
              {activeCustomerOrder.tokenNumber}
            </div>
            <div>
              <div className="flex items-center gap-2">
                <span className="text-xs font-bold uppercase tracking-wider text-teal-800">
                  Active Token in Queue
                </span>
                <span className="w-2 h-2 rounded-full bg-emerald-500 animate-ping"></span>
              </div>
              <h3 className="text-base font-bold text-slate-900 mt-0.5">
                Order Status: <span className="capitalize text-teal-700">{activeCustomerOrder.orderStatus}</span>
              </h3>
              <p className="text-xs text-slate-600">
                Estimated wait: ~{activeCustomerOrder.estimatedWaitMinutes} mins • Pickup at Canteen Counter
              </p>
            </div>
          </div>

          <button
            onClick={onViewLiveQueue}
            className="px-5 py-2.5 bg-teal-600 hover:bg-teal-700 text-white rounded-xl text-xs font-bold shadow-md shadow-teal-600/20 transition cursor-pointer flex items-center justify-center gap-1.5 self-start sm:self-auto"
          >
            Track Live Status
            <ChevronRight className="w-4 h-4" />
          </button>
        </div>
      )}

      {/* Today's Specials Banner */}
      <div>
        <div className="flex items-center gap-2 mb-3">
          <Award className="w-5 h-5 text-amber-500" />
          <h2 className="text-lg font-bold text-slate-900">Today's Specials</h2>
          <span className="text-xs bg-amber-100 text-amber-800 px-2 py-0.5 rounded-full font-semibold">
            Chef Recommends
          </span>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          {specials.map((item) => (
            <div
              key={item.itemId}
              className="bg-white rounded-2xl border border-slate-200 p-3.5 flex items-center gap-3.5 shadow-2xs hover:shadow-md transition"
            >
              <img
                src={item.imageUrl}
                alt={item.name}
                className="w-20 h-20 rounded-xl object-cover shrink-0"
              />
              <div className="flex-1 min-w-0">
                <div className="flex items-center gap-1.5">
                  <span
                    className={`w-2 h-2 rounded-full ${
                      item.isVeg ? 'bg-emerald-500' : 'bg-rose-500'
                    }`}
                  />
                  <h4 className="text-xs font-bold text-slate-900 truncate">{item.name}</h4>
                </div>
                <div className="flex items-center gap-2 mt-1">
                  <span className="text-xs font-black text-teal-700 font-mono">
                    ₹{item.price}
                  </span>
                  <span className="text-[10px] text-slate-400 flex items-center gap-0.5">
                    <Clock className="w-3 h-3" /> ~{item.preparationTime}m
                  </span>
                </div>
                <div className="mt-2">
                  {getItemQuantityInCart(item.itemId) > 0 ? (
                    <div className="inline-flex items-center gap-2 bg-teal-50 border border-teal-200 rounded-lg px-2 py-0.5">
                      <button
                        onClick={() =>
                          updateCartQuantity(
                            item.itemId,
                            getItemQuantityInCart(item.itemId) - 1
                          )
                        }
                        className="text-xs font-bold text-teal-800 cursor-pointer"
                      >
                        -
                      </button>
                      <span className="text-xs font-bold text-teal-900">
                        {getItemQuantityInCart(item.itemId)}
                      </span>
                      <button
                        onClick={() =>
                          updateCartQuantity(
                            item.itemId,
                            getItemQuantityInCart(item.itemId) + 1
                          )
                        }
                        className="text-xs font-bold text-teal-800 cursor-pointer"
                      >
                        +
                      </button>
                    </div>
                  ) : (
                    <button
                      onClick={() => addToCart(item, 1)}
                      className="text-[11px] font-bold text-teal-600 hover:text-teal-700 bg-teal-50 hover:bg-teal-100 px-2.5 py-1 rounded-lg transition cursor-pointer"
                    >
                      + Add to Cart
                    </button>
                  )}
                </div>
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* Search & Filters */}
      <div className="space-y-4">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          {/* Search Bar */}
          <div className="relative flex-1 max-w-md">
            <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-3" />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Search dosa, meals, chai, sandwiches..."
              className="w-full pl-10 pr-4 py-2.5 rounded-2xl bg-white border border-slate-200 text-xs text-slate-800 placeholder-slate-400 focus:outline-none focus:ring-2 focus:ring-teal-500 shadow-2xs"
            />
          </div>

          {/* Veg Only Toggle */}
          <div className="flex items-center gap-3">
            <label className="flex items-center gap-2 cursor-pointer bg-white px-3.5 py-2 rounded-2xl border border-slate-200 shadow-2xs text-xs font-semibold text-slate-700 select-none">
              <span className="w-3.5 h-3.5 rounded-full border border-emerald-600 flex items-center justify-center p-0.5">
                <span className="w-full h-full bg-emerald-600 rounded-full"></span>
              </span>
              <span>Pure Veg Only</span>
              <input
                type="checkbox"
                checked={vegOnly}
                onChange={(e) => setVegOnly(e.target.checked)}
                className="rounded text-teal-600 focus:ring-teal-500"
              />
            </label>
          </div>
        </div>

        {/* Categories Pills */}
        <div className="flex items-center gap-2 overflow-x-auto pb-2 scrollbar-none">
          {CATEGORIES.map((cat) => (
            <button
              key={cat}
              onClick={() => setSelectedCategory(cat)}
              className={`px-4 py-2 rounded-2xl text-xs font-bold transition whitespace-nowrap cursor-pointer ${
                selectedCategory === cat
                  ? 'bg-slate-900 text-white shadow-md'
                  : 'bg-white text-slate-600 border border-slate-200 hover:bg-slate-50'
              }`}
            >
              {cat}
            </button>
          ))}
        </div>
      </div>

      {/* Menu Catalog Grid */}
      <div>
        <div className="flex items-center justify-between mb-4">
          <h2 className="text-lg font-bold text-slate-900">
            {selectedCategory === 'All' ? 'All Menu Items' : selectedCategory} ({filteredItems.length})
          </h2>
          <span className="text-xs text-slate-500">
            Freshly prepared at Canteen Kitchen
          </span>
        </div>

        {filteredItems.length === 0 ? (
          <div className="py-16 text-center bg-white rounded-3xl border border-slate-200">
            <p className="text-slate-500 text-sm font-medium">
              No food items match your search.
            </p>
            <button
              onClick={() => {
                setSearchQuery('');
                setSelectedCategory('All');
                setVegOnly(false);
              }}
              className="mt-2 text-xs text-teal-600 font-semibold underline cursor-pointer"
            >
              Reset filters
            </button>
          </div>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">
            {filteredItems.map((item) => {
              const qtyInCart = getItemQuantityInCart(item.itemId);
              const isAvailable = item.isAvailable;

              return (
                <div
                  key={item.itemId}
                  className={`bg-white rounded-3xl border border-slate-200 overflow-hidden shadow-2xs hover:shadow-md transition flex flex-col ${
                    !isAvailable ? 'opacity-70 grayscale-30' : ''
                  }`}
                >
                  {/* Image with Badges */}
                  <div className="relative h-44 overflow-hidden">
                    <img
                      src={item.imageUrl}
                      alt={item.name}
                      className="w-full h-full object-cover group-hover:scale-105 transition duration-300"
                    />
                    {/* Veg indicator badge */}
                    <div className="absolute top-3 left-3 bg-white/90 backdrop-blur-xs p-1 rounded-md shadow-xs flex items-center justify-center">
                      <span
                        className={`w-3 h-3 rounded-full ${
                          item.isVeg ? 'bg-emerald-600' : 'bg-rose-600'
                        }`}
                      />
                    </div>

                    {/* Prep time badge */}
                    <div className="absolute top-3 right-3 bg-slate-900/80 backdrop-blur-xs text-white text-[11px] font-semibold px-2 py-0.5 rounded-full flex items-center gap-1 shadow-xs">
                      <Clock className="w-3 h-3 text-amber-400" />
                      <span>{item.preparationTime} mins</span>
                    </div>

                    {!isAvailable && (
                      <div className="absolute inset-0 bg-slate-900/60 backdrop-blur-2xs flex items-center justify-center">
                        <span className="bg-rose-600 text-white font-bold text-xs px-3 py-1 rounded-full uppercase tracking-wider">
                          Sold Out
                        </span>
                      </div>
                    )}
                  </div>

                  {/* Body Content */}
                  <div className="p-4 flex-1 flex flex-col justify-between">
                    <div>
                      <div className="flex items-start justify-between gap-2">
                        <h3 className="font-bold text-slate-900 text-sm">{item.name}</h3>
                        <span className="text-xs bg-slate-100 text-slate-600 px-2 py-0.5 rounded-md font-medium shrink-0">
                          {item.category}
                        </span>
                      </div>
                      <p className="text-xs text-slate-500 mt-1.5 line-clamp-2 leading-relaxed">
                        {item.description}
                      </p>
                    </div>

                    {/* Pricing & Add to Cart */}
                    <div className="mt-4 pt-3 border-t border-slate-100 flex items-center justify-between">
                      <div>
                        <span className="text-base font-black text-slate-900 font-mono">
                          ₹{item.price}
                        </span>
                        <span className="text-[10px] text-slate-400 block">+5% GST</span>
                      </div>

                      {isAvailable && (
                        <div>
                          {qtyInCart > 0 ? (
                            <div className="flex items-center gap-2 bg-teal-600 text-white rounded-xl px-2.5 py-1.5 shadow-sm">
                              <button
                                onClick={() =>
                                  updateCartQuantity(item.itemId, qtyInCart - 1)
                                }
                                className="p-0.5 hover:text-amber-300 transition cursor-pointer"
                              >
                                <Minus className="w-3.5 h-3.5" />
                              </button>
                              <span className="text-xs font-bold w-4 text-center">
                                {qtyInCart}
                              </span>
                              <button
                                onClick={() =>
                                  updateCartQuantity(item.itemId, qtyInCart + 1)
                                }
                                className="p-0.5 hover:text-amber-300 transition cursor-pointer"
                              >
                                <Plus className="w-3.5 h-3.5" />
                              </button>
                            </div>
                          ) : (
                            <button
                              onClick={() => addToCart(item, 1)}
                              className="px-3.5 py-2 bg-teal-600 hover:bg-teal-700 text-white rounded-xl text-xs font-bold transition flex items-center gap-1 cursor-pointer shadow-xs"
                            >
                              <Plus className="w-3.5 h-3.5" />
                              Add
                            </button>
                          )}
                        </div>
                      )}
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </div>
    </div>
  );
};
