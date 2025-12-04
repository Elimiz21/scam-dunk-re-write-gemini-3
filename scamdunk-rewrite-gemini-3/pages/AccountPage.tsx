import React, { useEffect, useState } from 'react';
import { PayPalScriptProvider, PayPalButtons } from "@paypal/react-paypal-js";
import { User } from '../types';
import { supabase } from '../lib/supabase';
import { PAID_CHECKS_PER_MONTH, FREE_CHECKS_PER_MONTH } from '../lib/constants';

interface AccountPageProps {
  user: User;
  onUserUpdate: (u: User) => void;
}

export const AccountPage: React.FC<AccountPageProps> = ({ user, onUserUpdate }) => {
  const [usage, setUsage] = useState(0);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    async function fetchUsage() {
      const date = new Date();
      const monthKey = `${date.getFullYear()}-${date.getMonth() + 1}`;
      
      const { data } = await supabase
        .from('usage_logs')
        .select('scan_count')
        .eq('user_id', user.id)
        .eq('month_key', monthKey)
        .single();
        
      setUsage(data?.scan_count || 0);
      setLoading(false);
    }
    fetchUsage();
  }, [user.id]);

  const handleApprove = async (orderId: string) => {
    // Update Profile
    const { error } = await supabase
      .from('profiles')
      .update({ plan: 'PAID', payment_status: 'PAID_VIA_PAYPAL' })
      .eq('id', user.id);

    if (!error) {
      alert("Upgrade Successful! Welcome to Pro.");
      onUserUpdate({ ...user, plan: 'PAID' });
    } else {
      console.error(error);
      alert("Error updating profile. Please contact support.");
    }
  };

  const currentLimit = user.plan === 'FREE' ? FREE_CHECKS_PER_MONTH : PAID_CHECKS_PER_MONTH;
  const progress = Math.min((usage / currentLimit) * 100, 100);

  return (
    <div className="max-w-2xl mx-auto px-4 py-8">
      <h1 className="text-3xl font-bold text-white mb-8">Account & Billing</h1>

      {/* Usage Section */}
      <div className="bg-dark-800 rounded-xl border border-dark-700 overflow-hidden shadow-lg mb-8">
        <div className="p-6 border-b border-dark-700 flex justify-between items-center">
          <h2 className="text-lg font-semibold text-white">Monthly Usage</h2>
          <span className="text-sm text-gray-400">Resets monthly</span>
        </div>
        <div className="p-6">
          <div className="flex justify-between items-end mb-2">
            <span className="text-3xl font-bold text-white">{loading ? '...' : usage}</span>
            <span className="text-gray-500 pb-1">/ {currentLimit} scans</span>
          </div>
          <div className="w-full bg-dark-900 rounded-full h-4 overflow-hidden border border-dark-700">
            <div 
              className={`h-full ${progress > 90 ? 'bg-red-500' : 'bg-brand-500'}`} 
              style={{ width: `${progress}%`, transition: 'width 0.5s ease-out' }}
            ></div>
          </div>
        </div>
      </div>

      {/* Upgrade Section */}
      {user.plan === 'FREE' ? (
        <div className="bg-gradient-to-br from-brand-900/50 to-dark-800 rounded-xl border border-brand-500/30 overflow-hidden shadow-lg p-6 mb-8">
            <h2 className="text-xl font-bold text-white mb-2">Upgrade to Pro</h2>
            <p className="text-gray-300 mb-6">
              Get {PAID_CHECKS_PER_MONTH} scans per month and deeper insights.
            </p>
            <div className="mb-4 text-2xl font-bold text-white">$29<span className="text-sm text-gray-400 font-normal">/mo</span></div>
            
            <PayPalScriptProvider options={{ clientId: process.env.NEXT_PUBLIC_PAYPAL_CLIENT_ID || "test" }}>
                <PayPalButtons 
                    style={{ layout: "vertical", color: "blue", shape: "rect", label: "pay" }}
                    createOrder={(data, actions) => {
                        return actions.order.create({
                            intent: "CAPTURE",
                            purchase_units: [{
                                amount: { currency_code: "USD", value: "29.00" },
                                description: "ScamDunk Pro Subscription"
                            }]
                        });
                    }}
                    onApprove={async (data, actions) => {
                        if (actions.order) {
                            await actions.order.capture();
                            handleApprove(data.orderID);
                        }
                    }}
                />
            </PayPalScriptProvider>
        </div>
      ) : (
        <div className="bg-dark-800 rounded-xl border border-dark-700 p-6 text-center text-gray-400 mb-8">
          You are on the Pro Plan. Thanks for your support!
        </div>
      )}

      {/* Support Details */}
      <div className="text-center text-xs text-gray-600">
        <p className="mb-1">Support ID (Click to copy)</p>
        <code 
          className="bg-dark-900 px-2 py-1 rounded cursor-pointer hover:text-gray-400 transition-colors"
          onClick={() => {navigator.clipboard.writeText(user.id); alert("User ID Copied")}}
        >
          {user.id}
        </code>
      </div>
    </div>
  );
};