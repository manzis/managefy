import React, { useState } from 'react';
import { Plus } from 'lucide-react';
import AddPaymentModal from '../SubModals/AddPaymentModal';

export default function PaymentTab() {
  const [showAddModal, setShowAddModal] = useState(false);

  return (
    <div className="flex flex-col h-full w-full p-8 max-w-4xl relative">
      
      {/* Payment Methods Section */}
      <div className="mb-12">
        <h3 className="text-[15px] font-semibold text-gray-900 mb-6">Payment</h3>
        
        <div className="flex items-center gap-4 overflow-x-auto pb-4 hide-scrollbar">
          
          {/* Card 1 - Visa (Default) */}
          <div className="w-[280px] h-[160px] shrink-0 rounded-2xl bg-[#F0F8F1] p-5 flex flex-col justify-between border border-transparent hover:border-green-200 transition-colors cursor-pointer relative overflow-hidden">
             <div className="flex items-center gap-2">
                <span className="text-sm font-semibold text-gray-900">ByeWind</span>
                <span className="text-[10px] font-medium text-green-700 bg-green-200/50 px-2 py-0.5 rounded-full">Default</span>
             </div>
             <div className="flex flex-col gap-1 mt-4">
                <span className="text-lg font-bold text-gray-900 tracking-widest font-mono">9656 6598 1236 4698</span>
                <div className="flex items-center justify-between mt-2">
                   <span className="text-xs font-medium text-gray-500">Exp 06/25</span>
                   <div className="font-bold text-blue-800 italic text-xl tracking-tighter">VISA</div>
                </div>
             </div>
          </div>

          {/* Card 2 - Mastercard */}
          <div className="w-[280px] h-[160px] shrink-0 rounded-2xl bg-[#F8F9FA] p-5 flex flex-col justify-between border border-gray-100 hover:border-gray-200 transition-colors cursor-pointer relative overflow-hidden">
             <span className="text-sm font-semibold text-gray-900">ByeWind</span>
             <div className="flex flex-col gap-1 mt-4">
                <span className="text-lg font-bold text-gray-900 tracking-widest font-mono">1235 6321 1343 7542</span>
                <div className="flex items-center justify-between mt-2">
                   <span className="text-xs font-medium text-gray-500">Exp 06/25</span>
                   <div className="flex items-center">
                     <div className="w-5 h-5 rounded-full bg-red-500 z-10 opacity-80"></div>
                     <div className="w-5 h-5 rounded-full bg-yellow-500 -ml-2 opacity-80"></div>
                   </div>
                </div>
             </div>
          </div>

          {/* Card 3 - PayPal */}
          <div className="w-[280px] h-[160px] shrink-0 rounded-2xl bg-[#F8F9FA] p-5 flex flex-col justify-between border border-gray-100 hover:border-gray-200 transition-colors cursor-pointer relative overflow-hidden">
             <span className="text-sm font-semibold text-gray-900">PayPal</span>
             <div className="flex flex-col gap-1 mt-4">
                <span className="text-sm font-semibold text-gray-900">byewind@twitter.com</span>
                <div className="flex items-center justify-end mt-4">
                   <div className="font-bold text-blue-600 italic text-2xl tracking-tighter">PayPal</div>
                </div>
             </div>
          </div>

        </div>

        {/* Add Payment Button */}
        <button 
          onClick={() => setShowAddModal(true)}
          className="mt-4 flex items-center justify-center gap-2 w-[280px] py-3 rounded-xl border border-dashed border-gray-300 text-gray-500 hover:text-gray-700 hover:border-gray-400 hover:bg-gray-50 transition-all"
        >
          <Plus className="w-4 h-4" />
          <span className="text-sm font-medium">Payment method</span>
        </button>
      </div>

      <div className="w-full h-[1px] bg-gray-100 mb-8"></div>

      {/* Payout invoice info */}
      <div>
        <h3 className="text-[15px] font-semibold text-gray-900 mb-1">Payout invoice info</h3>
        <p className="text-xs text-gray-400 mb-4">Optional, information added here, such as your business name, address, VAT number, etc. will be included when generating a payout invoice.</p>
        
        <textarea 
          placeholder="Enter your business name, address, VAT number, etc."
          className="w-full h-32 px-4 py-3 bg-[#F8F9FA] border border-gray-100 rounded-xl text-sm focus:outline-none focus:bg-white focus:border-gray-300 focus:ring-1 focus:ring-gray-300 transition-all resize-none"
        ></textarea>
      </div>

      {showAddModal && <AddPaymentModal onClose={() => setShowAddModal(false)} />}
    </div>
  );
}
