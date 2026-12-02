import React, { useState } from 'react';
import { CanteenProvider, useCanteen } from './context/CanteenContext';
import { Navbar } from './components/Navbar';
import { CustomerDashboard } from './components/CustomerDashboard';
import { LiveQueueView } from './components/LiveQueueView';
import { OrderHistoryView } from './components/OrderHistoryView';
import { CartDrawer } from './components/CartDrawer';
import { CustomerAuthModal } from './components/CustomerAuthModal';
import { CustomerProfileModal } from './components/CustomerProfileModal';
import { OrderConfirmationModal } from './components/OrderConfirmationModal';
import { ChefAuthPage } from './components/ChefAuthPage';
import { ChefDashboard } from './components/ChefDashboard';
import { OrderReadyToast } from './components/OrderReadyToast';
import { Order } from './types';
import {
  UtensilsCrossed,
  ShieldCheck,
  Sparkles,
  MapPin,
  Clock,
  Layers,
  Info,
} from 'lucide-react';

type CustomerView = 'dashboard' | 'queue' | 'history';

function MainApp() {
  const {
    activePortal,
    setActivePortal,
    currentUser,
    userRole,
    logout,
    orders,
  } = useCanteen();

  // Navigation views
  const [customerView, setCustomerView] = useState<CustomerView>('dashboard');

  // Modals state
  const [isCartOpen, setIsCartOpen] = useState(false);
  const [isAuthOpen, setIsAuthOpen] = useState(false);
  const [isProfileOpen, setIsProfileOpen] = useState(false);
  const [confirmedOrder, setConfirmedOrder] = useState<Order | null>(null);
  const [isConfirmOpen, setIsConfirmOpen] = useState(false);
  const [showDemoGuide, setShowDemoGuide] = useState(false);

  const handleOrderSuccess = (orderId: string) => {
    const placed = orders.find((o) => o.orderId === orderId);
    if (placed) {
      setConfirmedOrder(placed);
      setIsConfirmOpen(true);
    }
  };

  const handleTrackOrder = (order: Order) => {
    setCustomerView('queue');
  };

  // If user is on Chef portal
  if (activePortal === 'chef') {
    // If user is not authenticated as chef, show ChefAuthPage
    if (!currentUser || userRole !== 'chef') {
      return (
        <ChefAuthPage
          onSuccess={() => setActivePortal('chef')}
          onBackToCustomer={() => setActivePortal('customer')}
        />
      );
    }

    return (
      <ChefDashboard
        onLogout={logout}
        onSwitchPortal={() => setActivePortal('customer')}
      />
    );
  }

  // Otherwise, render Customer Portal
  return (
    <div className="min-h-screen bg-slate-100/70 text-slate-900 flex flex-col font-sans">
      {/* Top Navbar */}
      <Navbar
        onOpenCart={() => setIsCartOpen(true)}
        onOpenAuth={() => setIsAuthOpen(true)}
        onOpenProfile={() => setIsProfileOpen(true)}
        onViewLiveQueue={() => setCustomerView('queue')}
        onViewOrderHistory={() => setCustomerView('history')}
        onSwitchToChefPortal={() => setActivePortal('chef')}
        onSwitchToCustomerPortal={() => setActivePortal('customer')}
      />

      {/* Main Content Area */}
      <main className="flex-1 max-w-7xl w-full mx-auto px-4 sm:px-8 py-6">
        {customerView === 'dashboard' && (
          <CustomerDashboard
            onOpenCart={() => setIsCartOpen(true)}
            onViewLiveQueue={() => setCustomerView('queue')}
            onViewOrderHistory={() => setCustomerView('history')}
            onOpenAuth={() => setIsAuthOpen(true)}
          />
        )}

        {customerView === 'queue' && (
          <LiveQueueView onBack={() => setCustomerView('dashboard')} />
        )}

        {customerView === 'history' && (
          <OrderHistoryView
            onBack={() => setCustomerView('dashboard')}
            onOpenCart={() => setIsCartOpen(true)}
            onTrackOrder={handleTrackOrder}
          />
        )}
      </main>

      {/* Hackathon Judge Interactive Workflow Guide */}
      <footer className="bg-white border-t border-slate-200 mt-12 py-6 px-4 sm:px-8 text-xs text-slate-500">
        <div className="max-w-7xl mx-auto flex flex-col md:flex-row items-center justify-between gap-4">
          <div className="flex items-center gap-2">
            <div className="w-6 h-6 rounded-lg bg-teal-600 text-white flex items-center justify-center font-bold text-xs">
              SC
            </div>
            <span className="font-semibold text-slate-800">
              Smart Canteen – Queue Predictor
            </span>
            <span>• Built for College Hackathon</span>
          </div>

          <div className="flex flex-wrap items-center gap-4 text-xs text-slate-600">
            <span className="flex items-center gap-1 text-teal-700 font-medium">
              <MapPin className="w-3.5 h-3.5" /> Direct Counter Pickup (No Table Booking)
            </span>
            <span className="flex items-center gap-1 text-emerald-700 font-medium">
              <ShieldCheck className="w-3.5 h-3.5" /> Razorpay Test Mode Verification
            </span>
            <button
              onClick={() => setShowDemoGuide(!showDemoGuide)}
              className="text-teal-600 font-bold hover:underline cursor-pointer flex items-center gap-1"
            >
              <Info className="w-3.5 h-3.5" />
              {showDemoGuide ? 'Hide Evaluation Steps' : 'View Judge Testing Guide'}
            </button>
          </div>
        </div>

        {/* Collapsible Judge Evaluation Guide */}
        {showDemoGuide && (
          <div className="max-w-7xl mx-auto mt-4 p-5 bg-teal-50/60 border border-teal-200 rounded-2xl text-slate-700 text-xs animate-in fade-in duration-200">
            <h4 className="font-bold text-teal-900 text-sm mb-2 flex items-center gap-1.5">
              <Sparkles className="w-4 h-4 text-amber-500" />
              Step-by-Step Hackathon Demonstration Workflow:
            </h4>
            <ol className="list-decimal list-inside space-y-1.5 leading-relaxed text-slate-700">
              <li>
                <strong>Student Experience:</strong> Use <em>"1-Click Student Login"</em> or register a new student account.
              </li>
              <li>
                <strong>Browse & Cart:</strong> Select delicious items (e.g., Crispy Masala Dosa, Filter Coffee), customize quantity, and view estimated wait time.
              </li>
              <li>
                <strong>Payment:</strong> Checkout using the interactive Razorpay test mode (UPI / Cards / Net Banking) to verify payment before queuing.
              </li>
              <li>
                <strong>Token Assigned:</strong> Receive unique sequential token (e.g., <code>A024</code>) and track live queue ahead.
              </li>
              <li>
                <strong>Chef Portal:</strong> Click <em>"👨‍🍳 Chef Mode (Ramesh)"</em> in the top demo bar (or open in another browser tab to test live cross-tab sync!).
              </li>
              <li>
                <strong>Kitchen Workflow:</strong> Accept the order → Start cooking → Click <em>"Mark Ready for Pickup"</em>.
              </li>
              <li>
                <strong>Instant Alert:</strong> Student immediately hears the melodic audio chime, receives in-app celebration toast with confetti, and collects hot meal at the Canteen Counter!
              </li>
            </ol>
          </div>
        )}
      </footer>

      {/* Drawers & Modals */}
      <CartDrawer
        isOpen={isCartOpen}
        onClose={() => setIsCartOpen(false)}
        onOrderSuccess={handleOrderSuccess}
      />

      <CustomerAuthModal
        isOpen={isAuthOpen}
        onClose={() => setIsAuthOpen(false)}
      />

      <CustomerProfileModal
        isOpen={isProfileOpen}
        onClose={() => setIsProfileOpen(false)}
        onLogout={logout}
        onViewOrderHistory={() => {
          setIsProfileOpen(false);
          setCustomerView('history');
        }}
      />

      <OrderConfirmationModal
        order={confirmedOrder}
        isOpen={isConfirmOpen}
        onClose={() => setIsConfirmOpen(false)}
        onViewLiveQueue={() => {
          setIsConfirmOpen(false);
          setCustomerView('queue');
        }}
      />

      {/* Floating Ready Order Toast with Confetti & Audio */}
      <OrderReadyToast />
    </div>
  );
}

export default function App() {
  return (
    <CanteenProvider>
      <MainApp />
    </CanteenProvider>
  );
}
