import React, { useState } from 'react';
import { MoreHorizontal } from 'lucide-react';

export default function PluginsTab() {
  const [plugins, setPlugins] = useState([
    {
      id: 'snowui',
      name: 'SnowUI',
      description: 'An advanced Dashboard / SaaS UI kit and design system for Figma.',
      icon: '❄️', // Replace with proper SVG if needed
      enabled: true,
      color: 'text-blue-500 bg-blue-50'
    },
    {
      id: 'figma',
      name: 'Figma',
      description: 'The collaborative interface design tool.',
      icon: '🎨', 
      enabled: true,
      color: 'text-purple-500 bg-purple-50'
    },
    {
      id: 'twitter',
      name: 'Twitter',
      description: 'From breaking news and entertainment to sports and politics, get the full story with all the live commentary.',
      icon: '🐦', 
      enabled: true,
      color: 'text-sky-500 bg-sky-50'
    },
    {
      id: 'instagram',
      name: 'Instagram',
      description: 'A simple, fun & creative way to capture, edit & share photos, videos & messages with friends & family.',
      icon: '📸', 
      enabled: true,
      color: 'text-pink-500 bg-pink-50'
    },
    {
      id: 'slack',
      name: 'Slack',
      description: 'Slack is a new way to communicate with your team. It\'s faster, better organized, and more secure than email.',
      icon: '💬', 
      enabled: true,
      color: 'text-green-500 bg-green-50'
    }
  ]);

  const togglePlugin = (id) => {
    setPlugins(plugins.map(p => p.id === id ? { ...p, enabled: !p.enabled } : p));
  };

  return (
    <div className="flex flex-col h-full w-full p-8 max-w-4xl">
      
      <div className="flex items-center gap-2 mb-6">
        <h3 className="text-[15px] font-semibold text-gray-900">Plugins</h3>
        <span className="text-sm text-gray-400 font-medium">{plugins.length}</span>
      </div>

      <div className="flex flex-col gap-1">
        {plugins.map((plugin) => (
          <div 
            key={plugin.id} 
            className="flex items-center justify-between p-3 rounded-2xl hover:bg-[#F4F5F8] transition-colors group cursor-pointer"
          >
            <div className="flex items-start gap-4">
              <div className={`w-10 h-10 rounded-xl flex items-center justify-center text-xl shrink-0 ${plugin.color}`}>
                {plugin.icon}
              </div>
              <div className="flex flex-col pt-0.5">
                <span className="text-sm font-semibold text-gray-900">{plugin.name}</span>
                <span className="text-xs text-gray-500 mt-0.5 line-clamp-1">{plugin.description}</span>
              </div>
            </div>

            <div className="flex items-center gap-4 shrink-0 pl-4">
              <button className="text-gray-400 hover:text-gray-600 opacity-0 group-hover:opacity-100 transition-opacity">
                <MoreHorizontal className="w-5 h-5" />
              </button>
              
              <button 
                onClick={(e) => {
                  e.stopPropagation();
                  togglePlugin(plugin.id);
                }}
                className={`w-9 h-5 rounded-full relative transition-colors ${plugin.enabled ? 'bg-black' : 'bg-gray-200'}`}
              >
                <div 
                  className={`w-4 h-4 bg-white rounded-full absolute top-0.5 transition-transform ${plugin.enabled ? 'translate-x-[18px]' : 'translate-x-0.5'}`} 
                  style={{ boxShadow: '0 2px 4px rgba(0,0,0,0.1)' }}
                ></div>
              </button>
            </div>
          </div>
        ))}
      </div>

    </div>
  );
}
