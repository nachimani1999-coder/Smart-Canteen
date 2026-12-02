import React, { useState } from 'react';
import { useCanteen } from '../context/CanteenContext';
import {
  ShoppingBag,
  Trash2,
  Plus,
  Minus,
  Clock,
  ArrowRight,
  X,
  MessageSquare,
  Sparkles,
} from 'lucide-react';
import { RazorpayModal } from './RazorpayModal';

interface CartDrawerProps {
  isOpen: boolean;
  onClose: () => void;
  onOrderSuccess: (orderId: string) => void;
}

export const CartDrawer: React.FC<CartDrawerProps> = ({
  isOpen,
  onClose,
  onOrderSuccess,
}) => {
  const {
    cart,
    removeFromCart,
    updateCartQuantity,
    clearCart,
    cartSubtotal,
    cartTax,
    cartTotal,
    placeOrder,
    predictForItems,
    currentUser,
  } = useCanteen();

  const [specialInstructions, setSpecialInstructions] = useState('');
  const [isRazorpayOpen, setIsRazorpayOpen] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [orderError, setOrderError] = useState('');

  if (!isOpen) return null;

  const waitPrediction = predictForItems(cart.map((c) => c.item));

  const handleOpenPayment = () => {
    if (!currentUser) {
      setOrderError('Please log in with your student account to place an order.');
      return;
    }
    setOrderError('');
    setIsRazorpayOpen(true);
  };

  const handlePaymentSuccess = async (paymentMethod: string, transactionRef: string) => {
    setIsSubmitting(true);
    setIsRazorpayOpen(false);

    const result = await placeOrder(paymentMethod, specialInstructions, transactionRef);
    setIsSubmitting(false);

    if (result.success && result.order) {
      onClose();
      onOrderSuccess(result.order.orderId);
    } else {
      setOrderError(result.error || 'Failed to place order.');
    }
  };

  return (
    <>
      <div className="fixed inset-0 z-40 bg-slate-900/50 backdrop-blur-xs flex justify-end animate-in fade-in duration-200">
        <div className="w-full max-w-md bg-white h-full shadow-2xl flex flex-col animate-in slide-in-from-right duration-300">
          {/* Header */}
          <div className="p-5 border-b border-slate-100 flex items-center justify-between bg-slate-50/80">
            <div className="flex items-center gap-2.5">
              <div className="p-2 bg-teal-100 text-teal-700 rounded-xl">
                <ShoppingBag className="w-5 h-5" />
              </div>
              <div>
                <h3 className="font-bold text-slate-800 text-base">Your Food Cart</h3>
                <p className="text-xs text-slate-500">
                  {cart.length} item{cart.length === 1 ? '' : 's'} ready for preparation
                </p>
              </div>
            </div>
            <div className="flex items-center gap-2">
              {cart.length > 0 && (
                <button
                  onClick={clearCart}
                  className="text-xs text-slate-400 hover:text-rose-500 transition cursor-pointer"
                >
                  Clear
                </button>
              )}
              <button
                onClick={onClose}
                className="p-1.5 rounded-xl hover:bg-slate-200 text-slate-400 hover:text-slate-600 transition cursor-pointer"
              >
                <X className="w-5 h-5" />
              </button>
            </div>
          </div>

          {/* Cart Content */}
          <div className="flex-1 overflow-y-auto p-5 space-y-4">
            {orderError && (
              <div className="p-3 bg-rose-50 border border-rose-200 text-rose-700 rounded-xl text-xs">
                {orderError}
              </div>
            )}

            {cart.length === 0 ? (
              <div className="py-20 text-center space-y-3">
                <div className="w-16 h-16 bg-slate-100 text-slate-400 rounded-full flex items-center justify-center mx-auto">
                  <ShoppingBag className="w-8 h-8 opacity-40" />
                </div>
                <h4 className="font-semibold text-slate-700">Your cart is empty</h4>
                <p className="text-xs text-slate-400 max-w-xs mx-auto">
                  Browse our hot canteen menu and select food items to order.
                </p>
              </div>
            ) : (
              <>
                <div className="space-y-3">
                  {cart.map(({ item, quantity }) => (
                    <div
                      key={item.itemId}
                      className="flex items-center gap-3 p-3 bg-slate-50/80 rounded-2xl border border-slate-100"
                    >
                      <img
                        src={item.imageUrl}
                        alt={item.name}
                        className="w-16 h-16 object-cover rounded-xl"
                      />
                      <div className="flex-1 min-w-0">
                        <div className="flex items-center gap-1.5">
                          <span
                            className={`w-2.5 h-2.5 rounded-full ${
                              item.isVeg ? 'bg-emerald-500' : 'bg-rose-500'
                            }`}
                          />
                          <h4 className="text-xs font-bold text-slate-800 truncate">
                            {item.name}
                          </h4>
                        </div>
                        <div className="text-xs font-semibold text-teal-600 font-mono mt-0.5">
                          ₹{item.price} each
                        </div>
                        <div className="flex items-center gap-1 text-[11px] text-slate-400 mt-0.5">
                          <Clock className="w-3 h-3" />
                          <span>~{item.preparationTime} mins</span>
                        </div>
                      </div>

                      {/* Quantity Stepper */}
                      <div className="flex items-center gap-2 bg-white px-2 py-1 rounded-xl border border-slate-200">
                        <button
                          onClick={() => updateCartQuantity(item.itemId, quantity - 1)}
                          className="text-slate-400 hover:text-slate-700 p-0.5 cursor-pointer"
                        >
                          {quantity === 1 ? (
                            <Trash2 className="w-3.5 h-3.5 text-rose-500" />
                          ) : (
                            <Minus className="w-3.5 h-3.5" />
                          )}
                        </button>
                        <span className="text-xs font-bold text-slate-800 w-4 text-center">
                          {quantity}
                        </span>
                        <button
                          onClick={() => updateCartQuantity(item.itemId, quantity + 1)}
                          className="text-slate-400 hover:text-slate-700 p-0.5 cursor-pointer"
                        >
                          <Plus className="w-3.5 h-3.5" />
                        </button>
                      </div>
                    </div>
                  ))}
                </div>

                {/* Special Instructions */}
                <div className="pt-2">
                  <label className="flex items-center gap-1.5 text-xs font-semibold text-slate-700 mb-1.5">
                    <MessageSquare className="w-3.5 h-3.5 text-teal-600" />
                    Special Kitchen Request (Optional)
                  </label>
                  <textarea
                    rows={2}
                    value={specialInstructions}
                    onChange={(e) => setSpecialInstructions(e.target.value)}
                    placeholder="e.g. Less spicy, extra sambar/chutney, no onion..."
                    className="w-full text-xs p-3 rounded-xl border border-slate-200 focus:outline-none focus:ring-2 focus:ring-teal-500 text-slate-700 resize-none"
                  />
                </div>

                {/* Queue & Wait Time Insight */}
                <div className="p-3.5 bg-sky-50 rounded-2xl border border-sky-100 flex items-center justify-between">
                  <div className="flex items-center gap-2">
                    <div className="p-2 bg-sky-100 text-sky-700 rounded-xl">
                      <Clock className="w-4 h-4" />
                    </div>
                    <div>
                      <span className="text-xs font-bold text-sky-900 block">
                        Estimated Wait Time
                      </span>
                      <span className="text-[11px] text-sky-600">
                        {waitPrediction.ordersAhead} orders ahead in kitchen queue
                      </span>
                    </div>
                  </div>
                  <div className="text-right">
                    <span className="text-base font-black text-sky-950 font-mono">
                      ~{waitPrediction.estimatedMinutes} mins
                    </span>
                    <span className="text-[10px] text-sky-500 block">estimated</span>
                  </div>
                </div>

                {/* Bill Breakdown */}
                <div className="p-4 bg-slate-50 rounded-2xl border border-slate-100 space-y-2 text-xs">
                  <div className="flex justify-between text-slate-600">
                    <span>Subtotal</span>
                    <span className="font-mono font-medium">₹{cartSubtotal.toFixed(2)}</span>
                  </div>
                  <div className="flex justify-between text-slate-600">
                    <span>Canteen Tax (GST 5%)</span>
                    <span className="font-mono font-medium">₹{cartTax.toFixed(2)}</span>
                  </div>
                  <div className="pt-2 border-t border-slate-200 flex justify-between text-sm font-bold text-slate-900">
                    <span>Total Amount</span>
                    <span className="font-mono text-teal-600">₹{cartTotal.toFixed(2)}</span>
                  </div>
                </div>

                {/* Counter Pickup Assurance */}
                <div className="text-center text-[11px] text-slate-400">
                  Pickup Counter: <strong className="text-slate-600">Canteen Service Counter</strong>
                </div>
              </>
            )}
          </div>

          {/* Footer Checkout Button */}
          {cart.length > 0 && (
            <div className="p-5 border-t border-slate-100 bg-white">
              <button
                onClick={handleOpenPayment}
                disabled={isSubmitting}
                className="w-full py-3.5 bg-teal-600 hover:bg-teal-700 text-white rounded-2xl font-bold text-sm shadow-lg shadow-teal-600/25 transition flex items-center justify-center gap-2 cursor-pointer disabled:opacity-60"
              >
                <Sparkles className="w-4 h-4 text-amber-300" />
                Proceed to Payment (₹{cartTotal.toFixed(2)})
                <ArrowRight className="w-4 h-4" />
              </button>
            </div>
          )}
        </div>
      </div>

      {/* Razorpay Test Modal */}
      <RazorpayModal
        isOpen={isRazorpayOpen}
        onClose={() => setIsRazorpayOpen(false)}
        totalAmount={cartTotal}
        onPaymentSuccess={handlePaymentSuccess}
      />
    </>
  );
};
