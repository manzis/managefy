'use client';

import { Paperclip, MessageSquare } from 'lucide-react';
import Avatar from '../../../../../../components/ui/Avatar';

const targetsData = [
  {
    id: 'col-1',
    title: 'Yet to Start',
    count: 6,
    color: 'bg-blue-500',
    cards: [
      { id: 1, category: 'Technical Debt Reduction', categoryColor: 'bg-indigo-50 text-indigo-500', title: 'Meeting with customer', desc: 'Reduce technical debt by refactoring legacy code and improving architectur...', users: ['/avatar/user1.png'], attachments: 6, comments: 12 },
      { id: 2, category: 'User Experience', categoryColor: 'bg-purple-50 text-purple-500', title: 'User Module Testing', desc: 'Enhance user experience by incorporating user feedback and cond...', users: ['/avatar/user2.png'], attachments: 9, comments: 19 },
    ]
  },
  {
    id: 'col-2',
    title: 'In Progress',
    count: 4,
    color: 'bg-purple-400',
    cards: [
      { id: 5, category: 'Code Quality', categoryColor: 'bg-purple-50 text-purple-500', title: 'Sales report page', desc: 'Increase code quality through code reviews and automated testing.', users: ['/avatar/user5.png'], attachments: 8, comments: 15 },
      { id: 6, category: 'Feature Development', categoryColor: 'bg-blue-50 text-blue-500', title: 'Meeting with customer', desc: 'Implement new features and functionality to meet customer needs...', users: ['/avatar/user1.png', '/avatar/user2.png'], extraUsers: '+3', attachments: 6, comments: 82 },
    ]
  },
  {
    id: 'col-3',
    title: 'Completed',
    count: 8,
    color: 'bg-green-400',
    cards: [
      { id: 9, category: 'Performance Optimization', categoryColor: 'bg-indigo-50 text-indigo-500', title: 'Branding Logo', desc: 'Improve software performance by optimizing algorithms and system reso...', users: ['/avatar/user5.png'], attachments: 2, comments: 15 },
      { id: 10, category: 'Bug Reduction', categoryColor: 'bg-blue-50 text-blue-500', title: 'To check User Management', desc: 'Reduce software bugs and errors through bug tracking and issue resoluti...', users: ['/avatar/user1.png'], attachments: 1, comments: 18 },
    ]
  }
];

export default function TargetsPage() {
  return (
    <div className="w-full pb-10">
      
      <div className="flex flex-col md:flex-row gap-6 w-full">
        {targetsData.map((col) => (
          <div key={col.id} className="flex-1 flex flex-col min-w-[280px]">
            
            {/* Column Header */}
            <div className="flex items-center gap-2 mb-4 px-2">
              <h3 className="text-[15px] font-bold text-gray-900">{col.title}</h3>
              <span className="text-[14px] text-gray-400 font-medium">{col.count}</span>
            </div>
            
            {/* Top Border Line */}
            <div className={`w-full h-0.5 ${col.color} rounded-full mb-6`}></div>

            {/* Cards List */}
            <div className="flex flex-col gap-6">
              {col.cards.map((card) => (
                <div key={card.id} className="bg-[#FAFAFA] rounded-[24px] p-6 border border-gray-100 flex flex-col cursor-pointer transition-colors hover:border-gray-200 hover:bg-gray-50">
                  
                  {/* Category Badge */}
                  <div className={`self-start px-3 py-1 rounded-full text-[11px] font-semibold mb-4 ${card.categoryColor}`}>
                    {card.category}
                  </div>
                  
                  {/* Title & Desc */}
                  <h4 className="text-[15px] font-bold text-gray-900 mb-2">{card.title}</h4>
                  <p className="text-[13px] text-gray-500 font-medium leading-relaxed mb-6">
                    {card.desc}
                  </p>
                  
                  {/* Footer */}
                  <div className="flex items-center justify-between mt-auto pt-2">
                    <div className="flex items-center -space-x-2">
                      {card.users.map((avatar, idx) => (
                        <div key={idx} className="w-7 h-7 rounded-full bg-gray-200 border-2 border-[#FAFAFA] flex items-center justify-center overflow-hidden">
                           <Avatar src={avatar?.startsWith('http') ? avatar : avatar ? `/${avatar.replace(/^\//, '')}` : null} name="User" />
                        </div>
                      ))}
                      {card.extraUsers && (
                        <div className="w-7 h-7 rounded-full bg-gray-200 border-2 border-[#FAFAFA] flex items-center justify-center text-[10px] font-bold text-gray-600">
                          {card.extraUsers}
                        </div>
                      )}
                    </div>

                    <div className="flex items-center gap-4">
                      <div className="flex items-center gap-1.5 text-gray-400 hover:text-gray-600 transition-colors">
                        <Paperclip className="w-4 h-4" />
                        <span className="text-[13px] font-medium">{card.attachments}</span>
                      </div>
                      <div className="flex items-center gap-1.5 text-gray-400 hover:text-gray-600 transition-colors">
                        <MessageSquare className="w-4 h-4" />
                        <span className="text-[13px] font-medium">{card.comments}</span>
                      </div>
                    </div>
                  </div>

                </div>
              ))}
            </div>

          </div>
        ))}
      </div>

    </div>
  );
}
