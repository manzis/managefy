import React from 'react';
import { X, Wallet, CreditCard } from 'lucide-react';
// Replace with actual brand icons or SVG paths as needed, I will use text/lucide for now.

export default function AddPaymentModal({ onClose }) {
  return (
    <div className="fixed inset-0 z-[1000] flex items-center justify-center bg-gray-500/20 backdrop-blur-sm">
      <div className="w-[450px] bg-white rounded-[24px] flex flex-col p-8 relative border border-gray-100">
        
        <button 
          onClick={onClose}
          className="absolute top-6 right-6 w-8 h-8 flex items-center justify-center rounded-lg bg-gray-100/50 text-gray-500 hover:bg-gray-200 transition-colors"
        >
          <X className="w-4 h-4" />
        </button>

        <div className="flex flex-col items-center mt-2 mb-8">
          <h2 className="text-2xl font-bold text-gray-900">Add Payment method</h2>
        </div>

        <div className="flex justify-center mb-8">
          <div className="w-16 h-16 bg-[#F8F9FA] rounded-2xl flex items-center justify-center border border-gray-100">
             <Wallet className="w-8 h-8 text-gray-800" strokeWidth={1.5} />
          </div>
        </div>

        <div className="flex flex-col gap-3">
          
          {/* Stripe */}
          <button className="flex items-center gap-4 w-full p-4 bg-[#F8F9FA] hover:bg-gray-100 transition-colors rounded-2xl border border-transparent hover:border-gray-200">
            <div className="w-8 h-8 rounded bg-indigo-600 flex items-center justify-center shrink-0">
               <span className="text-white font-bold text-lg leading-none">S</span>
            </div>
            <div className="flex flex-col items-start">
               <span className="text-sm font-semibold text-gray-900">Stripe</span>
               <span className="text-xs text-gray-500">Connect your Stripe account.</span>
            </div>
          </button>

          {/* PayPal */}
          <button className="flex items-center gap-4 w-full p-4 bg-[#F8F9FA] hover:bg-gray-100 transition-colors rounded-2xl border border-transparent hover:border-gray-200">
            <div className="w-8 h-8 rounded bg-blue-100 flex items-center justify-center shrink-0 text-blue-600 font-bold italic text-lg leading-none">
               P
            </div>
            <div className="flex flex-col items-start">
               <span className="text-sm font-semibold text-gray-900">PayPal</span>
               <span className="text-xs text-gray-500">Connect your PayPal account.</span>
            </div>
          </button>

          {/* Credit card */}
          <button className="flex items-center gap-4 w-full p-4 bg-[#F8F9FA] hover:bg-gray-100 transition-colors rounded-2xl border border-transparent hover:border-gray-200">
            <div className="w-8 h-8 rounded bg-gray-200 flex items-center justify-center shrink-0">
               <CreditCard className="w-5 h-5 text-gray-600" />
            </div>
            <div className="flex flex-col items-start">
               <span className="text-sm font-semibold text-gray-900">Credit card</span>
               <span className="text-xs text-gray-500">Add a credit card.</span>
            </div>
          </button>

        </div>
      </div>
    </div>
  );
}
