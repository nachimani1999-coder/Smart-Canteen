import React, { useState } from 'react';
import {
  CreditCard,
  QrCode,
  ShieldCheck,
  Smartphone,
  Lock,
  CheckCircle,
  AlertCircle,
  Loader2,
  X,
  Sparkles,
} from 'lucide-react';

interface RazorpayModalProps {
  isOpen: boolean;
  onClose: () => void;
  totalAmount: number;
  onPaymentSuccess: (paymentMethod: string, transactionRef: string) => void;
}

export const RazorpayModal: React.FC<RazorpayModalProps> = ({
  isOpen,
  onClose,
  totalAmount,
  onPaymentSuccess,
}) => {
  const [activeTab, setActiveTab] = useState<'upi' | 'card' | 'netbanking'>('upi');
  const [upiId, setUpiId] = useState('student@okaxis');
  const [isProcessing, setIsProcessing] = useState(false);
  const [paymentStatus, setPaymentStatus] = useState<'idle' | 'success' | 'failed'>('idle');
  const [errorMessage, setErrorMessage] = useState('');

  if (!isOpen) return null;

  const handleSimulatePayment = (mode: string) => {
    setIsProcessing(true);
    setErrorMessage('');

    setTimeout(() => {
      // Simulate backend payment verification
      const txnRef = `pay_rzp_test_${Date.now()}_${Math.floor(1000 + Math.random() * 9000)}`;
      setPaymentStatus('success');
      setIsProcessing(false);

      setTimeout(() => {
        onPaymentSuccess(`Razorpay Test (${mode})`, txnRef);
      }, 1200);
    }, 1800);
  };

  const handleSimulateFailure = () => {
    setIsProcessing(true);
    setTimeout(() => {
      setIsProcessing(false);
      setPaymentStatus('failed');
      setErrorMessage('Bank simulation error: Transaction declined. You can retry safely.');
    }, 1400);
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/70 backdrop-blur-xs animate-in fade-in duration-200">
      <div className="relative w-full max-w-md bg-white rounded-3xl shadow-2xl overflow-hidden border border-slate-100 animate-in zoom-in-95 duration-200">
        {/* Razorpay Brand Bar */}
        <div className="bg-[#0c2340] text-white p-5">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2.5">
              <div className="w-8 h-8 rounded-lg bg-blue-500/20 flex items-center justify-center border border-blue-400/30">
                <span className="font-black text-blue-400 text-lg">R</span>
              </div>
              <div>
                <div className="flex items-center gap-1.5">
                  <h3 className="font-bold text-base tracking-tight">Razorpay</h3>
                  <span className="text-[10px] bg-amber-400/20 text-amber-300 font-semibold px-1.5 py-0.5 rounded border border-amber-400/30">
                    TEST MODE
                  </span>
                </div>
                <p className="text-xs text-slate-300">College Smart Canteen Checkout</p>
              </div>
            </div>
            <button
              onClick={onClose}
              disabled={isProcessing}
              className="text-slate-400 hover:text-white transition p-1 cursor-pointer disabled:opacity-40"
            >
              <X className="w-5 h-5" />
            </button>
          </div>

          <div className="mt-4 pt-3 border-t border-slate-800 flex items-center justify-between">
            <span className="text-xs text-slate-300">Total Payable Amount</span>
            <div className="text-xl font-black text-emerald-400 font-mono">
              ₹{totalAmount.toFixed(2)}
            </div>
          </div>
        </div>

        {/* Payment Body */}
        <div className="p-6">
          {paymentStatus === 'success' ? (
            <div className="py-8 text-center space-y-3 animate-in zoom-in duration-300">
              <div className="w-16 h-16 bg-emerald-100 text-emerald-600 rounded-full flex items-center justify-center mx-auto shadow-inner">
                <CheckCircle className="w-10 h-10" />
              </div>
              <h4 className="text-lg font-bold text-slate-800">Payment Verified!</h4>
              <p className="text-sm text-slate-500">
                Generating your unique canteen token and queuing order...
              </p>
              <div className="inline-flex items-center gap-2 text-xs font-mono text-emerald-700 bg-emerald-50 px-3 py-1.5 rounded-full border border-emerald-200">
                <ShieldCheck className="w-4 h-4" /> Gateway verification 200 OK
              </div>
            </div>
          ) : paymentStatus === 'failed' ? (
            <div className="py-6 text-center space-y-3">
              <div className="w-14 h-14 bg-rose-100 text-rose-600 rounded-full flex items-center justify-center mx-auto">
                <AlertCircle className="w-8 h-8" />
              </div>
              <h4 className="text-base font-bold text-slate-800">Payment Failed</h4>
              <p className="text-xs text-rose-600 bg-rose-50 p-2.5 rounded-xl border border-rose-200">
                {errorMessage}
              </p>
              <div className="flex gap-2 pt-2">
                <button
                  onClick={() => setPaymentStatus('idle')}
                  className="flex-1 py-2.5 bg-blue-600 hover:bg-blue-700 text-white rounded-xl text-xs font-semibold cursor-pointer transition shadow-sm"
                >
                  Retry Payment
                </button>
                <button
                  onClick={onClose}
                  className="py-2.5 px-4 bg-slate-100 hover:bg-slate-200 text-slate-700 rounded-xl text-xs font-semibold cursor-pointer transition"
                >
                  Cancel
                </button>
              </div>
            </div>
          ) : (
            <>
              {/* Payment Method Tabs */}
              <div className="grid grid-cols-3 gap-2 p-1 bg-slate-100 rounded-2xl mb-5">
                <button
                  type="button"
                  onClick={() => setActiveTab('upi')}
                  className={`py-2 text-xs font-semibold rounded-xl flex items-center justify-center gap-1.5 transition cursor-pointer ${
                    activeTab === 'upi'
                      ? 'bg-white text-slate-900 shadow-xs'
                      : 'text-slate-500 hover:text-slate-800'
                  }`}
                >
                  <Smartphone className="w-3.5 h-3.5 text-blue-600" />
                  UPI / QR
                </button>
                <button
                  type="button"
                  onClick={() => setActiveTab('card')}
                  className={`py-2 text-xs font-semibold rounded-xl flex items-center justify-center gap-1.5 transition cursor-pointer ${
                    activeTab === 'card'
                      ? 'bg-white text-slate-900 shadow-xs'
                      : 'text-slate-500 hover:text-slate-800'
                  }`}
                >
                  <CreditCard className="w-3.5 h-3.5 text-blue-600" />
                  Cards
                </button>
                <button
                  type="button"
                  onClick={() => setActiveTab('netbanking')}
                  className={`py-2 text-xs font-semibold rounded-xl flex items-center justify-center gap-1.5 transition cursor-pointer ${
                    activeTab === 'netbanking'
                      ? 'bg-white text-slate-900 shadow-xs'
                      : 'text-slate-500 hover:text-slate-800'
                  }`}
                >
                  <Lock className="w-3.5 h-3.5 text-blue-600" />
                  Net Banking
                </button>
              </div>

              {/* Tab Contents */}
              {activeTab === 'upi' && (
                <div className="space-y-4">
                  <div className="p-4 bg-blue-50/60 rounded-2xl border border-blue-100 text-center">
                    <div className="w-28 h-28 bg-white p-2 rounded-xl border border-blue-200 shadow-xs mx-auto flex items-center justify-center relative">
                      <QrCode className="w-full h-full text-slate-800" />
                      <div className="absolute inset-0 flex items-center justify-center pointer-events-none">
                        <span className="bg-[#0c2340] text-white text-[9px] font-bold px-1.5 py-0.5 rounded shadow">
                          PAY ₹{totalAmount}
                        </span>
                      </div>
                    </div>
                    <p className="text-xs text-slate-600 mt-2 font-medium">
                      Scan using Google Pay, PhonePe, Paytm, or BHIM
                    </p>
                  </div>

                  <div>
                    <label className="block text-xs font-medium text-slate-600 mb-1">
                      Or Enter UPI ID (VPA)
                    </label>
                    <input
                      type="text"
                      value={upiId}
                      onChange={(e) => setUpiId(e.target.value)}
                      placeholder="e.g. mobile@upi"
                      className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 text-xs text-slate-800 focus:outline-none focus:ring-2 focus:ring-blue-500"
                    />
                  </div>
                </div>
              )}

              {activeTab === 'card' && (
                <div className="space-y-3">
                  <div>
                    <label className="block text-xs font-medium text-slate-600 mb-1">
                      Card Number (Simulated)
                    </label>
                    <input
                      type="text"
                      readOnly
                      value="4111 •••• •••• 1111 (Test Card)"
                      className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 text-xs bg-slate-50 text-slate-700 font-mono"
                    />
                  </div>
                  <div className="grid grid-cols-2 gap-3">
                    <div>
                      <label className="block text-xs font-medium text-slate-600 mb-1">
                        Expiry (MM/YY)
                      </label>
                      <input
                        type="text"
                        readOnly
                        value="12/28"
                        className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 text-xs bg-slate-50 text-slate-700 font-mono"
                      />
                    </div>
                    <div>
                      <label className="block text-xs font-medium text-slate-600 mb-1">CVV</label>
                      <input
                        type="text"
                        readOnly
                        value="•••"
                        className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 text-xs bg-slate-50 text-slate-700 font-mono"
                      />
                    </div>
                  </div>
                  <p className="text-[11px] text-slate-400">
                    Test Mode: No real card info is captured or stored.
                  </p>
                </div>
              )}

              {activeTab === 'netbanking' && (
                <div className="space-y-3">
                  <p className="text-xs text-slate-600 font-medium">Select Popular Bank:</p>
                  <div className="grid grid-cols-2 gap-2 text-xs">
                    {['HDFC Bank', 'ICICI Bank', 'SBI', 'Axis Bank'].map((bank) => (
                      <div
                        key={bank}
                        className="p-3 border border-slate-200 rounded-xl text-center font-medium hover:border-blue-500 hover:bg-blue-50/50 cursor-pointer transition text-slate-700"
                      >
                        {bank}
                      </div>
                    ))}
                  </div>
                </div>
              )}

              {/* Action Buttons */}
              <div className="mt-6 space-y-2.5">
                <button
                  type="button"
                  onClick={() => handleSimulatePayment(activeTab.toUpperCase())}
                  disabled={isProcessing}
                  className="w-full py-3.5 bg-blue-600 hover:bg-blue-700 text-white rounded-2xl text-sm font-bold shadow-lg shadow-blue-600/20 transition flex items-center justify-center gap-2 cursor-pointer disabled:opacity-50"
                >
                  {isProcessing ? (
                    <>
                      <Loader2 className="w-4 h-4 animate-spin" />
                      Verifying with Bank...
                    </>
                  ) : (
                    <>
                      <Sparkles className="w-4 h-4 text-amber-300" />
                      Pay ₹{totalAmount.toFixed(2)} (Simulated Test)
                    </>
                  )}
                </button>

                <div className="flex items-center justify-between pt-1">
                  <div className="flex items-center gap-1.5 text-[11px] text-slate-400">
                    <ShieldCheck className="w-3.5 h-3.5 text-emerald-500" />
                    <span>256-Bit SSL Encrypted Sandbox</span>
                  </div>
                  <button
                    type="button"
                    onClick={handleSimulateFailure}
                    disabled={isProcessing}
                    className="text-[11px] text-slate-400 hover:text-rose-500 underline cursor-pointer"
                  >
                    Test Failure Scenario
                  </button>
                </div>
              </div>
            </>
          )}
        </div>
      </div>
    </div>
  );
};
