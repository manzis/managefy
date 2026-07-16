import React, { useState } from 'react';
import { Check } from 'lucide-react';

export default function ThemeTab() {
  const [activeTheme, setActiveTheme] = useState('system');
  const [fontSize, setFontSize] = useState(3); // 1 to 5
  const [activeColor, setActiveColor] = useState('purple');

  const colors = [
    { id: 'purple', bg: 'bg-[#B4A6F9]' },
    { id: 'yellow', bg: 'bg-[#FFC600]' },
    { id: 'red', bg: 'bg-[#FF5C5C]' },
    { id: 'blue', bg: 'bg-[#6CA5FF]' },
    { id: 'orange', bg: 'bg-[#FF9F4A]' },
    { id: 'green', bg: 'bg-[#6EE7B7]' },
  ];

  return (
    <div className="flex flex-col h-full w-full max-w-3xl p-8">
      
      {/* Theme Section */}
      <div className="mb-10">
        <h3 className="text-[15px] font-semibold text-gray-900 mb-4">Theme</h3>
        <div className="flex items-center gap-6">
          
          {/* System */}
          <div className="flex flex-col gap-2 cursor-pointer" onClick={() => setActiveTheme('system')}>
            <div className={`w-[88px] h-[56px] rounded-lg border-2 p-1 ${activeTheme === 'system' ? 'border-[#B4A6F9]' : 'border-gray-200/60'} transition-colors`}>
              <div className="w-full h-full rounded border border-gray-100 flex overflow-hidden">
                <div className="w-1/3 h-full bg-[#2C2C2E]"></div>
                <div className="w-2/3 h-full bg-[#F2F2F7] flex flex-col p-1 gap-1">
                   <div className="w-full h-1 bg-white rounded-full"></div>
                   <div className="w-2/3 h-1 bg-white rounded-full"></div>
                </div>
              </div>
            </div>
            <span className="text-xs text-gray-500 font-medium text-center">System</span>
          </div>

          {/* Light */}
          <div className="flex flex-col gap-2 cursor-pointer" onClick={() => setActiveTheme('light')}>
            <div className={`w-[88px] h-[56px] rounded-lg border-2 p-1 ${activeTheme === 'light' ? 'border-[#B4A6F9]' : 'border-transparent'} hover:border-gray-200 transition-colors bg-white`}>
              <div className="w-full h-full rounded border border-gray-100 flex overflow-hidden">
                <div className="w-1/3 h-full bg-[#E5E5EA]"></div>
                <div className="w-2/3 h-full bg-white flex flex-col p-1 gap-1">
                   <div className="w-full h-1 bg-gray-100 rounded-full"></div>
                   <div className="w-2/3 h-1 bg-gray-100 rounded-full"></div>
                </div>
              </div>
            </div>
            <span className="text-xs text-gray-500 font-medium text-center">Light</span>
          </div>

          {/* Dark */}
          <div className="flex flex-col gap-2 cursor-pointer" onClick={() => setActiveTheme('dark')}>
            <div className={`w-[88px] h-[56px] rounded-lg border-2 p-1 ${activeTheme === 'dark' ? 'border-[#B4A6F9]' : 'border-transparent'} hover:border-gray-200 transition-colors bg-[#1C1C1E]`}>
              <div className="w-full h-full rounded border border-gray-800 flex overflow-hidden">
                <div className="w-1/3 h-full bg-[#2C2C2E]"></div>
                <div className="w-2/3 h-full bg-[#1C1C1E] flex flex-col p-1 gap-1">
                   <div className="w-full h-1 bg-[#3A3A3C] rounded-full"></div>
                   <div className="w-2/3 h-1 bg-[#3A3A3C] rounded-full"></div>
                </div>
              </div>
            </div>
            <span className="text-xs text-gray-500 font-medium text-center">Dark</span>
          </div>

        </div>
      </div>

      <div className="w-full h-[1px] bg-gray-100 mb-8"></div>

      {/* Font Size Section */}
      <div className="mb-10">
        <h3 className="text-[15px] font-semibold text-gray-900 mb-6">Font size</h3>
        <div className="flex items-center gap-6 max-w-sm">
          <span className="text-xs font-medium text-gray-800">Aa</span>
          
          <div className="flex-1 relative flex items-center h-4">
            <div className="absolute left-0 right-0 h-[2px] bg-gray-200 rounded-full z-0"></div>
            
            <div className="absolute inset-0 flex items-center justify-between z-10 px-[1px]">
              {[1, 2, 3, 4, 5].map((step) => (
                <button
                  key={step}
                  onClick={() => setFontSize(step)}
                  className={`w-3 h-3 rounded-full flex items-center justify-center transition-all ${
                    fontSize === step ? 'bg-black w-4 h-4' : 'bg-gray-300 hover:bg-gray-400'
                  }`}
                >
                  {fontSize === step && <div className="w-1.5 h-1.5 bg-white rounded-full"></div>}
                </button>
              ))}
            </div>
          </div>

          <span className="text-lg font-medium text-gray-800">Aa</span>
        </div>
      </div>

      <div className="w-full h-[1px] bg-gray-100 mb-8"></div>

      {/* Color Section */}
      <div>
        <h3 className="text-[15px] font-semibold text-gray-900 mb-4">Color</h3>
        <div className="flex items-center gap-4">
          {colors.map((c) => (
            <button
              key={c.id}
              onClick={() => setActiveColor(c.id)}
              className={`w-8 h-8 rounded-[10px] ${c.bg} flex items-center justify-center transition-transform hover:scale-110`}
            >
              {activeColor === c.id && <Check className="w-4 h-4 text-white" strokeWidth={3} />}
            </button>
          ))}
        </div>
      </div>

    </div>
  );
}
