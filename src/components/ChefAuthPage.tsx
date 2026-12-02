import React, { useState } from 'react';
import { useCanteen } from '../context/CanteenContext';
import {
  ChefHat,
  Lock,
  Mail,
  ShieldCheck,
  AlertTriangle,
  ArrowRight,
  Flame,
  Sparkles,
} from 'lucide-react';

interface ChefAuthPageProps {
  onSuccess: () => void;
  onBackToCustomer: () => void;
}

export const ChefAuthPage: React.FC<ChefAuthPageProps> = ({
  onSuccess,
  onBackToCustomer,
}) => {
  const { loginChef, loginDemoUser } = useCanteen();

  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [errorMessage, setErrorMessage] = useState('');
  const [isLoading, setIsLoading] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMessage('');
    setIsLoading(true);

    if (!email || !password) {
      setErrorMessage('Please provide your kitchen staff credentials.');
      setIsLoading(false);
      return;
    }

    const res = await loginChef(email, password);
    setIsLoading(false);
    if (res.success) {
      onSuccess();
    } else {
      setErrorMessage(
        res.error || 'Access Denied: This account is not authorized as kitchen staff.'
      );
    }
  };

  const handleDemoChef = async () => {
    await loginDemoUser('chef');
    onSuccess();
  };

  return (
    <div className="min-h-screen bg-slate-950 text-white flex flex-col justify-center items-center p-4 relative overflow-hidden">
      {/* Decorative background glow */}
      <div className="absolute top-1/4 -left-20 w-96 h-96 bg-amber-500/10 rounded-full blur-3xl pointer-events-none" />
      <div className="absolute bottom-1/4 -right-20 w-96 h-96 bg-teal-500/10 rounded-full blur-3xl pointer-events-none" />

      <div className="w-full max-w-md relative z-10">
        {/* Top Back Navigation */}
        <div className="flex justify-between items-center mb-6">
          <button
            onClick={onBackToCustomer}
            className="text-xs text-slate-400 hover:text-white transition flex items-center gap-1.5 cursor-pointer"
          >
            ← Return to Customer Portal
          </button>
          <div className="flex items-center gap-1 text-[11px] font-mono text-amber-400 bg-amber-400/10 px-2.5 py-1 rounded-full border border-amber-400/20">
            <Flame className="w-3.5 h-3.5 text-amber-400" />
            <span>KITCHEN MANAGEMENT OS</span>
          </div>
        </div>

        {/* Card */}
        <div className="bg-slate-900/90 border border-slate-800 rounded-3xl p-8 shadow-2xl backdrop-blur-md">
          <div className="text-center mb-6">
            <div className="w-16 h-16 rounded-2xl bg-amber-500/20 border border-amber-500/30 flex items-center justify-center mx-auto mb-3 shadow-lg text-amber-400">
              <ChefHat className="w-8 h-8" />
            </div>
            <h2 className="text-2xl font-black tracking-tight text-white">
              Canteen Kitchen Portal
            </h2>
            <p className="text-xs text-slate-400 mt-1">
              Restricted to authorized kitchen staff and head chefs only.
            </p>
          </div>

          {/* Quick Demo Judge One-Click */}
          <div className="mb-6 p-4 rounded-2xl bg-amber-500/10 border border-amber-500/20 text-center space-y-2">
            <div className="flex items-center justify-center gap-1.5 text-xs text-amber-300 font-medium">
              <Sparkles className="w-3.5 h-3.5 text-amber-400" />
              <span>Hackathon Judge Quick Sign-In</span>
            </div>
            <p className="text-[11px] text-slate-300">
              Authorized Account: <code className="text-amber-300 font-mono">chef.ramesh@college.edu</code>
            </p>
            <button
              type="button"
              onClick={handleDemoChef}
              className="w-full py-2.5 bg-gradient-to-r from-amber-500 to-amber-600 hover:from-amber-600 hover:to-amber-700 text-slate-950 font-bold rounded-xl text-xs transition cursor-pointer shadow-md shadow-amber-500/20 flex items-center justify-center gap-1.5"
            >
              1-Click Head Chef Login (Ramesh Kumar)
              <ArrowRight className="w-3.5 h-3.5" />
            </button>
          </div>

          <form onSubmit={handleSubmit} className="space-y-4">
            {errorMessage && (
              <div className="p-3 bg-rose-500/10 border border-rose-500/30 rounded-xl text-xs text-rose-400 flex items-start gap-2">
                <AlertTriangle className="w-4 h-4 shrink-0 text-rose-400 mt-0.5" />
                <span>{errorMessage}</span>
              </div>
            )}

            <div>
              <label className="block text-xs font-medium text-slate-300 mb-1.5">
                Staff Email Address
              </label>
              <div className="relative">
                <Mail className="w-4 h-4 text-slate-500 absolute left-3.5 top-3" />
                <input
                  type="email"
                  required
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="chef.ramesh@college.edu"
                  className="w-full pl-10 pr-4 py-2.5 rounded-xl bg-slate-800/80 border border-slate-700 text-xs text-white placeholder-slate-500 focus:outline-none focus:ring-2 focus:ring-amber-500 focus:border-transparent"
                />
              </div>
            </div>

            <div>
              <label className="block text-xs font-medium text-slate-300 mb-1.5">
                Kitchen Security Password
              </label>
              <div className="relative">
                <Lock className="w-4 h-4 text-slate-500 absolute left-3.5 top-3" />
                <input
                  type="password"
                  required
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="••••••••••••"
                  className="w-full pl-10 pr-4 py-2.5 rounded-xl bg-slate-800/80 border border-slate-700 text-xs text-white placeholder-slate-500 focus:outline-none focus:ring-2 focus:ring-amber-500 focus:border-transparent"
                />
              </div>
            </div>

            <button
              type="submit"
              disabled={isLoading}
              className="w-full py-3 bg-teal-500 hover:bg-teal-400 text-slate-950 font-bold rounded-xl text-xs transition cursor-pointer shadow-lg shadow-teal-500/20 flex items-center justify-center gap-2 disabled:opacity-50"
            >
              <ShieldCheck className="w-4 h-4" />
              {isLoading ? 'Verifying Authorization...' : 'Authenticate & Open Kitchen'}
            </button>
          </form>

          <div className="mt-6 pt-4 border-t border-slate-800 text-center">
            <p className="text-[11px] text-slate-500">
              Role-Based Access Control Enforced • Customer self-registration is disabled for Chef Portal.
            </p>
          </div>
        </div>
      </div>
    </div>
  );
};
