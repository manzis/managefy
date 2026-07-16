'use client';

import { useState, useEffect } from 'react';
import { X, MapPin, Mail, AlertCircle, ExternalLink } from 'lucide-react';
import Avatar from '../../../../../components/ui/Avatar';
import { motion, AnimatePresence } from 'framer-motion';

export default function EmployeeProfileModal({ isOpen, onClose, userId }) {
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (isOpen && userId) {
      setLoading(true);
      fetch(`/api/users/profileStats/${userId}`)
        .then(res => res.json())
        .then(data => {
          setData(data);
          setLoading(false);
        })
        .catch(err => {
          console.error(err);
          setLoading(false);
        });
    }
  }, [isOpen, userId]);

  if (!isOpen) return null;

  return (
    <AnimatePresence>
      <div className="fixed inset-0 z-[99999] flex justify-end bg-black/20 backdrop-blur-sm">
        <motion.div 
          initial={{ x: '100%' }}
          animate={{ x: 0 }}
          exit={{ x: '100%' }}
          transition={{ type: 'spring', damping: 25, stiffness: 200 }}
          className="h-full w-full max-w-4xl bg-white shadow-2xl flex flex-col overflow-hidden"
        >
          {/* Header */}
          <div className="flex justify-between items-center p-6 border-b border-gray-100 flex-none">
            <h2 className="text-xl font-bold text-gray-900">Employee Profile</h2>
            <button onClick={onClose} className="p-2 bg-gray-50 hover:bg-gray-100 rounded-full text-gray-500 transition-colors">
              <X className="w-5 h-5" />
            </button>
          </div>

          <div className="flex-1 overflow-y-auto p-8 bg-[#fafafa]">
            {loading ? (
              <div className="flex h-full items-center justify-center">
                <div className="w-8 h-8 border-4 border-gray-900 border-t-transparent rounded-full animate-spin"></div>
              </div>
            ) : data && data.user ? (
              <div className="max-w-3xl mx-auto space-y-6">
                
                {/* Header Card */}
                <div className="bg-white rounded-3xl p-8">
                  <div className="flex justify-between items-start mb-8">
                    <div>
                      <h1 className="text-xl font-bold text-gray-900 mb-2 flex items-center gap-2">
                        {data.user.name}
                        <span className="text-sm text-gray-400 font-medium bg-gray-50 px-2 py-0.5 rounded-md border border-gray-100">
                          #{data.user.identity_card_no || String(data.user.id).padStart(4, '0')}
                        </span>
                      </h1>
                      <div className="flex items-center gap-4 text-sm text-gray-500 font-medium">
                        <span className="flex items-center gap-1.5 px-2 py-0.5 bg-gray-100 rounded text-xs text-gray-700">{data.user.job_title || data.user.department || 'Developer'}</span>
                        <span className="flex items-center gap-1.5"><MapPin className="w-4 h-4" /> {data.user.address || 'San Francisco, CA'}</span>
                        <span className="flex items-center gap-1.5"><Mail className="w-4 h-4" /> {data.user.email}</span>
                      </div>
                    </div>
                    <div className="w-14 h-14 bg-gray-100 rounded-full overflow-hidden border-2 border-white shadow-sm shrink-0">
                      <Avatar 
                        name={data.user.name} 
                        src={data.user.profile_path && data.user.profile_path !== 'default.png' ? `/${data.user.profile_path.replace(/^\//, '')}` : null} 
                      />
                    </div>
                  </div>

                  {/* Stats Row */}
                  <div className="flex items-center justify-between pt-6 border-t border-gray-50">
                    <div className="flex-1 pr-6 border-r border-gray-50">
                      <div className="text-sm text-gray-900 font-medium mb-3">Performance Score</div>
                      <div className="flex items-center gap-3">
                        <div className="flex-1 h-6 bg-gray-100 rounded-full overflow-hidden relative">
                          <div 
                            className="absolute top-0 left-0 h-full bg-[#a394f9] rounded-full flex items-center justify-center text-xs font-bold text-white shadow-sm transition-all duration-1000"
                            style={{ width: `${Math.max(15, data.stats.performanceScore)}%` }}
                          >
                            {data.stats.performanceScore}%
                          </div>
                        </div>
                      </div>
                    </div>
                    
                    <div className="flex-1 px-8 border-r border-gray-50">
                      <div className="text-xs text-gray-500 mb-1 font-medium">Total Tasks</div>
                      <div className="text-xl font-bold text-gray-900">{data.stats.total}</div>
                    </div>

                    <div className="flex-1 px-8 border-r border-gray-50">
                      <div className="text-xs text-gray-500 mb-1 font-medium">Completed</div>
                      <div className="text-xl font-bold text-gray-900">{data.stats.completed}</div>
                    </div>

                    <div className="flex-1 pl-8">
                      <div className="text-xs text-gray-500 mb-1 font-medium">Rejected</div>
                      <div className="text-xl font-bold text-gray-900">{data.stats.rejected}</div>
                    </div>
                  </div>
                </div>

                {/* Profile Details Card */}
                <div className="bg-white rounded-3xl p-8">
                  <div className="flex items-center gap-3 mb-8">
                    <h3 className="text-base font-bold text-gray-900">Profile Details</h3>
                    <button className="text-xs font-medium text-gray-400 hover:text-gray-900 transition-colors">Edit Profile</button>
                  </div>

                  <div className="grid grid-cols-3 gap-y-6 text-sm">
                    <div className="text-gray-400">Company</div>
                    <div className="col-span-2 font-medium text-gray-900">{data.user.company_name || 'SnowUI'}</div>

                    <div className="text-gray-400 flex items-center gap-1.5">Contact Phone <AlertCircle className="w-3 h-3" /></div>
                    <div className="col-span-2 font-medium text-gray-900 flex items-center gap-3">
                      {data.user.phone_number || '+852 19850622'} 
                      <span className="px-2 py-0.5 bg-green-50 text-green-600 text-xs rounded font-semibold">Verified</span>
                    </div>

                    <div className="text-gray-400 flex items-center gap-1.5">Country <AlertCircle className="w-3 h-3" /></div>
                    <div className="col-span-2 font-medium text-gray-900">United States</div>

                    <div className="text-gray-400">Communication</div>
                    <div className="col-span-2 font-medium text-gray-900">Email, Phone</div>
                  </div>

                  {/* Warning Alert */}
                  <div className="mt-8 bg-gray-50 rounded-2xl p-4 flex gap-3 border border-gray-100">
                    <AlertCircle className="w-5 h-5 text-gray-700 shrink-0 mt-0.5" />
                    <div>
                      <h4 className="font-semibold text-gray-900 text-sm">We need your attention!</h4>
                      <p className="text-gray-500 text-sm mt-0.5">Please ensure all assigned tasks are reviewed before the end of the week. <a href="#" className="text-[#a394f9] hover:underline">View Dashboard</a>.</p>
                    </div>
                  </div>
                </div>

                {/* Bottom Row */}
                <div className="grid grid-cols-3 gap-6">
                  
                  {/* Task Activity Chart */}
                  <div className="col-span-2 bg-white rounded-3xl p-8 flex flex-col">
                    <h3 className="text-base font-bold text-gray-900 mb-8">Task Activity (By Status)</h3>
                    <div className="flex-1 flex items-end justify-around pb-4 pt-8">
                      {/* Bar 1 - To Do */}
                      <div className="flex flex-col items-center gap-3">
                        <div className="w-8 bg-[#8ab4f8] rounded-full transition-all duration-700" style={{ height: `${Math.max(10, (data.stats.chartData.status['To Do'] / Math.max(1, data.stats.total)) * 150)}px` }}></div>
                        <span className="text-xs text-gray-400 font-medium">To Do</span>
                      </div>
                      
                      {/* Bar 2 - In Progress */}
                      <div className="flex flex-col items-center gap-3">
                        <div className="w-8 bg-[#a394f9] rounded-full transition-all duration-700" style={{ height: `${Math.max(10, (data.stats.chartData.status['In Progress'] / Math.max(1, data.stats.total)) * 150)}px` }}></div>
                        <span className="text-xs text-gray-400 font-medium">Progress</span>
                      </div>
                      
                      {/* Bar 3 - Complete */}
                      <div className="flex flex-col items-center gap-3">
                        <div className="w-8 bg-[#4ade80] rounded-full transition-all duration-700" style={{ height: `${Math.max(10, (data.stats.chartData.status['Complete'] / Math.max(1, data.stats.total)) * 150)}px` }}></div>
                        <span className="text-xs text-gray-400 font-medium">Complete</span>
                      </div>

                      {/* Bar 4 - High Priority */}
                      <div className="flex flex-col items-center gap-3">
                        <div className="w-8 bg-red-400 rounded-full transition-all duration-700" style={{ height: `${Math.max(10, (data.stats.chartData.priority['High'] / Math.max(1, data.stats.total)) * 150)}px` }}></div>
                        <span className="text-xs text-gray-400 font-medium">High Prio</span>
                      </div>
                      
                      {/* Bar 5 - Low Priority */}
                      <div className="flex flex-col items-center gap-3">
                        <div className="w-8 bg-gray-900 rounded-full transition-all duration-700" style={{ height: `${Math.max(10, (data.stats.chartData.priority['Low'] / Math.max(1, data.stats.total)) * 150)}px` }}></div>
                        <span className="text-xs text-gray-400 font-medium">Low Prio</span>
                      </div>
                    </div>
                  </div>

                  {/* Promo Card */}
                  <div className="bg-white rounded-3xl p-6 flex flex-col items-center text-center">
                    <h3 className="text-[15px] font-bold text-gray-900 leading-snug mb-6 pt-2">Have you tried<br/>our Mobile Application?</h3>
                    <div className="flex-1 flex items-center justify-center mb-6">
                      <div className="w-32 h-32 bg-gray-50 rounded-full flex items-center justify-center">
                        <img src="/avatars/avatar-6.jpg" className="w-24 h-24 object-cover rounded-full mix-blend-multiply opacity-50 grayscale" alt="" />
                      </div>
                    </div>
                    <div className="flex gap-2 w-full mt-auto">
                      <button className="flex-1 py-2.5 rounded-full bg-gray-100 text-gray-700 text-xs font-bold hover:bg-gray-200 transition-colors">Learn more</button>
                      <button className="flex-1 py-2.5 rounded-full bg-black text-white text-xs font-bold hover:bg-gray-900 transition-colors">Try Now</button>
                    </div>
                  </div>

                </div>

              </div>
            ) : (
              <div className="flex h-full items-center justify-center text-gray-500">
                User profile data not available.
              </div>
            )}
          </div>
        </motion.div>
      </div>
    </AnimatePresence>
  );
}
