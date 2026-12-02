import React, { useState } from 'react';
import { useCanteen } from '../context/CanteenContext';
import { Order } from '../types';
import {
  RotateCcw,
  Receipt,
  Clock,
  CheckCircle2,
  MapPin,
  ShieldCheck,
  ArrowLeft,
  ChevronDown,
  ChevronUp,
} from 'lucide-react';

interface OrderHistoryViewProps {
  onBack: () => void;
  onOpenCart: () => void;
  onTrackOrder: (order: Order) => void;
}

export const OrderHistoryView: React.FC<OrderHistoryViewProps> = ({
  onBack,
  onOpenCart,
  onTrackOrder,
}) => {
  const { orders, currentUser, addToCart, menuItems } = useCanteen();
  const [expandedOrderId, setExpandedOrderId] = useState<string | null>(null);

  // Filter orders by current user
  const userOrders = orders.filter((o) => !currentUser || o.userId === currentUser.userId);

  const handleReorder = (order: Order) => {
    order.items.forEach((itemRecord) => {
      const originalItem = menuItems.find((m) => m.itemId === itemRecord.itemId);
      if (originalItem) {
        addToCart(originalItem, itemRecord.quantity);
      }
    });
    onOpenCart();
  };

  return (
    <div className="space-y-6 max-w-4xl mx-auto">
      <div className="flex items-center justify-between">
        <button
          onClick={onBack}
          className="inline-flex items-center gap-1.5 text-xs font-semibold text-slate-600 hover:text-teal-700 bg-white px-3.5 py-2 rounded-xl border border-slate-200 transition cursor-pointer shadow-2xs"
        >
          <ArrowLeft className="w-4 h-4" />
          Back to Menu
        </button>
        <h2 className="text-lg font-bold text-slate-900">Your Order History</h2>
      </div>

      {userOrders.length === 0 ? (
        <div className="p-12 bg-white rounded-3xl border border-slate-200 text-center space-y-3">
          <div className="w-16 h-16 bg-slate-100 text-slate-400 rounded-full flex items-center justify-center mx-auto">
            <Receipt className="w-8 h-8 opacity-40" />
          </div>
          <h3 className="font-bold text-slate-800">No past orders found</h3>
          <p className="text-xs text-slate-400 max-w-sm mx-auto">
            When you place orders at the canteen, your tokens and receipt details will appear here.
          </p>
          <button
            onClick={onBack}
            className="px-4 py-2 bg-teal-600 text-white rounded-xl text-xs font-semibold hover:bg-teal-700 transition cursor-pointer"
          >
            Order Food Now
          </button>
        </div>
      ) : (
        <div className="space-y-4">
          {userOrders.map((order) => {
            const isExpanded = expandedOrderId === order.orderId;
            const isCompleted = order.orderStatus === 'completed';

            return (
              <div
                key={order.orderId}
                className="bg-white rounded-3xl border border-slate-200 shadow-2xs overflow-hidden transition"
              >
                {/* Header */}
                <div className="p-5 flex flex-wrap items-center justify-between gap-4 bg-slate-50/60 border-b border-slate-100">
                  <div className="flex items-center gap-3">
                    <div className="w-12 h-12 rounded-2xl bg-slate-900 text-amber-400 font-mono font-black text-lg flex items-center justify-center shadow-xs">
                      {order.tokenNumber}
                    </div>
                    <div>
                      <div className="flex items-center gap-2">
                        <span className="font-bold text-slate-900 text-sm">
                          Token #{order.tokenNumber}
                        </span>
                        <span
                          className={`text-[10px] uppercase font-bold px-2 py-0.5 rounded-full ${
                            order.orderStatus === 'ready'
                              ? 'bg-emerald-100 text-emerald-800'
                              : order.orderStatus === 'completed'
                              ? 'bg-slate-200 text-slate-700'
                              : 'bg-amber-100 text-amber-800'
                          }`}
                        >
                          {order.orderStatus}
                        </span>
                      </div>
                      <span className="text-[11px] text-slate-400">
                        {new Date(order.createdAt).toLocaleDateString([], {
                          month: 'short',
                          day: 'numeric',
                          hour: '2-digit',
                          minute: '2-digit',
                        })}
                      </span>
                    </div>
                  </div>

                  <div className="flex items-center gap-3">
                    <div className="text-right">
                      <span className="text-xs text-slate-400 block">Total Paid</span>
                      <span className="text-base font-bold font-mono text-teal-700">
                        ₹{order.totalAmount.toFixed(2)}
                      </span>
                    </div>

                    <div className="flex items-center gap-1.5">
                      {!isCompleted && (
                        <button
                          onClick={() => onTrackOrder(order)}
                          className="px-3 py-1.5 bg-teal-600 hover:bg-teal-700 text-white rounded-xl text-xs font-semibold cursor-pointer shadow-xs transition"
                        >
                          Track Token
                        </button>
                      )}
                      <button
                        onClick={() => handleReorder(order)}
                        title="Reorder this meal"
                        className="p-2 bg-slate-100 hover:bg-teal-50 hover:text-teal-700 text-slate-600 rounded-xl transition cursor-pointer"
                      >
                        <RotateCcw className="w-4 h-4" />
                      </button>
                      <button
                        onClick={() => setExpandedOrderId(isExpanded ? null : order.orderId)}
                        className="p-2 bg-slate-100 hover:bg-slate-200 text-slate-600 rounded-xl transition cursor-pointer"
                      >
                        {isExpanded ? (
                          <ChevronUp className="w-4 h-4" />
                        ) : (
                          <ChevronDown className="w-4 h-4" />
                        )}
                      </button>
                    </div>
                  </div>
                </div>

                {/* Details Accordion */}
                {isExpanded && (
                  <div className="p-5 space-y-4 bg-white animate-in slide-in-from-top-2 duration-150">
                    <div>
                      <h4 className="text-xs font-semibold text-slate-700 mb-2">
                        Items Ordered ({order.items.reduce((sum, i) => sum + i.quantity, 0)})
                      </h4>
                      <div className="space-y-2">
                        {order.items.map((it, idx) => (
                          <div
                            key={idx}
                            className="flex items-center justify-between text-xs py-1.5 px-3 bg-slate-50 rounded-xl"
                          >
                            <span className="text-slate-800 font-medium">
                              {it.quantity}x {it.name}
                            </span>
                            <span className="font-mono font-semibold text-slate-700">
                              ₹{(it.price * it.quantity).toFixed(2)}
                            </span>
                          </div>
                        ))}
                      </div>
                    </div>

                    {order.specialInstructions && (
                      <div className="p-3 bg-amber-50 rounded-xl border border-amber-100 text-xs text-amber-800">
                        <strong>Kitchen Note:</strong> {order.specialInstructions}
                      </div>
                    )}

                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 pt-2 text-xs border-t border-slate-100">
                      <div>
                        <span className="text-slate-400 block text-[11px]">
                          Transaction Reference
                        </span>
                        <code className="text-slate-700 font-mono text-[11px] block truncate">
                          {order.transactionReference}
                        </code>
                      </div>
                      <div>
                        <span className="text-slate-400 block text-[11px]">Pickup Counter</span>
                        <span className="text-slate-700 font-medium flex items-center gap-1">
                          <MapPin className="w-3.5 h-3.5 text-teal-600" /> Canteen Service Counter
                        </span>
                      </div>
                    </div>
                  </div>
                )}
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
};
