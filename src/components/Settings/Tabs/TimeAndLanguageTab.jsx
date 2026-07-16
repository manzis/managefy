import React, { useState, useRef, useEffect } from 'react';
import { ChevronRight, Check } from 'lucide-react';

export default function TimeAndLanguageTab() {
  const [use24Hour, setUse24Hour] = useState(true);
  const [language, setLanguage] = useState('English (US)');
  const [timezone, setTimezone] = useState('(GMT+05:45) Kathmandu');
  const [dateFormat, setDateFormat] = useState('DD/MM/YYYY');
  
  const [openDropdown, setOpenDropdown] = useState(null); // 'language', 'timezone', 'date'
  const dropdownRef = useRef(null);

  useEffect(() => {
    const handleClickOutside = (event) => {
      if (dropdownRef.current && !dropdownRef.current.contains(event.target)) {
        setOpenDropdown(null);
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  const languages = ['English (US)', 'English (UK)', 'Spanish', 'French', 'German'];
  const timezones = [
    '(GMT-08:00) Pacific Time',
    '(GMT-05:00) Eastern Time',
    '(GMT+00:00) London',
    '(GMT+05:45) Kathmandu',
    '(GMT+09:00) Tokyo'
  ];
  const dateFormats = ['DD/MM/YYYY', 'MM/DD/YYYY', 'YYYY-MM-DD'];

  const Toggle = ({ active, onChange }) => (
    <button 
      className={`w-9 h-5 rounded-full relative transition-colors duration-200 ease-in-out shrink-0 outline-none ${active ? 'bg-black' : 'bg-gray-200'}`}
      onClick={onChange}
    >
      <span className={`absolute top-0.5 left-0.5 bg-white w-4 h-4 rounded-full transition-transform duration-200 ease-in-out ${active ? 'translate-x-4' : 'translate-x-0'}`}></span>
    </button>
  );

  const Dropdown = ({ options, value, onChange, isOpen, onToggle }) => (
    <div className="relative">
      <div 
        className="flex items-center gap-2 text-gray-400 cursor-pointer hover:text-gray-600 transition-colors"
        onClick={(e) => { e.stopPropagation(); onToggle(); }}
      >
        <span className="text-sm text-gray-600">{value}</span>
        <ChevronRight className={`w-4 h-4 transition-transform ${isOpen ? 'rotate-90' : ''}`} />
      </div>
      
      {isOpen && (
        <div className="absolute right-0 top-full mt-2 w-56 bg-white border border-gray-100 rounded-xl shadow-lg z-50 py-1 max-h-60 overflow-y-auto">
          {options.map((opt) => (
            <div 
              key={opt}
              onClick={(e) => { e.stopPropagation(); onChange(opt); setOpenDropdown(null); }}
              className="flex items-center justify-between px-4 py-2 hover:bg-gray-50 cursor-pointer transition-colors"
            >
              <span className="text-sm text-gray-700">{opt}</span>
              {value === opt && <Check className="w-4 h-4 text-blue-500" />}
            </div>
          ))}
        </div>
      )}
    </div>
  );

  return (
    <div className="flex flex-col w-full h-full p-8 text-gray-800 max-w-4xl" ref={dropdownRef}>
      <h3 className="text-[15px] font-semibold text-gray-900 mb-6">Time and language</h3>

      {/* Language */}
      <div className="flex items-center justify-between py-5 border-b border-gray-100">
        <div className="flex flex-col">
          <span className="text-sm font-medium">Language</span>
          <span className="text-xs text-gray-400 mt-0.5">Select your preferred language.</span>
        </div>
        <Dropdown 
          options={languages} 
          value={language} 
          onChange={setLanguage}
          isOpen={openDropdown === 'language'}
          onToggle={() => setOpenDropdown(openDropdown === 'language' ? null : 'language')}
        />
      </div>

      {/* Timezone */}
      <div className="flex items-center justify-between py-5 border-b border-gray-100">
        <div className="flex flex-col">
          <span className="text-sm font-medium">Timezone</span>
          <span className="text-xs text-gray-400 mt-0.5">Set your local timezone.</span>
        </div>
        <Dropdown 
          options={timezones} 
          value={timezone} 
          onChange={setTimezone}
          isOpen={openDropdown === 'timezone'}
          onToggle={() => setOpenDropdown(openDropdown === 'timezone' ? null : 'timezone')}
        />
      </div>
      
      {/* Date format */}
      <div className="flex items-center justify-between py-5 border-b border-gray-100">
        <div className="flex flex-col">
          <span className="text-sm font-medium">Date format</span>
          <span className="text-xs text-gray-400 mt-0.5">Choose how dates are displayed.</span>
        </div>
        <Dropdown 
          options={dateFormats} 
          value={dateFormat} 
          onChange={setDateFormat}
          isOpen={openDropdown === 'date'}
          onToggle={() => setOpenDropdown(openDropdown === 'date' ? null : 'date')}
        />
      </div>

      {/* 24-hour time */}
      <div className="flex items-center justify-between py-5 border-b border-gray-100">
        <div className="flex flex-col pr-8">
          <span className="text-sm font-medium text-gray-800">Use 24-hour time</span>
          <span className="text-xs text-gray-400 mt-0.5">Display time in 24-hour format (e.g. 15:00 instead of 3:00 PM).</span>
        </div>
        <Toggle active={use24Hour} onChange={() => setUse24Hour(!use24Hour)} />
      </div>

    </div>
  );
}
